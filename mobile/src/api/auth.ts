import { api } from './client';
import type { AuthResponse, OtpPendingResponse, User } from './types';

export const authApi = {
  register: async (data: {
    email: string;
    password: string;
    display_name: string;
    username?: string;
    native_lang?: string;
    learning_lang?: string;
    learning_langs?: string[];
    // Referans/Davet Programı (V2 öncelik #8) — web/src/lib/api.ts authApi.register
    // ile aynı alan. Mobilde deep-link ile otomatik yakalama YOK (v1 kapsamı
    // dışında bırakıldı) — sadece register.tsx'teki manuel giriş alanından gelir.
    referral_code?: string;
  }): Promise<{ pending: true; email: string; purpose: 'register'; message?: string }> => {
    const res = await api.post('/auth/register', data);
    return res.data;
  },

  // NOT (7 Eylül 2026 kullanıcı isteği): backend artık kayıttan sonraki ilk
  // giriş dışında OTP istemiyor — bu yüzden dönüş tipi ya OtpPendingResponse
  // (pending: true, ilk giriş) ya da doğrudan AuthResponse (access_token,
  // sonraki girişler) olabilir. Hangisi geldiği login.tsx'te 'access_token'
  // alanının varlığına bakılarak ayırt ediliyor.
  login: async (data: { email: string; password: string }): Promise<OtpPendingResponse | AuthResponse> => {
    const res = await api.post<OtpPendingResponse | AuthResponse>('/auth/login', data);
    return res.data;
  },

  // Apple ile Giris (native, expo-apple-authentication) -- OTP YOK, backend
  // Supabase'in yerlesik Apple saglayicisiyla dogrudan session donduruyor.
  appleSignIn: async (data: { id_token: string; full_name?: string }): Promise<AuthResponse> => {
    const res = await api.post<AuthResponse>('/auth/apple', data);
    return res.data;
  },

  // Google ile Giris (native, @react-native-google-signin/google-signin) --
  // apple_sign_in ile AYNI desen: backend zaten hem web hem native icin
  // ayni /auth/google ucunu kullaniyor (sadece id_token bekliyor), bkz.
  // backend/app/api/routes/auth.py::google_sign_in.
  googleSignIn: async (data: { id_token: string }): Promise<AuthResponse> => {
    const res = await api.post<AuthResponse>('/auth/google', data);
    return res.data;
  },

  verifyOtp: async (data: {
    email: string;
    code: string;
    purpose: 'login' | 'register' | 'reset_password';
  }): Promise<AuthResponse> => {
    const res = await api.post<AuthResponse>('/auth/verify-otp', data);
    return res.data;
  },

  resendOtp: async (data: {
    email: string;
    purpose: 'login' | 'register' | 'reset_password';
  }): Promise<{ message: string }> => {
    const res = await api.post('/auth/resend-otp', data);
    return res.data;
  },

  forgotPassword: async (email: string): Promise<{ message: string }> => {
    const res = await api.post('/auth/forgot-password', { email });
    return res.data;
  },

  resetPassword: async (data: { email: string; code: string; new_password: string }): Promise<{ message: string }> => {
    const res = await api.post('/auth/reset-password', data);
    return res.data;
  },

  getMe: async (): Promise<User> => {
    const res = await api.get<User>('/auth/me');
    return res.data;
  },

  uploadAvatar: async (image: { uri: string; name: string; type: string }): Promise<string> => {
    const form = new FormData();
    form.append('file', image as unknown as Blob);
    const res = await api.post<{ avatar_url: string }>('/auth/avatar', form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return res.data.avatar_url;
  },
  removeAvatar: async (): Promise<void> => {
    await api.delete('/auth/avatar');
  },
  updateProfile: async (data: {
    display_name?: string;
    daily_goal?: number;
    native_lang?: string;
    learning_lang?: string;
    username?: string;
  }): Promise<User> => {
    const res = await api.patch<User>('/auth/profile', data);
    return res.data;
  },

  // Hesabı ve tüm ilişkili verileri kalıcı olarak siler (Google Play / Apple
  // hesap silme politikası — bkz. backend/app/api/routes/auth.py delete_account,
  // ve mobile/src/app/(app)/profile.tsx handleDeleteAccount).
  deleteAccount: async (): Promise<void> => {
    await api.delete('/auth/account');
  },

  // Kullanıcı isteği (3 Kasım 2026): "Tüm Verilerimi Sıfırla" — hesabı
  // SİLMEZ, sadece ilerleme verilerini sıfırlar (bkz. backend/app/api/
  // routes/auth.py reset_progress, web/src/lib/api.ts authApi.resetProgress
  // ile AYNI uç nokta).
  resetProgress: async (): Promise<{ message: string }> => {
    const res = await api.post<{ message: string }>('/auth/reset-progress');
    return res.data;
  },
};
