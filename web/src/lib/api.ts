// ============================================================
// lib/api.ts — Backend ile uyumlu API katmanı
// ============================================================

import type { EssayBlockContent, EssayDraft, EssayLessonDetail, EssayLessonSummary, EssayPhrase, EssayTemplate, EssayTracksResponse } from './essayTypes';
import axios from 'axios';
import type { ExamCalendarItem, ExamPlan, ExamPlanCreate } from '@/types';
import type {
  AuthResponse,
  OtpPendingResponse,
  RegisterResponse,
  User,
  UserLanguage,
  Word,
  WordCreate,
  WordUpdate,
  WordReview,
  PaginatedWords,
  Stats,
  DailyProgress,
  ScheduleItem,
  ScheduleProgress,
  ScheduleCreate,
  ScheduleTemplate,
  ScheduleTemplateCreate,
  ScheduleMiss,
  RoadmapResponse,
  DayCompletion,
  StudyDaySummary,
  StudyDayDetail,
  StudyDayVideo,
  StudyNote,
  StudyNoteSource,
  ExamReminder,
  ExamReminderCreate,
  ExamType,
  ExamSessionMode,
  ExamTypeInfo,
  ExamSession,
  NextQuestionResult,
  ExamAttemptResult,
  ExamPracticeQuestionsResult,
  ExamTacticItem,
  WeakTopicsResult,
  StudyProgram,
  WeakWordTypesResult,
  WordOfTheDayResult,
  WeakDifficultyResult,
  ExamFinishResult,
  PlacementStatusResult,
  DuelMode,
  DuelGuessLetterResponse,
  DuelLingoGuessResponse,
  DuelFishResponse,
  FishingRoadmap,
  AddWordFromQuestionResult,
  ExamQuestionSuggestionInput,
  ExamQuestionSuggestionResult,
  PendingExamQuestion,
  ExamQuestionModerationResult,
  AIQuestionGenerateInput,
  AIQuestionGenerateResult,
  QuestionReportItem,
  QuestionReportResolveInput,
  QuestionReportResolveResult,
  ContentAccuracySummary,
  QuestionAccuracyResponse,
  WordAccuracyResponse,
  ContentFlagScanResult,
  PlatformSnapshotsResponse,
  SubscriptionSegmentsResponse,
  PlatformSnapshotBenchmark,
  ContentFlagsResponse,
  ContentFlagItem,
  GrammarCategory,
  GrammarTopicSummary,
  GrammarTopicDetail,
  StudyPassageResponse,
  Notification,
  AdminUser,
  AdminUserDetail,
  AdminStats,
  PlatformUsageSummary,
  PlatformUsageUserRow,
  Language,
  DictionaryResult,
  AnalyticsData,
  SystemHealth,
  MobileReleaseStatus,
  MobilePushStatus,
  MobileCrashReportsResponse,
  MobileReviewsResponse,
  DetailedStats,
  UserLevelsResponse,
  Payment,
  PaymentsSummary,
  WordPoolEntry,
  WordPoolCreate as WordPoolCreatePayload,
  SocialPost,
  NotificationLogEntry,
  GameAnalytics,
  LiveActivity,
  AuditLogEntry,
  PricingPlan,
  CheckoutResponse,
  SubscriptionStatus,
  UserCard,
  FriendshipItem,
  PendingRequests,
  PublicProfile,
  MessageItem,
  ConversationItem,
  ConversationThread,
  ChallengeItem,
  ChallengesList,
  DuelResponse,
  DuelListResponse,
  DuelStatusResponse,
  DuelRoundPublic,
  DuelAnswerResponse,
  DuelInviteItem,
  DuelInvitesListResponse,
  LeagueStatusResponse,
  LeagueOverviewResponse,
  QuestListResponse,
  CustomLeagueItem,
  CustomLeagueListResponse,
  CustomLeagueDetailResponse,
  CustomLeagueInviteItem,
  CustomLeagueInvitesListResponse,
  ReferralsSummary,
  ImageScanResult,
  CrosswordLevelsResponse,
  CrosswordLevelResponse,
  CrosswordMode,
  CrosswordAttemptResult,
  CrosswordHintResult,
} from '@/types';

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

export const api = axios.create({
  baseURL: `${BASE_URL}/api/v1`,
  // X-Client-Platform: admin panelde "kayit platformu" + kullanici bazli
  // giris istatistikleri icin (bkz. backend/app/services/login_events_service.py,
  // migration 075_signup_platform_and_login_events).
  headers: { 'Content-Type': 'application/json', 'X-Client-Platform': 'web' },
});

api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('lexis_token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (error) => {
    // Sadece daha önce bir token ile yapılmış (yani "oturum süresi doldu")
    // isteklerde otomatik /login'e yönlendir. Login/Register gibi henüz
    // token'sız yapılan isteklerde 401 = "yanlış e-posta/şifre" demektir;
    // bu durumda sayfa yeniden yönlendirilirse formdaki hata mesajı hiç
    // görünmeden kaybolur (bkz. Madde 1b test notları).
    const hadAuthHeader = !!error.config?.headers?.Authorization;
    if (error.response?.status === 401 && hadAuthHeader && typeof window !== 'undefined') {
      localStorage.removeItem('lexis_token');
      localStorage.removeItem('lexis_user');
      // KULLANICI İSTEĞİ (18 Eylül 2026): oturum süresi dolup buradan /login'e
      // yönlendirildiğinde kullanıcı kaldığı sayfayı (ör. uzun bir mock sınav
      // sırasında /exam-prep) kaybediyordu — giriş sonrası hep /dashboard'a
      // düşüyordu. Şu an bulunulan sayfa `next` query param'ı olarak login
      // akışına taşınıyor; login/verify-otp başarılı olduğunda oraya geri
      // dönülüyor (bkz. (auth)/login/page.tsx, (auth)/verify-otp/page.tsx).
      // Zaten bir auth sayfasındaysak (ör. token'sız bir istek burada asla
      // hadAuthHeader=true olmaz ama yine de savunma amaçlı) next eklenmiyor.
      const AUTH_PATHS = ['/login', '/register', '/verify-otp', '/forgot-password', '/reset-password', '/teach/login', '/teach/register'];
      const onAuthPath = AUTH_PATHS.some((p) => window.location.pathname.startsWith(p));
      const next = onAuthPath ? '' : `?next=${encodeURIComponent(window.location.pathname + window.location.search)}`;
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- axios interceptor React ağacının dışında çalışıyor (useRouter() burada yok); 401'de auth state'in (React Query cache, store) tam sıfırlanması için kasıtlı tam sayfa yenilemesi
      const loginPath = window.location.pathname.startsWith('/teach') ? '/teach/login' : '/login';
      window.location.href = `${loginPath}${next}`;
    }
    // Premium kilidi / kota dolu: tek noktadan modal göster (components/layout/PremiumLimitModal.tsx)
    const d = error.response?.data?.detail;
    if (error.response?.status === 403 && d && typeof d === 'object' && (d.code === 'premium_required' || d.code === 'quota_exceeded') && typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('lexis:premium-limit', { detail: d }));
      // Sayfalar detail'i metin sanıp ekrana basıyor; nesne kalırsa React çöker. Modal olay aldı, artık metne çevir.
      error.response.data.detail = d.code === 'quota_exceeded' ? 'Günlük kullanım hakkın doldu.' : 'Bu özellik için üyelik seviyen yeterli değil.';
    }
    return Promise.reject(error);
  }
);

// ── Auth API ─────────────────────────────────────────────────
export const authApi = {
  // Kayıt artık direkt token dönmüyor — hesap oluşturulur ve OTP kodu gönderilir.
  // Kullanıcı /verify-otp?email=...&purpose=register ekranına yönlendirilmeli.
  register: async (data: {
    email: string;
    password: string;
    display_name: string;
    username?: string;
    native_lang?: string;
    learning_lang?: string;
    // Coklu dil kaydi (Kullanici Madde 2): verilirse learning_lang yerine
    // bu liste kullanilir, ilk eleman aktif dil olur.
    learning_langs?: string[];
    // Referans/Davet Programı (V2 öncelik #8) — başka bir kullanıcının
    // referral_code'u; geçerliyse iki tarafa da 3 günlük seri sonrası ödül
    // verilir (bkz. process_referral_rewards.py).
    referral_code?: string;
  }): Promise<RegisterResponse> => {
    const res = await api.post('/auth/register', data);
    return res.data;
  },

  // KULLANICI İSTEĞİ (7-8 Eylül 2026): "OTP sadece üye olurken/kayıt sonrası
  // ilk girişte gelsin, sonraki girişlerde gerek yok" — backend artık bu
  // email için login-purpose OTP daha önce en az bir kez doğrulandıysa
  // (has_ever_verified) OTP adımını tamamen atlayıp token'ları DOĞRUDAN
  // dönüyor (AuthResponse). İlk girişte ise eskisi gibi {pending:true,...}
  // dönüp OTP ekranına yönlendirilmesi gerekiyor. Bu yüzden dönüş tipi artık
  // union — çağıran taraf (login/page.tsx) 'access_token' alanına bakarak
  // ayırt ediyor (mobile/src/app/(auth)/login.tsx ile aynı mantık).
  login: async (data: { email: string; password: string }): Promise<OtpPendingResponse | AuthResponse> => {
    const res = await api.post<OtpPendingResponse | AuthResponse>('/auth/login', data);
    return res.data;
  },

  // OTP kodu doğrulandığında asıl token'lar buradan gelir.
  verifyOtp: async (data: {
    email: string;
    code: string;
    purpose: 'login' | 'register';
  }): Promise<AuthResponse> => {
    const res = await api.post<AuthResponse>('/auth/verify-otp', data);
    return res.data;
  },

  resendOtp: async (data: {
    email: string;
    purpose: 'login' | 'register';
  }): Promise<{ message: string }> => {
    const res = await api.post('/auth/resend-otp', data);
    return res.data;
  },

  // Şifremi unuttum — e-posta sistemde kayıtlıysa 6 haneli sıfırlama kodu gönderilir.
  // Güvenlik gereği backend her zaman aynı genel mesajı döner (kullanıcı numaralandırmasını önler).
  forgotPassword: async (email: string): Promise<{ message: string }> => {
    const res = await api.post('/auth/forgot-password', { email });
    return res.data;
  },

  // Şifremi unuttum akışının ikinci adımı — kod + yeni şifre ile şifre güncellenir.
  resetPassword: async (data: {
    email: string;
    code: string;
    new_password: string;
  }): Promise<{ message: string }> => {
    const res = await api.post('/auth/reset-password', data);
    return res.data;
  },

  refresh: async (refresh_token: string): Promise<{ access_token: string }> => {
    const res = await api.post('/auth/refresh', { refresh_token });
    return res.data;
  },

  getMe: async (): Promise<User> => {
    const res = await api.get<User>('/auth/me');
    return res.data;
  },

  uploadAvatar: async (file: File): Promise<string> => {
    const form = new FormData();
    form.append('file', file);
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
  }): Promise<User> => {
    const res = await api.patch<User>('/auth/profile', data);
    return res.data;
  },

  // Hesabı ve tüm ilişkili verileri kalıcı olarak siler (Google Play / Apple
  // hesap silme politikası — bkz. backend/app/api/routes/auth.py delete_account).
  deleteAccount: async (): Promise<void> => {
    await api.delete('/auth/account');
  },

  // Kullanıcı isteği (3 Kasım 2026): "Tüm Verilerimi Sıfırla" — hesabı
  // SİLMEZ, sadece kelime havuzu/seviye/çalışma programı/çalışma
  // notları gibi ilerleme verilerini sıfırlar (bkz. backend/app/api/
  // routes/auth.py reset_progress).
  resetProgress: async (): Promise<{ message: string }> => {
    const res = await api.post<{ message: string }>('/auth/reset-progress');
    return res.data;
  },

  // Apple ile Giriş (web) — Apple JS SDK'dan (usePopup) alınan id_token,
  // mobil ile AYNI backend ucuna gönderiliyor (bkz. AppleSignInButton.tsx).
  // full_name sadece kullanıcının Apple hesabıyla İLK yetkilendirmesinde
  // gelir (Apple'ın kendi davranışı), sonraki girişlerde undefined kalır.
  appleSignIn: async (data: { id_token: string; full_name?: string }): Promise<AuthResponse> => {
    const res = await api.post<AuthResponse>('/auth/apple', data);
    return res.data;
  },

  // Google ile Giriş (web) — Google Identity Services'ten alınan id_token,
  // backend'in /auth/google ucuna gönderiliyor (bkz. GoogleSignInButton.tsx).
  googleSignIn: async (data: { id_token: string }): Promise<AuthResponse> => {
    const res = await api.post<AuthResponse>('/auth/google', data);
    return res.data;
  },
};

// ── Languages API ─────────────────────────────────────────────
export const languagesApi = {
  getAll: async (): Promise<Language[]> => {
    const res = await api.get('/languages');
    return res.data.languages;
  },
};

// ── User Languages API (Kullanıcının öğrendiği diller — Madde 2) ──────
// Kullanıcının aynı anda birden fazla dil öğrenebilmesini sağlayan
// endpoint'ler. Backend: /api/v1/me/languages
export const userLanguagesApi = {
  getAll: async (): Promise<UserLanguage[]> => {
    const res = await api.get('/me/languages');
    return res.data.languages;
  },

  add: async (learning_lang: string, daily_goal?: number): Promise<UserLanguage> => {
    const res = await api.post<UserLanguage>('/me/languages', { learning_lang, daily_goal });
    return res.data;
  },

  remove: async (code: string): Promise<void> => {
    await api.delete(`/me/languages/${code}`);
  },

  setActive: async (learning_lang: string): Promise<UserLanguage> => {
    const res = await api.patch<UserLanguage>('/me/languages/active', { learning_lang });
    return res.data;
  },
};

// ── Words API ────────────────────────────────────────────────
export const wordsApi = {
  getAll: async (params?: {
    page?: number;
    per_page?: number;
    search?: string;
    status?: string;
    list_type?: string;
  }): Promise<PaginatedWords> => {
    const res = await api.get('/words', {
      params: {
        page: params?.page ?? 1,
        page_size: params?.per_page ?? 20,
        search: params?.search,
        status: params?.status,
        list_type: params?.list_type,
      },
    });
    return {
      items: res.data.items,
      total: res.data.total,
      page: res.data.page,
      per_page: res.data.page_size,
      pages: Math.ceil(res.data.total / res.data.page_size),
    };
  },

  create: async (data: WordCreate): Promise<Word> => {
    const res = await api.post<Word>('/words', data);
    return res.data;
  },

  update: async (id: string, data: WordUpdate): Promise<Word> => {
    const res = await api.patch<Word>(`/words/${id}`, data);
    return res.data;
  },

  delete: async (id: string): Promise<void> => {
    await api.delete(`/words/${id}`);
  },

  getDue: async (): Promise<Word[]> => {
    const res = await api.get('/words/due/today');
    return res.data.items;
  },

  // V2 madde #6 (Faz 2) -- zayif kelime turu ozeti (dashboard widget'i icin).
  weakWordTypes: async (days = 30, limit = 5): Promise<WeakWordTypesResult> => {
    const res = await api.get<WeakWordTypesResult>('/words/stats/weak-word-types', {
      params: { days, limit },
    });
    return res.data;
  },

  // Madde 5 (24 Eylul 2026) -- dashboard "Gunun Kelimesi" karti, salt okunur.
  wordOfTheDay: async (): Promise<WordOfTheDayResult> => {
    const res = await api.get<WordOfTheDayResult>('/words/word-of-the-day');
    return res.data;
  },

  review: async (id: string, data: WordReview): Promise<Word> => {
    const res = await api.post<Word>(`/words/${id}/review`, {
      word_id: id,
      success: data.success,
    });
    return res.data;
  },

  // Gorev Haritasi v2 (10 Eylul 2026) -- flashcards sayfasi bir tur
  // bittiginde (DoneScreen) bir kez cagirir; content_type='flashcard'
  // gorevlerinin ilerlemesini olculebilir kilar (bkz. backend words.py
  // log_study_session).
  logStudySession: async (data: {
    words_studied: number;
    correct_count: number;
    wrong_count: number;
    duration_secs: number;
    study_type?: string;
  }): Promise<void> => {
    try {
      await api.post('/words/study-sessions', data);
    } catch {
      // sessizce yut -- bu sadece Gorev Haritasi ilerlemesi icin, kritik degil
    }
  },
};

// ── Dictionary API ────────────────────────────────────────────
export const dictionaryApi = {
  lookup: async (word: string, learning_lang?: string, native_lang?: string): Promise<DictionaryResult> => {
    const res = await api.get<DictionaryResult>('/dictionary/lookup', {
      params: { word, learning_lang, native_lang },
    });
    return res.data;
  },
};

// ── Stats API ────────────────────────────────────────────────
export interface XpSummary {
  total_xp: number;
  level: number;
  current_level_xp_floor: number;
  next_level_xp_target: number;
  xp_into_level: number;
  xp_to_next_level: number;
}

// Sıralama (leaderboard) — bkz. backend/app/services/leaderboard_service.py
export type LeaderboardPeriod = 'all' | 'weekly' | 'monthly';

export interface LeaderboardEntry {
  rank: number;
  user_id: string;
  username: string;
  display_name: string | null;
  level: number;
  xp: number;
}

export interface LeaderboardResponse {
  period: LeaderboardPeriod;
  top: LeaderboardEntry[];
  me: LeaderboardEntry & { in_top: boolean };
}

// Rozetler (badges) — bkz. backend/app/services/badge_service.py::get_user_badges.
// "badges" alanı Supabase'in join sözdizimindeki tablo adı (badge_code'a
// karşılık gelen katalog satırı) — period_key doluysa dönem bazlı (haftalık/
// aylık liderlik) rozettir, null ise tek seferlik (streak) rozettir.
export interface UserBadge {
  badge_code: string;
  period_key: string | null;
  earned_at: string;
  meta: Record<string, unknown>;
  badges: {
    name_tr: string;
    name_en: string;
    description_tr: string;
    description_en: string;
    icon_emoji: string;
  } | null;
}


// Rozetler ve Ödüller — TAM katalog (V2 öncelik #2). Backend:
// GET /stats/badges/catalog (bkz. badge_service.py::get_badges_catalog).
// UserBadge'ten farkı: kazanılmamış rozetler de earned:false ile burada —
// katalog sayfası ikisini birden (kilitli/açık) gösterir.
export interface BadgeCatalogItem {
  code: string;
  kind: 'achievement' | 'title';
  category: string;
  icon_emoji: string;
  name_tr: string; name_en: string; name_de: string; name_fr: string; name_es: string;
  name_it: string; name_ar: string; name_ru: string; name_ja: string; name_pt: string;
  description_tr: string; description_en: string; description_de: string; description_fr: string; description_es: string;
  description_it: string; description_ar: string; description_ru: string; description_ja: string; description_pt: string;
  requirement_tr: string | null;
  requirement_en: string | null;
  earned: boolean;
  earned_at: string | null;
  period_key: string | null;
}

export type ReportExportFormat = 'csv' | 'xlsx' | 'pdf';

// Tarayıcıda blob response'u indirilebilir bir dosyaya çevirir (rapor
// export/e-posta özellikleri için ortak yardımcı — user report + org report
// export'u aynı deseni kullanıyor).
function downloadBlobResponse(blob: Blob, filename: string): void {
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
}

export interface UserReportTopicAccuracy {
  topic_tag: string;
  attempts: number;
  accuracy: number;
}

export interface UserReportLeagueHistoryEntry {
  week_start: string | null;
  tier_slug: string | null;
  outcome: string | null;
  final_rank: number | null;
  final_xp: number | null;
}

export interface UserReportActivity {
  xp: { total: number; level: number; period: number; events: number; by_category: { key: string; events: number; xp: number }[] };
  games: { total_sessions: number; total_xp: number; by_mode: { mode: string; sessions: number; avg_score: number; xp: number }[] };
  exams: { sessions: number; questions: number; xp: number; types: { exam_type: string; sessions: number }[] };
  practice: { practice_attempts: number; practice_correct: number; translation_attempts: number; translation_correct: number };
  daily_word: { played: number; completed: number; failed: number };
  roleplay: { sessions: number; completed: number; turns: number };
  crossword: { completed: number };
  duels: { played: number; total_score: number };
  social: { friends: number; pending: number; followers: number; following: number };
  notes: { total: number };
  schedule: { days_done: number };
}

export interface UserReport {
  period: 'week' | 'month';
  learning_lang: string;
  range: { current_start: string; previous_start: string; now: string };
  study: {
    minutes_current: number; minutes_previous: number; minutes_change_pct: number | null;
    sessions_current: number; sessions_previous: number; sessions_change_pct: number | null;
  };
  streak: { current: number; longest: number };
  vocabulary: {
    total_words: number; learned_words: number; learned_pct: number;
    new_words_current: number; new_words_previous: number; new_words_change_pct: number | null;
  };
  games: {
    sessions_current: number; sessions_previous: number; sessions_change_pct: number | null;
    avg_score_current: number; avg_score_previous: number;
  };
  exam: {
    accuracy_current: number | null; accuracy_previous: number | null;
    weak_topics: UserReportTopicAccuracy[]; strong_topics: UserReportTopicAccuracy[];
  };
  quests: {
    completed_total: number; completed_current: number; completed_previous: number;
    total_active_nodes: number; progress_pct: number;
  };
  badges: { total_earned: number; earned_current: number };
  league: { current_tier: string | null; history: UserReportLeagueHistoryEntry[] };
  subscription: { is_premium: boolean; premium_until: string | null };
  platform: {
    cohort_size: number;
    active_peers_current: number;
    avg_minutes_current: number | null;
    avg_new_words_current: number | null;
    avg_accuracy_current: number | null;
    xp_percentile: number | null;
    same_country_cohort: boolean;
  };
  activity?: UserReportActivity;
}

export interface UserGrowthReportTopicAccuracy {
  topic_tag: string;
  attempts: number;
  accuracy: number;
}

// Gunluk trend noktasi (kullanici istegi, 18 Eylul 2026 -- rapor kartlarina
// grafik eklendi). Kisa araliklarda gun-gun, uzun araliklarda ("kayittan
// bugune") haftalik kovalara dusuyor -- bkz. backend
// user_report_service.py::get_user_growth_report.
export interface UserGrowthReportDailyPoint {
  date: string;
  study_minutes: number;
  new_words: number;
}

export interface UserGrowthReport {
  range: { start: string; end: string };
  learning_lang: string;
  study_minutes: number;
  streak_current: number;
  vocabulary: { total_words: number; learned_words: number; learned_pct: number; new_words_in_range: number };
  games: { sessions: number; avg_score: number };
  exam: {
    accuracy: number | null;
    weak_topics: UserGrowthReportTopicAccuracy[];
    strong_topics: UserGrowthReportTopicAccuracy[];
  };
  quests_completed_in_range: number;
  badges_earned_in_range: number;
  league_current_tier: string | null;
  total_xp: number;
  platform: {
    cohort_size: number;
    active_peers_current: number;
    avg_minutes_current: number | null;
    avg_new_words_current: number | null;
    avg_accuracy_current: number | null;
    xp_percentile: number | null;
    same_country_cohort: boolean;
  };
  daily: UserGrowthReportDailyPoint[];
  activity?: UserReportActivity;
}

export const statsApi = {
  getSummary: async (): Promise<Stats> => {
    const res = await api.get<Stats>('/stats/summary');
    return res.data;
  },
  getHistory: async (days = 14): Promise<DailyProgress[]> => {
    const res = await api.get<DailyProgress[]>('/stats/history', { params: { days } });
    return res.data;
  },
  getAnalytics: async (): Promise<AnalyticsData> => {
    const res = await api.get<AnalyticsData>('/stats/analytics');
    return res.data;
  },
  getXp: async (): Promise<XpSummary> => {
    const res = await api.get<XpSummary>('/stats/xp');
    return res.data;
  },
  getBadges: async (): Promise<UserBadge[]> => {
    const res = await api.get<UserBadge[]>('/stats/badges');
    return res.data;
  },
  getBadgesCatalog: async (): Promise<BadgeCatalogItem[]> => {
    const res = await api.get<BadgeCatalogItem[]>('/stats/badges/catalog');
    return res.data;
  },
  getUserReport: async (period: 'week' | 'month' = 'week'): Promise<UserReport> => {
    const res = await api.get<UserReport>('/stats/report', { params: { period } });
    return res.data;
  },
  // Tarih aralığı gelişim raporu (Faz 5, madde 3) -- start verilmezse
  // backend kayıt tarihini kullanır ("kayıttan bugüne").
  getMyGrowthReport: async (start?: string, end?: string): Promise<UserGrowthReport> => {
    const res = await api.get<UserGrowthReport>('/stats/report/growth', { params: { start, end } });
    return res.data;
  },
  // İstatistik & Raporlama V2 öncelik #3, Faz 3 madde F — rapor export.
  // BİLİNÇLİ KAPSAM: üretilen dosya içeriği HER ZAMAN Türkçe (bkz. backend
  // report_export_service.py modül docstring'i) — sadece bu buton/etiket
  // metinleri kullanıcının arayüz diline göre çevriliyor.
  exportUserReport: async (period: 'week' | 'month', format: ReportExportFormat): Promise<void> => {
    const res = await api.get('/stats/report/export', { params: { period, format }, responseType: 'blob' });
    downloadBlobResponse(res.data, `lexis-rapor-${period}.${format}`);
  },
  sendUserReportEmail: async (
    period: 'week' | 'month', format: ReportExportFormat
  ): Promise<{ sent: boolean; to: string }> => {
    const res = await api.post('/stats/report/send-email', null, { params: { period, format } });
    return res.data;
  },
  getLeaderboard: async (
    period: LeaderboardPeriod = 'all',
    limit = 20
  ): Promise<LeaderboardResponse> => {
    const res = await api.get<LeaderboardResponse>('/stats/leaderboard', {
      params: { period, limit },
    });
    return res.data;
  },
};

// ── Schedule API ──────────────────────────────────────────────
export const scheduleApi = {
  getAll: async (): Promise<ScheduleItem[]> => {
    const res = await api.get('/schedule');
    return res.data.items;
  },
  // Kullanıcı isteği (3 Kasım 2026): "sadece seçtiğim çalışma programımın
  // ilerleme yüzde grafiğini görmeliyim" -- getAll() yalnızca items'ı
  // döndürdüğü için (geri uyumluluk) progress bloğu için ayrı bir metod.
  getProgress: async (): Promise<ScheduleProgress> => {
    const res = await api.get('/schedule');
    return res.data.progress;
  },
  create: async (data: ScheduleCreate): Promise<ScheduleItem> => {
    const res = await api.post<ScheduleItem>('/schedule', data);
    return res.data;
  },
  update: async (
    id: string,
    data: Partial<ScheduleCreate> & { is_active?: boolean; clear_reminder?: boolean }
  ): Promise<ScheduleItem> => {
    const res = await api.patch<ScheduleItem>(`/schedule/${id}`, data);
    return res.data;
  },
  delete: async (id: string): Promise<void> => {
    await api.delete(`/schedule/${id}`);
  },

  // Sistem program şablonları (tarihli, gün gün konulu)
  listProgramTemplates: async (): Promise<{ key: string; name: string; color: string; description: string | null; exam_date: string | null; start_date: string | null; item_count: number; is_applied: boolean }[]> => {
    const res = await api.get('/schedule/program-templates');
    return res.data.programs;
  },
  applyProgramTemplate: async (key: string): Promise<void> => {
    await api.post(`/schedule/program-templates/${key}/apply`);
  },

  // Kişiye özel şablonlar
  getTemplates: async (): Promise<ScheduleTemplate[]> => {
    const res = await api.get('/schedule/templates');
    return res.data.templates;
  },
  createTemplate: async (data: ScheduleTemplateCreate): Promise<ScheduleTemplate> => {
    const res = await api.post<ScheduleTemplate>('/schedule/templates', data);
    return res.data;
  },
  deleteTemplate: async (id: string): Promise<void> => {
    await api.delete(`/schedule/templates/${id}`);
  },

  // 9 Ekim 2026 -- "calisma programi telefon takvimine entegre olsun"
  // istegi: webcal/https ICS feed linkini doner (backend token yoksa
  // olusturur, bkz. backend/app/api/routes/schedule.py::get_calendar_feed).
  getCalendarFeed: async (): Promise<{ feed_url: string; webcal_url: string }> => {
    const res = await api.get('/schedule/calendar-feed');
    return res.data;
  },

  // ── Kaçırılan gün/etkinlik takibi (15 Ekim 2026 kullanıcı isteği) ──────
  markMissed: async (scheduleItemId: string): Promise<ScheduleMiss> => {
    const res = await api.post<ScheduleMiss>('/schedule/missed', { schedule_item_id: scheduleItemId });
    return res.data;
  },
  getMissed: async (): Promise<ScheduleMiss[]> => {
    const res = await api.get('/schedule/missed');
    return res.data.items;
  },
  resolveMissed: async (missId: string): Promise<ScheduleMiss> => {
    const res = await api.post<ScheduleMiss>(`/schedule/missed/${missId}/resolve`);
    return res.data;
  },

  // ── Canlı "Program Haritası" (15 Ekim 2026 kullanıcı isteği) ───────────
  getRoadmap: async (program?: string): Promise<RoadmapResponse> => {
    const res = await api.get<RoadmapResponse>('/schedule/roadmap', { params: program ? { program } : undefined });
    return res.data;
  },

  // ── Takvim gün tamamlama takibi (15 Ekim 2026 kullanıcı isteği) ────────
  setDayCompletion: async (date: string, isDone: boolean): Promise<DayCompletion> => {
    const res = await api.post<DayCompletion>('/schedule/day-completion', { date, is_done: isDone });
    return res.data;
  },
  getDayCompletions: async (): Promise<DayCompletion[]> => {
    const res = await api.get('/schedule/day-completions');
    return res.data.items;
  },
};

// ── "Çalışma Notlarım" (15 Ekim 2026 kullanıcı isteği) ─────────────────
// Gemini/NotebookLM ile üretilen konu özetlerinin saklandığı sayfa.
export const studyNotesApi = {
  listDays: async (): Promise<StudyDaySummary[]> => {
    const res = await api.get('/study-notes');
    return res.data.days;
  },
  getDay: async (date: string): Promise<StudyDayDetail> => {
    const res = await api.get<StudyDayDetail>(`/study-notes/${date}`);
    return res.data;
  },
  // 16 Ekim 2026, İKİNCİ kullanıcı isteği -- her kaynak (gemini/notebooklm/
  // manual) artık GÜN değil, KONU başına kaydediliyor (bkz. backend
  // study_notes.py / migration 090_study_notes_topic_slug.sql).
  saveNote: async (
    date: string,
    source: StudyNoteSource,
    topicSlug: string,
    content: string,
    topicTitle?: string | null
  ): Promise<StudyNote> => {
    const res = await api.post<StudyNote>('/study-notes', {
      date,
      source,
      topic_slug: topicSlug,
      content,
      topic_title: topicTitle || undefined,
    });
    return res.data;
  },
  deleteNote: async (date: string, source: StudyNoteSource, topicSlug: string): Promise<void> => {
    await api.delete(`/study-notes/${date}/${source}/${topicSlug}`);
  },
  // 16 Ekim 2026 kullanıcı isteği: metin özetinin yanında görsel de
  // yüklenebilsin (ör. Gemini'nin ürettiği infografik, NotebookLM zihin
  // haritası ekran görüntüsü) -- bkz. backend study_notes.py.
  uploadImages: async (
    date: string,
    source: StudyNoteSource,
    topicSlug: string,
    files: File[]
  ): Promise<StudyNote> => {
    const form = new FormData();
    files.forEach((f) => form.append('files', f));
    const res = await api.post<StudyNote>(`/study-notes/${date}/${source}/${topicSlug}/images`, form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return res.data;
  },
  deleteImage: async (
    date: string,
    source: StudyNoteSource,
    topicSlug: string,
    imageUrl: string
  ): Promise<void> => {
    await api.delete(`/study-notes/${date}/${source}/${topicSlug}/images`, { params: { image_url: imageUrl } });
  },
  // 21 Ekim 2026 kullanıcı isteği -- "Bugünün Özet Videosu" kartı: gün
  // başına (konu başına değil) TEK video, NotebookLM Video Özeti aracıyla
  // üretilip buraya yükleniyor (bkz. backend study_day_videos tablosu).
  uploadDayVideo: async (date: string, file: File): Promise<StudyDayVideo> => {
    const form = new FormData();
    form.append('file', file);
    const res = await api.post<StudyDayVideo>(`/study-notes/${date}/video`, form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return res.data;
  },
  deleteDayVideo: async (date: string): Promise<void> => {
    await api.delete(`/study-notes/${date}/video`);
  },
};

// ── Sınav Hatırlatıcı API (tüm yabancı dil sınavları) ──────────
export const examReminderApi = {
  getAll: async (): Promise<ExamReminder[]> => {
    const res = await api.get('/exam-reminders');
    return res.data.exam_reminders;
  },
  create: async (data: ExamReminderCreate): Promise<ExamReminder> => {
    const res = await api.post<ExamReminder>('/exam-reminders', data);
    return res.data;
  },
  delete: async (id: string): Promise<void> => {
    await api.delete(`/exam-reminders/${id}`);
  },
};

// ── Sınav Hazırlık Alanı (V2 §1.1, 9 Eylül 2026) ───────────────
// mobile/src/api/exams.ts ile birebir aynı endpoint/alan eşleşmesi.
export interface ExamCatalogItem { exam_type: ExamType; lang: string; question_count: number; your_language: boolean; playable: boolean }
export const examsApi = {
  catalog: async (): Promise<{ learning_lang: string; exams: ExamCatalogItem[] }> => (await api.get('/exams/exam-catalog')).data,
  listExamTypes: async (): Promise<ExamTypeInfo[]> => {
    const res = await api.get<ExamTypeInfo[]>('/exams/exam-types');
    return res.data;
  },
  createSession: async (
    exam_type: ExamType,
    session_mode: ExamSessionMode,
    total_questions?: number
  ): Promise<ExamSession> => {
    const res = await api.post<ExamSession>('/exams/sessions', {
      exam_type,
      session_mode,
      total_questions,
    });
    return res.data;
  },
  nextQuestion: async (sessionId: string): Promise<NextQuestionResult> => {
    const res = await api.get<NextQuestionResult>(`/exams/sessions/${sessionId}/next-question`);
    return res.data;
  },
  submitAttempt: async (
    sessionId: string,
    data: { question_id: string; selected_option: string; time_taken_ms?: number }
  ): Promise<ExamAttemptResult> => {
    const res = await api.post<ExamAttemptResult>(`/exams/sessions/${sessionId}/attempt`, data);
    return res.data;
  },
  finishSession: async (sessionId: string): Promise<ExamFinishResult> => {
    const res = await api.post<ExamFinishResult>(`/exams/sessions/${sessionId}/finish`);
    return res.data;
  },
  addWordFromQuestion: async (questionId: string): Promise<AddWordFromQuestionResult> => {
    const res = await api.post<AddWordFromQuestionResult>(`/exams/questions/${questionId}/add-word`);
    return res.data;
  },
  // Sınav Hazırlık İstatistik & İçerik Motoru Faz 2 — kullanıcı soru önerisi.
  suggestQuestion: async (data: ExamQuestionSuggestionInput): Promise<ExamQuestionSuggestionResult> => {
    const res = await api.post<ExamQuestionSuggestionResult>('/exams/questions/suggest', data);
    return res.data;
  },
  // Madde #3b — yanlış cevaptan sonra aynı konudan ekstra pratik soru seti.
  practiceQuestionsByTopic: async (
    topicTag: string,
    opts?: { examType?: ExamType; excludeQuestionId?: string; limit?: number; translationLimit?: number }
  ): Promise<ExamPracticeQuestionsResult> => {
    const params: Record<string, string | number> = {};
    if (opts?.examType) params.exam_type = opts.examType;
    if (opts?.excludeQuestionId) params.exclude_question_id = opts.excludeQuestionId;
    if (opts?.limit) params.limit = opts.limit;
    // 23 Ekim 2026, Behçet'in kullanıcı isteği — test sorularına ek olarak
    // gösterilecek çeviri sorusu sayısı (bkz. backend translation_limit).
    if (opts?.translationLimit) params.translation_limit = opts.translationLimit;
    const res = await api.get<ExamPracticeQuestionsResult>(
      `/exams/topics/${encodeURIComponent(topicTag)}/practice-questions`,
      { params }
    );
    return res.data;
  },
  // Görev Haritası v2 (10 Eylül 2026) — exam-topic-practice ekranında
  // cevaplanan her soru için (bkz. ExamPracticeQuestionsResult docstring'i,
  // backend). XP/session'a etkisi yok, sadece Görev Haritası'nın
  // 'grammar_topic' düğümlerini ölçülebilir kılar.
  logTopicPracticeAttempt: async (topicTag: string, questionId: string | null, isCorrect: boolean): Promise<void> => {
    try {
      await api.post(`/exams/topics/${encodeURIComponent(topicTag)}/practice-attempt`, {
        question_id: questionId,
        is_correct: isCorrect,
      });
    } catch {
      // sessizce yut -- sadece Görev Haritası ilerlemesi icin, kritik degil
    }
  },
  // 23 Ekim 2026, Behçet'in kullanıcı isteği — çeviri pratiği sorusu
  // cevaplandığında log (bkz. backend log_topic_translation_attempt).
  // XP/session'a etkisi yok, test sorularıyla aynı mantık.
  logTopicTranslationAttempt: async (
    topicTag: string,
    questionId: string,
    submittedText: string,
    isCorrect: boolean
  ): Promise<void> => {
    try {
      await api.post(`/exams/topics/${encodeURIComponent(topicTag)}/translation-attempt`, {
        question_id: questionId,
        submitted_text: submittedText,
        is_correct: isCorrect,
      });
    } catch {
      // sessizce yut -- kritik degil
    }
  },
  // Madde #3c — haftalık/günlük zayıf konu özeti (dashboard widget'ı için).
  weakTopics: async (days = 7, limit = 5): Promise<WeakTopicsResult> => {
    const res = await api.get<WeakTopicsResult>('/exams/stats/weak-topics', {
      params: { days, limit },
    });
    return res.data;
  },
  // 18 Eylül 2026 — kullanıcı isteği: "sisteme girer girmez hemen seviye
  // tespit sınavına yönlendirilsin". dashboard/page.tsx bunu her mount'ta
  // çağırıp needs_placement=true ise exam-prep?examType=placement'a yönlendirir.
  placementStatus: async (): Promise<PlacementStatusResult> => {
    const res = await api.get<PlacementStatusResult>('/exams/placement/status');
    return res.data;
  },
  // 3 Aralık 2026 — seviye tespit sınavını şimdilik atla (A1 kabul, 3 gün süre).
  skipPlacement: async (): Promise<PlacementStatusResult> => {
    const res = await api.post<PlacementStatusResult>('/exams/placement/skip');
    return res.data;
  },
  // 23 Kasım 2026 -- "Sınav Taktikleri": mobile/src/api/exams.ts ile birebir
  // aynı endpoint (bkz. backend list_exam_tactics, GET /exams/tactics).
  listTactics: async (): Promise<ExamTacticItem[]> => {
    const res = await api.get<ExamTacticItem[]>('/exams/tactics');
    return res.data;
  },
};

// ── Yazma Atölyesi API (bkz. backend/app/api/routes/essay.py) ──
export const essayApi = {
  tracks: async () => (await api.get<EssayTracksResponse>('/essay/tracks')).data,
  lessons: async (track?: string) => (await api.get<EssayLessonSummary[]>('/essay/lessons', { params: track ? { track } : undefined })).data,
  lesson: async (slug: string) => (await api.get<EssayLessonDetail>(`/essay/lessons/${slug}`)).data,
  templates: async () => (await api.get<EssayTemplate[]>('/essay/templates')).data,
  phrases: async () => (await api.get<EssayPhrase[]>('/essay/phrases')).data,
  drafts: async () => (await api.get<EssayDraft[]>('/essay/drafts')).data,
  draft: async (id: string) => (await api.get<EssayDraft>(`/essay/drafts/${id}`)).data,
  createDraft: async (body: { template_slug?: string | null; title: string; blocks_content: EssayBlockContent[] }) =>
    (await api.post<EssayDraft>('/essay/drafts', body)).data,
  updateDraft: async (id: string, body: { title?: string; blocks_content?: EssayBlockContent[] }) =>
    (await api.put<EssayDraft>(`/essay/drafts/${id}`, body)).data,
  deleteDraft: async (id: string) => {
    await api.delete(`/essay/drafts/${id}`);
  },
  progress: async (lesson_slug: string, step: number, completed: boolean) => {
    await api.post('/essay/progress', { lesson_slug, step, completed });
  },
};

// ── Gramer Rehberi API ───────────────────────────────────────
// exams.py'den bağımsız ayrı modül (bkz. backend/app/api/routes/grammar.py
// modül docstring'i) — telifli kaynak yerine yazılan özgün gramer
// referans içeriğini sunar.
export const grammarApi = {
  listCategories: async (): Promise<GrammarCategory[]> => {
    const res = await api.get<GrammarCategory[]>('/grammar/categories');
    return res.data;
  },
  listTopics: async (): Promise<GrammarTopicSummary[]> => {
    const res = await api.get<GrammarTopicSummary[]>('/grammar/topics');
    return res.data;
  },
  getTopic: async (slug: string): Promise<GrammarTopicDetail> => {
    const res = await api.get<GrammarTopicDetail>(`/grammar/topics/${slug}`);
    return res.data;
  },
  // Günün Okuma Parçası (15 Ekim 2026) — bkz. backend
  // services/study_passage_generator.py modül docstring'i.
  getStudyPassage: async (slug: string): Promise<StudyPassageResponse> => {
    const res = await api.get<StudyPassageResponse>(`/grammar/topics/${slug}/study-passage`);
    return res.data;
  },
  // 16 Ekim 2026 — konu numaralandırma (bkz. backend grammar.py::_topic_number_map).
  getTopicNumbers: async (): Promise<{ numbers: Record<string, number>; total: number }> => {
    const res = await api.get<{ numbers: Record<string, number>; total: number }>('/grammar/topics/numbers');
    return res.data;
  },
};

// ── Subscription API ─────────────────────────────────────────
export const subscriptionApi = {
  getPlans: async (): Promise<PricingPlan[]> => {
    const res = await api.get<PricingPlan[]>('/subscription/plans');
    return res.data;
  },
  getStatus: async (): Promise<SubscriptionStatus> => {
    const res = await api.get<SubscriptionStatus>('/subscription/me');
    return res.data;
  },
  checkout: async (plan_id: string): Promise<CheckoutResponse> => {
    const res = await api.post<CheckoutResponse>('/subscription/checkout', { plan_id });
    return res.data;
  },
  cancel: async (): Promise<{ message: string }> => {
    const res = await api.post('/subscription/cancel');
    return res.data;
  },
};

// ── Admin API ─────────────────────────────────────────────────
export const adminApi = {
  getUsers: async (): Promise<AdminUser[]> => {
    const res = await api.get('/admin/users');
    return res.data.users;
  },
  getUserDetail: async (id: string): Promise<AdminUserDetail> => {
    const res = await api.get<AdminUserDetail>(`/admin/users/${id}`);
    return res.data;
  },
  // Platform kullanim istatistikleri (kayit platformu + giris kirilimi,
  // bkz. migration 075_signup_platform_and_login_events).
  getPlatformUsageSummary: async (): Promise<PlatformUsageSummary> => {
    const res = await api.get<PlatformUsageSummary>('/admin/platform-usage/summary');
    return res.data;
  },
  getPlatformUsageUsers: async (): Promise<PlatformUsageUserRow[]> => {
    const res = await api.get<{ users: PlatformUsageUserRow[] }>('/admin/platform-usage/users');
    return res.data.users;
  },
  createUser: async (data: {
    email: string;
    password: string;
    display_name: string;
    role: string;
    daily_goal: number;
    native_lang: string;
    learning_lang: string;
  }): Promise<{ message: string; id: string }> => {
    const res = await api.post('/admin/users', data);
    return res.data;
  },
  updateUserRole: async (id: string, role: 'user' | 'admin' | 'admin_readonly'): Promise<AdminUser> => {
    const res = await api.patch<AdminUser>(`/admin/users/${id}/role`, null, { params: { role } });
    return res.data;
  },
  deactivateUser: async (id: string): Promise<void> => {
    await api.delete(`/admin/users/${id}`);
  },
  activateUser: async (id: string): Promise<void> => {
    await api.patch(`/admin/users/${id}/activate`);
  },
  deleteUserPermanently: async (id: string): Promise<void> => {
    await api.delete(`/admin/users/${id}/permanent`);
  },
  getStats: async (): Promise<AdminStats> => {
    const res = await api.get<AdminStats>('/admin/stats');
    return res.data;
  },

  // Admin panel — İstatistikler sayfası görünüm seçici + Raporlar sayfası
  // entegrasyonu (kullanıcı isteği, 18 Eylül 2026). Aynı UserReport/
  // OrganizationReport tipini kullanıcının kendi "Raporum" sayfasıyla
  // paylaşır -- admin herhangi bir kullanıcı/kurum için görebiliyor.
  getUserReport: async (userId: string, period: 'week' | 'month' = 'week'): Promise<UserReport> => {
    const res = await api.get<UserReport>(`/admin/users/${userId}/report`, { params: { period } });
    return res.data;
  },
  getOrganizationReportAdmin: async (orgId: string, period: 'week' | 'month' = 'week'): Promise<OrganizationReport> => {
    const res = await api.get<OrganizationReport>(`/admin/organizations/${orgId}/report`, { params: { period } });
    return res.data;
  },
  getUserGrowthReport: async (userId: string, start?: string, end?: string): Promise<UserGrowthReport> => {
    const res = await api.get<UserGrowthReport>(`/admin/users/${userId}/growth-report`, { params: { start, end } });
    return res.data;
  },

  // ── Madde 1d — kapsamlı yönetim platformu ────────────────────
  getSystemHealth: async (): Promise<SystemHealth> => {
    const res = await api.get<SystemHealth>('/admin/system-health');
    return res.data;
  },
  // 13 Ekim 2026 — admin/mobile sayfasının "Sürüm takibi" kartı (önceden
  // "yakında" placeholder'ıydı). public.mobile_release_status tablosunu
  // okuyor, bu tabloyu günlük bir Claude scheduled task EAS build
  // listesiyle güncel tutuyor (bkz. backend admin_platform.py notu).
  getMobileReleaseStatus: async (): Promise<MobileReleaseStatus> => {
    const res = await api.get<MobileReleaseStatus>('/admin/mobile/release-status');
    return res.data;
  },
  // 13 Ekim 2026 — admin/mobile sayfasının "Push bildirim yönetimi" kartı
  // (önceden "yakında" placeholder'ıydı). push_tokens + notification_log
  // zaten var olan tablolar, yeni bir entegrasyon gerekmedi.
  getMobilePushStatus: async (): Promise<MobilePushStatus> => {
    const res = await api.get<MobilePushStatus>('/admin/mobile/push-status');
    return res.data;
  },
  // 13 Ekim 2026 — admin/mobile sayfasının "Crash raporlama" kartı (önceden
  // "yakında" placeholder'ıydı). mobile_crash_reports tablosunu okuyor,
  // TestFlight/Play Console crash API'lerinden günlük Claude scheduled
  // task ile dolduruluyor — yeni bir SDK entegrasyonu gerekmedi (bkz.
  // backend admin_platform.py notu).
  getMobileCrashReports: async (): Promise<MobileCrashReportsResponse> => {
    const res = await api.get<MobileCrashReportsResponse>('/admin/mobile/crash-reports');
    return res.data;
  },
  // 13 Ekim 2026 — admin/mobile sayfasının "Mağaza değerlendirmeleri" kartı.
  getMobileReviews: async (): Promise<MobileReviewsResponse> => {
    const res = await api.get<MobileReviewsResponse>('/admin/mobile/reviews');
    return res.data;
  },
  getDetailedStats: async (days = 30): Promise<DetailedStats> => {
    const res = await api.get<DetailedStats>('/admin/stats/detailed', { params: { days } });
    return res.data;
  },
  getUserLevels: async (): Promise<UserLevelsResponse> => {
    const res = await api.get<UserLevelsResponse>('/admin/stats/levels');
    return res.data;
  },
  getPayments: async (params?: { status_filter?: string; plan_code?: string }): Promise<Payment[]> => {
    const res = await api.get('/admin/payments', { params });
    return res.data.payments;
  },
  getPaymentsSummary: async (): Promise<PaymentsSummary> => {
    const res = await api.get<PaymentsSummary>('/admin/payments/summary');
    return res.data;
  },
  getWordPool: async (params?: {
    source_lang?: string; target_lang?: string; search?: string;
    include_inactive?: boolean; page?: number; page_size?: number;
  }): Promise<{ items: WordPoolEntry[]; total: number; coverage: Record<string, number> }> => {
    const res = await api.get('/admin/word-pool', { params });
    return res.data;
  },
  createWordPoolEntry: async (data: WordPoolCreatePayload): Promise<WordPoolEntry> => {
    const res = await api.post<WordPoolEntry>('/admin/word-pool', data);
    return res.data;
  },
  updateWordPoolEntry: async (id: string, data: Partial<WordPoolCreatePayload> & { is_active?: boolean }): Promise<WordPoolEntry> => {
    const res = await api.patch<WordPoolEntry>(`/admin/word-pool/${id}`, data);
    return res.data;
  },
  deleteWordPoolEntry: async (id: string): Promise<void> => {
    await api.delete(`/admin/word-pool/${id}`);
  },

  // Sınav Hazırlık — İstatistik & İçerik Motoru Faz 2b: soru moderasyon
  // kuyruğu (kullanıcı önerileri + AI ile üretilenler) + AI soru üretimi.
  getPendingExamQuestions: async (): Promise<PendingExamQuestion[]> => {
    const res = await api.get<PendingExamQuestion[]>('/exams/admin/questions/pending');
    return res.data;
  },
  approveExamQuestion: async (id: string): Promise<ExamQuestionModerationResult> => {
    const res = await api.post<ExamQuestionModerationResult>(`/exams/admin/questions/${id}/approve`);
    return res.data;
  },
  rejectExamQuestion: async (id: string): Promise<ExamQuestionModerationResult> => {
    const res = await api.post<ExamQuestionModerationResult>(`/exams/admin/questions/${id}/reject`);
    return res.data;
  },
  generateAiExamQuestions: async (data: AIQuestionGenerateInput): Promise<AIQuestionGenerateResult> => {
    const res = await api.post<AIQuestionGenerateResult>('/exams/admin/questions/generate-ai', data);
    return res.data;
  },

  // "Hata bildirimi" butonu -- 16 Ekim 2026 (bkz. backend exams.py)
  getQuestionReports: async (status = 'pending'): Promise<QuestionReportItem[]> => {
    const res = await api.get<QuestionReportItem[]>('/exams/admin/question-reports', { params: { status } });
    return res.data;
  },
  resolveQuestionReport: async (id: string, data: QuestionReportResolveInput): Promise<QuestionReportResolveResult> => {
    const res = await api.post<QuestionReportResolveResult>(`/exams/admin/question-reports/${id}/resolve`, data);
    return res.data;
  },
  getSocialPosts: async (limit = 30): Promise<{ posts: SocialPost[]; last_cron_run: { started_at: string; status: string } | null; mode: string }> => {
    const res = await api.get('/admin/social-posts', { params: { limit } });
    return res.data;
  },
  getNotificationsLog: async (params?: {
    channel?: string; category?: string; status_filter?: string; limit?: number;
  }): Promise<{ items: NotificationLogEntry[]; total: number }> => {
    const res = await api.get('/admin/notifications-log', { params });
    return res.data;
  },
  getGameAnalytics: async (): Promise<GameAnalytics> => {
    const res = await api.get<GameAnalytics>('/admin/game-analytics');
    return res.data;
  },
  getLiveActivity: async (): Promise<LiveActivity> => {
    const res = await api.get<LiveActivity>('/admin/live-activity');
    return res.data;
  },
  getAuditLog: async (params?: { action?: string; target_type?: string; limit?: number }): Promise<{ items: AuditLogEntry[]; total: number }> => {
    const res = await api.get('/admin/audit-log', { params });
    return res.data;
  },

  // İstatistik & Raporlama Faz 2 — içerik doğruluk analitiği (bkz. admin/reports sayfası)
  getContentAccuracySummary: async (): Promise<ContentAccuracySummary> => {
    const res = await api.get<ContentAccuracySummary>('/admin/content-accuracy/summary');
    return res.data;
  },
  getContentAccuracyQuestions: async (params?: {
    exam_type?: string; min_attempts?: number; limit?: number; order?: 'weakest' | 'strongest' | 'most_attempted';
  }): Promise<QuestionAccuracyResponse> => {
    const res = await api.get<QuestionAccuracyResponse>('/admin/content-accuracy/questions', { params });
    return res.data;
  },
  getContentAccuracyWords: async (params?: {
    source?: 'system' | 'user'; min_attempts?: number; limit?: number; order?: 'weakest' | 'strongest' | 'most_attempted';
  }): Promise<WordAccuracyResponse> => {
    const res = await api.get<WordAccuracyResponse>('/admin/content-accuracy/words', { params });
    return res.data;
  },

  // İstatistik & Raporlama Faz 3 madde C — veri doğruluğu/güvenilirlik paneli
  // (bkz. admin_platform.py /content-accuracy/flags/*, content_flag_service.py)
  scanContentFlags: async (): Promise<ContentFlagScanResult> => {
    const res = await api.post<ContentFlagScanResult>('/admin/content-accuracy/flags/scan');
    return res.data;
  },
  getContentFlags: async (params?: {
    status?: 'open' | 'fixed' | 'dismissed'; content_type?: 'exam_question' | 'system_word' | 'user_word'; limit?: number;
  }): Promise<ContentFlagsResponse> => {
    const res = await api.get<ContentFlagsResponse>('/admin/content-accuracy/flags', { params });
    return res.data;
  },
  updateContentFlag: async (flagId: string, data: { status: 'open' | 'fixed' | 'dismissed'; admin_note?: string }): Promise<ContentFlagItem> => {
    const res = await api.patch<ContentFlagItem>(`/admin/content-accuracy/flags/${flagId}`, data);
    return res.data;
  },

  // İstatistik & Raporlama Faz 3 madde E — zaman bazlı periyodik snapshot
  // (bkz. admin_platform.py /platform-stats/snapshots/*)
  getPlatformSnapshots: async (days = 30): Promise<PlatformSnapshotsResponse> => {
    const res = await api.get<PlatformSnapshotsResponse>('/admin/platform-stats/snapshots', { params: { days } });
    return res.data;
  },
  capturePlatformSnapshot: async (targetDate?: string): Promise<Record<string, unknown>> => {
    const res = await api.post('/admin/platform-stats/snapshots/capture', targetDate ? { target_date: targetDate } : {});
    return res.data;
  },

  // İstatistik & Raporlama Faz 3 madde H — abonelik-segment korelasyonu
  // (bkz. admin_platform.py /subscription-segments)
  getSubscriptionSegments: async (days = 30): Promise<SubscriptionSegmentsResponse> => {
    const res = await api.get<SubscriptionSegmentsResponse>('/admin/subscription-segments', { params: { days } });
    return res.data;
  },

  // İstatistik & Raporlama Faz 3 madde I — periyot benchmark (takvim/
  // filtreleme frontend'de, bkz. admin/reports/page.tsx::TrendPanel)
  getPlatformSnapshotBenchmark: async (days = 30): Promise<PlatformSnapshotBenchmark> => {
    const res = await api.get<PlatformSnapshotBenchmark>('/admin/platform-stats/benchmark', { params: { days } });
    return res.data;
  },

  // Kurumlar — admin-only (13 Eylül 2026, madde 9 B2B satış paketi
  // kapsamı netleşirken self-serve kurum oluşturma kapatıldı). Kurum
  // artık sadece admin panelden, B2B paketini satın alan müşterinin
  // e-postası owner olarak verilerek açılıyor (bkz. routes/organizations.py).
  listOrganizations: async (): Promise<AdminOrganizationItem[]> => {
    const res = await api.get<{ items: AdminOrganizationItem[] }>('/organizations/admin');
    return res.data.items;
  },
  createOrganization: async (input: OrganizationCreateAdminInput): Promise<OrganizationListItem> => {
    const res = await api.post<OrganizationListItem>('/organizations', {
      name: input.name,
      owner_email: input.ownerEmail,
      plan: input.plan,
      member_limit: input.memberLimit,
      expires_at: input.expiresAt,
      notes: input.notes,
      teach_enabled: input.teachEnabled ?? false,
    });
    return res.data;
  },
  // Öncelik #9 (B2B Satış Paketi) — mevcut bir kurumun paket bilgilerini
  // (plan/limit/süre/not) güncelleme. Sadece gönderilen alanlar değişir.
  updateOrganization: async (
    orgId: string, input: Partial<OrganizationCreateAdminInput>
  ): Promise<AdminOrganizationItem> => {
    const res = await api.patch<AdminOrganizationItem>(`/organizations/${orgId}/admin`, {
      ...(input.name !== undefined && { name: input.name }),
      ...(input.plan !== undefined && { plan: input.plan }),
      ...(input.memberLimit !== undefined && { member_limit: input.memberLimit }),
      ...(input.expiresAt !== undefined && { expires_at: input.expiresAt }),
      ...(input.notes !== undefined && { notes: input.notes }),
      ...(input.teachEnabled !== undefined && { teach_enabled: input.teachEnabled }),
    });
    return res.data;
  },
};

// ── Games API (Kelime Tahmin Oyunu) ────────────────────────────
export type GameMode =
  | 'wordle'
  | 'multiple_choice'
  | 'typing'
  | 'matching'
  | 'listening'
  | 'sprint'
  | 'sentence_building'
  | 'fill_blank'
  | 'true_false'
  | 'word_chain'
  // 23 Ekim 2026, Behçet'in kullanıcı isteği — "Cümle Kurma" oyununda Genel
  // Havuz'a ek, tüm gramer konularını kapsayan "Gramer Pratiği" seçeneği.
  // Kutudan tıklayarak değil, kullanıcı cümleyi kendi yazıyor (bkz. games.py
  // _choose_grammar_sentence). sentence_building'den bağımsız bir mod.
  | 'grammar_sentence'
  // 26 Kasım 2026, Behçet'in kullanıcı isteği — TRT1 "Lingo Türkiye"
  // uyarlaması: tam kelime tahmini + Wordle tarzı geri bildirim + kilitli
  // harf mekaniği (bkz. backend games.py docstring'i).
  | 'lingo'
  // Telaffuz (Aralık 2026) -- bkz. docs/telaffuz-plani.md.
  | 'speaking'
  | 'speak_recall';
export type PoolSource = 'own' | 'general';
// multiple_choice modunda soru yönü. wordle modunda kullanılmaz (her zaman anlam
// gösterilip kelime bulunur). "definition_to_word" (Faz 2, monolingual) sadece
// pool_source="general" ile çalışır.
export type Direction = 'word_to_meaning' | 'meaning_to_word' | 'definition_to_word';

export interface GameSession {
  id: string;
  mode: GameMode;
  pool_source: PoolSource;
  direction: Direction;
  score: number;
  xp_earned: number;
  started_at: string;
  ended_at: string | null;
}

export interface GameWordOption {
  id: string;
  text: string;
}

export interface NextWordResult {
  finished: boolean;
  word_id?: string | null;
  general_word_id?: string | null;
  word?: string | null;
  meaning?: string | null;
  example?: string | null;
  options?: GameWordOption[] | null;
  direction?: Direction | null; // multiple_choice modunda dolu
  // ── wordle (adam asmaca) moduna özel alanlar ──
  word_length?: number | null;
  revealed?: string | null;
  max_wrong_guesses?: number | null;
  // ── lingo moduna özel alanlar (26 Kasım 2026) ──
  lingo_word_length?: number | null;
  lingo_locked?: (string | null)[] | null;
  lingo_max_guesses?: number | null;
  lingo_guesses_used?: number | null;
  lingo_pot?: number | null;
  // 27 Kasım 2026 -- bu kelime 12 adımlık LINGO_LENGTH_SEQUENCE'ın bir
  // "bonus" basamağında mı (3x4 -> bonus -> 3x5 -> bonus -> final 4-5-6-7).
  lingo_is_bonus?: boolean | null;
  // 27 Kasım 2026 -- süre/final sistemi (TRT1 "Lingo Türkiye" formatı).
  // lingo_attempt_ends_at: final DIŞI kelimelerde her denemenin kendi 10
  // saniyelik sayacı (yanlış/zaman aşımı -> yeniden başlar). lingo_is_final:
  // bu kelime dizinin son 4 basamağından biri mi (4/5/6/7 harfli final).
  // lingo_final_pot: final boyunca BİRİKEN (henüz XP'ye çevrilmemiş) ortak
  // kasa. lingo_final_clock_ends_at: finalin TEK, ORTAK, sıfırlanmayan 120
  // saniyelik saati. lingo_awaiting_final_choice: 6 harfli bilindi, 7
  // harfliye (büyük ödül) geçmeden önce risk/bank seçimi bekleniyor.
  lingo_attempt_ends_at?: string | null;
  lingo_is_final?: boolean;
  lingo_final_pot?: number | null;
  lingo_final_clock_ends_at?: string | null;
  lingo_awaiting_final_choice?: boolean;
  // ── sentence_building (cümle kurma) moduna özel alan ──
  sentence_tokens?: string[] | null;
  // ── grammar_sentence (Gramer Pratiği) moduna özel alanlar — bkz. backend
  // NextWordResponse. Serbest metin girişi: kullanıcı prompt_sentence'ı
  // kendi yazarak çevirir, correct_sentence/acceptable_answers ile kontrol
  // edilir (kutudan tıklama YOK, bkz. 23 Ekim 2026 kullanıcı isteği). ──
  grammar_sentence_id?: string | null;
  question_type?: 'tr_en' | 'en_tr' | null;
  prompt_sentence?: string | null;
  correct_sentence?: string | null;
  acceptable_answers?: string[] | null;
  word_hints?: { phrase: string; translation: string }[] | null;
  topic_tag?: string | null;
  level?: string | null;
}

export interface GameAttemptResult {
  id: string;
  is_correct: boolean;
  xp_awarded: number;
  session_score: number;
  leveled_up: boolean;
  new_level: number | null;
}

export interface GuessLetterResult {
  letter: string;
  correct: boolean;
  revealed: string;
  guessed_letters: string[];
  wrong_guesses: number;
  max_wrong_guesses: number;
  is_complete: boolean;
  is_game_over: boolean;
  word?: string | null;
  xp_awarded: number;
  leveled_up: boolean;
  new_level: number | null;
}

// 26 Kasım 2026 -- POST /games/sessions/{id}/lingo/guess yanıtı.
// GuessLetterResult ile AYNI ilke, farkı tam-kelime tahmini + pozisyon
// bazlı geri bildirim + kilitli harfler (backend games.py::
// LingoGuessResponse ile AYNI alanlar).
export interface LingoGuessResult {
  guess: string;
  feedback: string[];
  locked: (string | null)[];
  guesses_used: number;
  max_guesses: number;
  pot: number;
  is_complete: boolean;
  is_game_over: boolean;
  word?: string | null;
  xp_awarded: number;
  leveled_up: boolean;
  new_level: number | null;
  lingo_is_bonus?: boolean;
  // 27 Kasım 2026 -- /lingo/guess, /lingo/timeout, /lingo/final/choice
  // ÜÇÜNÜN DE DÖNDÜĞÜ AYNI şekil (backend LingoGuessResponse, bkz. yukarıdaki
  // NextWordResult'taki eşdeğer alanların açıklaması).
  lingo_attempt_ends_at?: string | null;
  lingo_is_final?: boolean;
  lingo_final_pot?: number | null;
  lingo_final_clock_ends_at?: string | null;
  lingo_awaiting_final_choice?: boolean;
  // "stage_won" | "grand_prize_won" | "grand_prize_lost" | "final_timeout"
  // | "banked" | "risked" -- bkz. backend schemas/games.py yorumu.
  lingo_final_result?: string | null;
}

export interface GameFinishResult {
  id: string;
  mode: GameMode;
  pool_source: PoolSource;
  score: number;
  xp_earned: number;
  started_at: string;
  ended_at: string;
  word_count: number;
  correct_count: number;
}

export const gamesApi = {
  createSession: async (
    mode: GameMode,
    pool_source: PoolSource,
    direction: Direction = 'word_to_meaning',
    exam: string | null = null
  ): Promise<GameSession> => {
    const res = await api.post<GameSession>('/games/sessions', { mode, pool_source, direction, ...(exam ? { exam } : {}) });
    return res.data;
  },

  examPool: async (): Promise<{ learning_lang: string; native_lang: string; counts: Record<string, number> }> =>
    (await api.get('/games/exam-pool')).data,

  nextWord: async (sessionId: string): Promise<NextWordResult> => {
    const res = await api.get<NextWordResult>(`/games/sessions/${sessionId}/next-word`);
    return res.data;
  },

  submitAttempt: async (
    sessionId: string,
    data: {
      word_id?: string;
      general_word_id?: string;
      // 23 Ekim 2026, Behçet'in kullanıcı isteği — grammar_sentence modu
      // için üçüncü, birbirini dışlayan kimlik alanı (bkz. backend
      // AttemptCreate).
      grammar_sentence_id?: string;
      is_correct: boolean;
      attempts_count?: number;
      time_taken_ms?: number;
    }
  ): Promise<GameAttemptResult> => {
    const res = await api.post<GameAttemptResult>(`/games/sessions/${sessionId}/attempt`, data);
    return res.data;
  },

  guessLetter: async (sessionId: string, letter: string): Promise<GuessLetterResult> => {
    const res = await api.post<GuessLetterResult>(`/games/sessions/${sessionId}/guess-letter`, { letter });
    return res.data;
  },

  lingoGuess: async (sessionId: string, word: string): Promise<LingoGuessResult> => {
    const res = await api.post<LingoGuessResult>(`/games/sessions/${sessionId}/lingo/guess`, { word });
    return res.data;
  },

  // 27 Kasım 2026 -- kullanıcı kendi 10 sn'lik deneme süresi (final dışı)
  // ya da finalin ortak 120 sn'lik saati dolduğunda istemci bunu çağırır.
  lingoTimeout: async (sessionId: string): Promise<LingoGuessResult> => {
    const res = await api.post<LingoGuessResult>(`/games/sessions/${sessionId}/lingo/timeout`, {});
    return res.data;
  },

  // 27 Kasım 2026 -- 6 harfli final kelimesi bilindikten sonra 7 harfliye
  // (büyük ödül) geçmeden önceki risk/bank seçimi.
  lingoFinalChoice: async (
    sessionId: string,
    choice: 'risk' | 'bank'
  ): Promise<LingoGuessResult> => {
    const res = await api.post<LingoGuessResult>(`/games/sessions/${sessionId}/lingo/final/choice`, { choice });
    return res.data;
  },

  finishSession: async (sessionId: string): Promise<GameFinishResult> => {
    const res = await api.post<GameFinishResult>(`/games/sessions/${sessionId}/finish`);
    return res.data;
  },

  // V2 madde #6 (Faz 2) -- zayif zorluk seviyesi ozeti (dashboard widget'i icin).
  weakDifficulty: async (days = 30, limit = 5): Promise<WeakDifficultyResult> => {
    const res = await api.get<WeakDifficultyResult>('/games/stats/weak-difficulty', {
      params: { days, limit },
    });
    return res.data;
  },
};

// ── Social API (Madde 6, Faz 1 — Arkadaşlık + Takip + Profil) ──
export const socialApi = {
  searchUsers: async (q: string, limit = 20): Promise<UserCard[]> => {
    const res = await api.get('/social/users/search', { params: { q, limit } });
    return res.data.items;
  },

  // ── Arkadaşlık ──
  getFriends: async (): Promise<FriendshipItem[]> => {
    const res = await api.get('/social/friends');
    return res.data.items;
  },
  getPendingRequests: async (): Promise<PendingRequests> => {
    const res = await api.get<PendingRequests>('/social/friends/pending');
    return res.data;
  },
  sendFriendRequest: async (username: string): Promise<FriendshipItem> => {
    const res = await api.post<FriendshipItem>('/social/friends/request', { username });
    return res.data;
  },
  acceptFriendRequest: async (friendshipId: string): Promise<FriendshipItem> => {
    const res = await api.post<FriendshipItem>(`/social/friends/${friendshipId}/accept`);
    return res.data;
  },
  declineFriendRequest: async (friendshipId: string): Promise<FriendshipItem> => {
    const res = await api.post<FriendshipItem>(`/social/friends/${friendshipId}/decline`);
    return res.data;
  },
  removeFriend: async (userId: string): Promise<void> => {
    await api.delete(`/social/friends/${userId}`);
  },

  // ── Takip ──
  follow: async (userId: string): Promise<void> => {
    await api.post(`/social/follow/${userId}`);
  },
  unfollow: async (userId: string): Promise<void> => {
    await api.delete(`/social/follow/${userId}`);
  },
  getFollowers: async (): Promise<UserCard[]> => {
    const res = await api.get('/social/followers');
    return res.data.items;
  },
  getFollowing: async (): Promise<UserCard[]> => {
    const res = await api.get('/social/following');
    return res.data.items;
  },

  // ── Herkese açık profil ──
  getPublicProfile: async (username: string): Promise<PublicProfile> => {
    const res = await api.get<PublicProfile>(`/social/profile/${username}`);
    return res.data;
  },

  // ── Engelleme (Faz 2) ──
  blockUser: async (userId: string): Promise<void> => {
    await api.post(`/social/block/${userId}`);
  },
  unblockUser: async (userId: string): Promise<void> => {
    await api.delete(`/social/block/${userId}`);
  },
  getBlockedUsers: async (): Promise<UserCard[]> => {
    const res = await api.get('/social/blocked');
    return res.data.items;
  },

  // ── Mesajlaşma (Faz 2) — polling tabanlı, gerçek zamanlı değil ──
  getConversations: async (): Promise<ConversationItem[]> => {
    const res = await api.get('/social/conversations');
    return res.data.items;
  },
  getConversationThread: async (username: string): Promise<ConversationThread> => {
    const res = await api.get<ConversationThread>(`/social/conversations/${username}`);
    return res.data;
  },
  sendMessage: async (username: string, body: string): Promise<MessageItem> => {
    const res = await api.post<MessageItem>(`/social/conversations/${username}`, { body });
    return res.data;
  },
  getUnreadMessageCount: async (): Promise<number> => {
    const res = await api.get('/social/messages/unread-count');
    return res.data.unread_count;
  },

  // ── Meydan okuma (Faz 3) ──
  createChallenge: async (username: string, mode: string): Promise<ChallengeItem> => {
    const res = await api.post<ChallengeItem>('/social/challenges', { username, mode });
    return res.data;
  },
  getChallenges: async (): Promise<ChallengesList> => {
    const res = await api.get<ChallengesList>('/social/challenges');
    return res.data;
  },
  acceptChallenge: async (challengeId: string): Promise<ChallengeItem> => {
    const res = await api.post<ChallengeItem>(`/social/challenges/${challengeId}/accept`);
    return res.data;
  },
  declineChallenge: async (challengeId: string): Promise<ChallengeItem> => {
    const res = await api.post<ChallengeItem>(`/social/challenges/${challengeId}/decline`);
    return res.data;
  },
  cancelChallenge: async (challengeId: string): Promise<void> => {
    await api.post(`/social/challenges/${challengeId}/cancel`);
  },
  submitChallengeScore: async (challengeId: string, sessionId: string): Promise<ChallengeItem> => {
    const res = await api.post<ChallengeItem>(`/social/challenges/${challengeId}/submit`, {
      session_id: sessionId,
    });
    return res.data;
  },
};

// ── Referans/Davet Programı (V2 öncelik #8) ─────────────────────
// Ödül GRANT etme mantığı burada yok — sadece okuma (bkz. backend/app/api/routes/referrals.py).
export const referralsApi = {
  getMine: async (): Promise<ReferralsSummary> => {
    const res = await api.get<ReferralsSummary>('/referrals/me');
    return res.data;
  },
};

// ── Notifications API (Madde 3a — Dashboard bildirim alanı) ────
export const notificationsApi = {
  getAll: async (limit = 20): Promise<{ items: Notification[]; unread_count: number }> => {
    const res = await api.get('/notifications', { params: { limit } });
    return res.data;
  },
  markRead: async (id: string): Promise<Notification> => {
    const res = await api.patch<Notification>(`/notifications/${id}/read`);
    return res.data;
  },
  markAllRead: async (): Promise<void> => {
    await api.patch('/notifications/read-all');
  },
};

// ── Düello API (V2 §6.3 Faz 3a/3e — Gerçek Zamanlı Düello) ──
export const duelsApi = {
  // 18 Eylul 2026 -- mode eklendi ('multiple_choice' | 'wordle'). Onceden
  // burasi hep varsayilan (multiple_choice) moda sabitti -- wordle
  // duellosu HICBIR istemciden olusturulamiyordu (backend hazir ama
  // erisilemezdi, bkz. backend duels.py).
  create: async (mode: DuelMode = 'multiple_choice', max_players = 8, round_count = 10): Promise<DuelResponse> => {
    const res = await api.post<DuelResponse>('/duels', { mode, max_players, round_count });
    return res.data;
  },
  list: async (): Promise<DuelListResponse> => {
    const res = await api.get<DuelListResponse>('/duels');
    return res.data;
  },
  getStatus: async (duelId: string): Promise<DuelStatusResponse> => {
    const res = await api.get<DuelStatusResponse>(`/duels/${duelId}`);
    return res.data;
  },
  join: async (duelId: string): Promise<DuelResponse> => {
    const res = await api.post<DuelResponse>(`/duels/${duelId}/join`);
    return res.data;
  },
  leave: async (duelId: string): Promise<void> => {
    await api.post(`/duels/${duelId}/leave`);
  },
  start: async (duelId: string): Promise<DuelResponse> => {
    const res = await api.post<DuelResponse>(`/duels/${duelId}/start`);
    return res.data;
  },
  getCurrentRound: async (duelId: string): Promise<DuelRoundPublic> => {
    const res = await api.get<DuelRoundPublic>(`/duels/${duelId}/rounds/current`);
    return res.data;
  },
  beginRound: async (duelId: string): Promise<DuelRoundPublic> => {
    const res = await api.post<DuelRoundPublic>(`/duels/${duelId}/rounds/begin`);
    return res.data;
  },
  submitAnswer: async (duelId: string, selectedOption: string): Promise<DuelAnswerResponse> => {
    const res = await api.post<DuelAnswerResponse>(`/duels/${duelId}/rounds/answer`, {
      selected_option: selectedOption,
    });
    return res.data;
  },
  advanceRound: async (duelId: string): Promise<DuelStatusResponse> => {
    const res = await api.post<DuelStatusResponse>(`/duels/${duelId}/rounds/advance`);
    return res.data;
  },
  // -- Arkadasa davet (Faz 3f, 10 Eylul 2026 -- "arkadasa davet gonderme") --
  invite: async (
    username: string,
    mode: DuelMode = 'multiple_choice',
    max_players = 2,
    round_count = 10
  ): Promise<DuelInviteItem> => {
    const res = await api.post<DuelInviteItem>('/duels/invite', { username, mode, max_players, round_count });
    return res.data;
  },
  listInvites: async (): Promise<DuelInvitesListResponse> => {
    const res = await api.get<DuelInvitesListResponse>('/duels/invites/mine');
    return res.data;
  },
  acceptInvite: async (inviteId: string): Promise<DuelResponse> => {
    const res = await api.post<DuelResponse>(`/duels/invites/${inviteId}/accept`);
    return res.data;
  },
  declineInvite: async (inviteId: string): Promise<void> => {
    await api.post(`/duels/invites/${inviteId}/decline`);
  },
  cancelInvite: async (inviteId: string): Promise<void> => {
    await api.post(`/duels/invites/${inviteId}/cancel`);
  },
  // -- Faz 3f: oda sahibi bekleyen odayi silebilsin --
  cancel: async (duelId: string): Promise<void> => {
    await api.post(`/duels/${duelId}/cancel`);
  },
  // 18 Eylul 2026 -- mode='wordle' duellolarina ozel: su anki turda TEK
  // bir harf tahmini gonderir (bkz. backend duels.py::submit_round_guess_letter).
  guessLetter: async (duelId: string, letter: string): Promise<DuelGuessLetterResponse> => {
    const res = await api.post<DuelGuessLetterResponse>(`/duels/${duelId}/rounds/guess-letter`, { letter });
    return res.data;
  },

  guessWord: async (duelId: string, word: string): Promise<DuelLingoGuessResponse> => {
    const res = await api.post<DuelLingoGuessResponse>(`/duels/${duelId}/rounds/guess-word`, { word });
    return res.data;
  },

  // 27 Kasım 2026 -- kullanıcı kendi 10 sn'lik deneme süresi içinde tahmin
  // göndermediğinde istemci bunu çağırır (bkz. backend duels.py::
  // lingo_round_timeout).
  lingoTimeout: async (duelId: string): Promise<DuelLingoGuessResponse> => {
    const res = await api.post<DuelLingoGuessResponse>(`/duels/${duelId}/rounds/lingo-timeout`, {});
    return res.data;
  },

  // Olta Düellosu (15 Aralık 2026): şu anki turda bir şık seç -- ilk doğru
  // cevap balığı tutar (bkz. backend duels.py::submit_round_fish).
  fish: async (duelId: string, selectedOption: string): Promise<DuelFishResponse> => {
    const res = await api.post<DuelFishResponse>(`/duels/${duelId}/rounds/fish`, {
      selected_option: selectedOption,
    });
    return res.data;
  },
};

// ── Olta Düellosu "sisteme karşı" yol haritası (backend routes/fishing.py) ──
export const fishingApi = {
  getRoadmap: async (): Promise<FishingRoadmap> => {
    const res = await api.get<FishingRoadmap>('/fishing/roadmap');
    return res.data;
  },
  play: async (stage: number, node: number): Promise<DuelResponse> => {
    const res = await api.post<DuelResponse>('/fishing/roadmap/play', { stage, node });
    return res.data;
  },
};

// ── Lig API (V2 §6.3 Faz 3b — haftalık kademe ligleri) ──
export const leaguesApi = {
  getMyLeague: async (): Promise<LeagueStatusResponse> => {
    const res = await api.get<LeagueStatusResponse>('/leagues/me');
    return res.data;
  },
  getOverview: async (): Promise<LeagueOverviewResponse> => {
    const res = await api.get<LeagueOverviewResponse>('/leagues/overview');
    return res.data;
  },
  // -- Faz 3f: herhangi bir lig grubunun tam siralama tablosu (Tum Ligler'den tiklaninca) --
  getDetail: async (leagueId: string): Promise<LeagueStatusResponse> => {
    const res = await api.get<LeagueStatusResponse>(`/leagues/${leagueId}`);
    return res.data;
  },
};

// ── Ozel Lig API (V2 Faz 3 devami, 10 Eylul 2026 -- "kendi
// arkadaslarimdan olusan ozel lig kurup kendi aramizda yarisabilmeliyim")
// Backend: /api/v1/custom-leagues/* (bkz. backend/app/api/routes/custom_leagues.py)
export const customLeaguesApi = {
  create: async (name: string, max_members = 20): Promise<CustomLeagueItem> => {
    const res = await api.post<CustomLeagueItem>('/custom-leagues', { name, max_members });
    return res.data;
  },
  listMine: async (): Promise<CustomLeagueListResponse> => {
    const res = await api.get<CustomLeagueListResponse>('/custom-leagues/mine');
    return res.data;
  },
  getDetail: async (leagueId: string): Promise<CustomLeagueDetailResponse> => {
    const res = await api.get<CustomLeagueDetailResponse>(`/custom-leagues/${leagueId}`);
    return res.data;
  },
  delete: async (leagueId: string): Promise<void> => {
    await api.delete(`/custom-leagues/${leagueId}`);
  },
  leave: async (leagueId: string): Promise<void> => {
    await api.post(`/custom-leagues/${leagueId}/leave`);
  },
  transferOwnership: async (leagueId: string, newOwnerUserId: string): Promise<CustomLeagueItem> => {
    const res = await api.post<CustomLeagueItem>(`/custom-leagues/${leagueId}/transfer-ownership`, { new_owner_user_id: newOwnerUserId });
    return res.data;
  },
  invite: async (leagueId: string, username: string): Promise<CustomLeagueInviteItem> => {
    const res = await api.post<CustomLeagueInviteItem>(`/custom-leagues/${leagueId}/invite`, { username });
    return res.data;
  },
  listInvites: async (): Promise<CustomLeagueInvitesListResponse> => {
    const res = await api.get<CustomLeagueInvitesListResponse>('/custom-leagues/invites/mine');
    return res.data;
  },
  acceptInvite: async (inviteId: string): Promise<CustomLeagueItem> => {
    const res = await api.post<CustomLeagueItem>(`/custom-leagues/invites/${inviteId}/accept`);
    return res.data;
  },
  declineInvite: async (inviteId: string): Promise<void> => {
    await api.post(`/custom-leagues/invites/${inviteId}/decline`);
  },
  cancelInvite: async (inviteId: string): Promise<void> => {
    await api.post(`/custom-leagues/invites/${inviteId}/cancel`);
  },
};

// ── Görev haritası API (V2 §6.3 Faz 3c) ──
export const questsApi = {
  list: async (): Promise<QuestListResponse> => {
    const res = await api.get<QuestListResponse>('/quests');
    return res.data;
  },
};

// ── Kurum Raporu — İstatistik & Raporlama V2 öncelik #3, madde B ──
// NOT: organizations.py backend'i (kurum oluştur/üye davet/liderlik tablosu)
// V2 öncelik #4'ün ("B2B Kurumsal Lig arayüzü") bir parçası ve HENÜZ hiç
// web/mobil ekranı yok — bu API sadece rapor ucu için, kurum yönetimi
// (oluşturma/davet/üye listesi) burada YOK, öncelik #4'te eklenecek.
export interface OrgReportTopLearner {
  user_id: string;
  username: string | null;
  xp_gained: number;
}

export interface OrgReportWeakTopic {
  topic_tag: string;
  attempts: number;
  accuracy: number;
}

export interface OrganizationReport {
  org: { id: string; name: string | null; plan: string | null };
  period: 'week' | 'month';
  member_count: number;
  active_member_count: number;
  study: {
    minutes_current: number; minutes_previous: number; minutes_change_pct: number | null;
    sessions_current: number; sessions_previous: number; sessions_change_pct: number | null;
  };
  accuracy: { current: number | null; previous: number | null };
  vocabulary: {
    new_words_current: number; new_words_previous: number; new_words_change_pct: number | null;
  };
  top_learners: OrgReportTopLearner[];
  weak_topics: OrgReportWeakTopic[];
  badges_earned_current: number;
  // Faz 3 madde G (KVKK onay mekanizması) — top_learners'a dahil edilen
  // (rapor paylaşımına onay vermiş) üye sayısı / toplam üye sayısı.
  consent_summary: { consented_count: number; total_count: number };
}

export interface OrganizationConsentStatus {
  consent_given: boolean;
  consented_at: string | null;
}

// V2 öncelik #4 (12 Eylül 2026) — "B2B Kurumsal Lig Arayüzü": kurum
// oluşturma/listeleme/üye davet-yönetimi web ekranları. Backend zaten
// hazırdı (routes/organizations.py) — bu sadece web istemcisi.
// Admin paneli — TÜM kurumların listesi (13 Eylül 2026, bkz. adminApi.listOrganizations)
export interface AdminOrganizationItem {
  id: string;
  name: string;
  plan: string;
  created_at: string;
  member_count: number;
  owner_email: string | null;
  owner_username: string | null;
  // Öncelik #9 (B2B Satış Paketi, 13 Eylül 2026)
  member_limit: number | null;
  expires_at: string | null;
  is_expired: boolean;
  notes: string | null;
  teach_enabled?: boolean;
}

// adminApi.createOrganization / updateOrganization girişi — plan/limit/
// süre/not hepsi opsiyonel (create'te boş bırakılırsa sınırsız/süresiz).
export interface OrganizationCreateAdminInput {
  name: string;
  ownerEmail: string;
  plan?: string;
  memberLimit?: number | null;
  expiresAt?: string | null;
  notes?: string | null;
  teachEnabled?: boolean;
}

export interface OrganizationListItem {
  id: string;
  name: string;
  plan: string;
  created_at: string;
  my_role: 'owner' | 'admin' | 'member' | string;
  // Öncelik #9 (B2B Satış Paketi, 13 Eylül 2026) — üye kendi kurumunun
  // limitini/süresini görebilir (notes hariç, bkz. backend şeması).
  // is_expired backend'de hesaplanır (frontend render sırasında
  // Date.now() ÇAĞIRMAZ — React purity kuralı).
  member_limit: number | null;
  expires_at: string | null;
  is_expired: boolean;
  teach_enabled?: boolean;
}

export interface OrganizationMember {
  user_id: string;
  username: string | null;
  email: string | null;
  role: 'owner' | 'admin' | 'member' | string;
  joined_at: string;
  total_xp: number;
  consent_given: boolean;
}

export const organizationsApi = {
  getReport: async (orgId: string, period: 'week' | 'month' = 'week'): Promise<OrganizationReport> => {
    const res = await api.get<OrganizationReport>(`/organizations/${orgId}/report`, { params: { period } });
    return res.data;
  },
  exportReport: async (orgId: string, period: 'week' | 'month', format: ReportExportFormat): Promise<void> => {
    const res = await api.get(`/organizations/${orgId}/report/export`, {
      params: { period, format },
      responseType: 'blob',
    });
    downloadBlobResponse(res.data, `lexis-kurum-rapor-${period}.${format}`);
  },
  sendReportEmail: async (
    orgId: string, period: 'week' | 'month', format: ReportExportFormat
  ): Promise<{ sent: boolean; to: string }> => {
    const res = await api.post(`/organizations/${orgId}/report/send-email`, null, { params: { period, format } });
    return res.data;
  },
  // Faz 3 madde G (KVKK onay mekanizması) — üyenin kendi rızasıyla,
  // kurum raporunda (top_learners) isimli görünmeye onay vermesi/geri
  // çekmesi. Sadece kendi üyeliği için (bkz. backend route docstring'i).
  getConsent: async (orgId: string): Promise<OrganizationConsentStatus> => {
    const res = await api.get<OrganizationConsentStatus>(`/organizations/${orgId}/consent`);
    return res.data;
  },
  setConsent: async (orgId: string, consent: boolean): Promise<OrganizationConsentStatus> => {
    const res = await api.put<OrganizationConsentStatus>(`/organizations/${orgId}/consent`, { consent });
    return res.data;
  },

  // V2 öncelik #4 — kurum listeleme/üye davet-yönetimi (oluşturma artık
  // admin-only, bkz. adminApi.createOrganization yukarısı)
  list: async (): Promise<OrganizationListItem[]> => {
    const res = await api.get<{ items: OrganizationListItem[] }>('/organizations');
    return res.data.items;
  },
  listMembers: async (orgId: string): Promise<OrganizationMember[]> => {
    const res = await api.get<{ items: OrganizationMember[] }>(`/organizations/${orgId}/members`);
    return res.data.items;
  },
  inviteMember: async (orgId: string, email: string, role: 'admin' | 'teacher' | 'member'): Promise<OrganizationMember> => {
    const res = await api.post<OrganizationMember>(`/organizations/${orgId}/members`, { email, role });
    return res.data;
  },
  removeMember: async (orgId: string, userId: string): Promise<void> => {
    await api.delete(`/organizations/${orgId}/members/${userId}`);
  },
};

// ── Adaptif Öğrenme Motoru Madde 2 (24 Eylül 2026) — haftalık çalışma programı ──
// backend/app/api/routes/study_program.py
export const studyProgramApi = {
  current: async (): Promise<StudyProgram> => {
    const res = await api.get<StudyProgram>('/study-program/current');
    return res.data;
  },
  weeklyQuiz: async (): Promise<ExamPracticeQuestionsResult> => {
    const res = await api.get<ExamPracticeQuestionsResult>('/study-program/weekly-quiz');
    return res.data;
  },
  // 23 Kasım 2026 -- "Haftalık Toplu Pratik": mobile/src/api/studyProgram.ts
  // ile birebir aynı endpoint (bkz. backend GET /study-program/weekly-bulk-practice).
  weeklyBulkPractice: async (): Promise<ExamPracticeQuestionsResult> => {
    const res = await api.get<ExamPracticeQuestionsResult>('/study-program/weekly-bulk-practice');
    return res.data;
  },
  // 24 Kasım 2026 -- "Ayın Taktik Sınavı": mobile/src/api/studyProgram.ts ile
  // birebir aynı endpoint (bkz. backend GET /study-program/monthly-tactic-exam).
  monthlyTacticExam: async (): Promise<ExamPracticeQuestionsResult> => {
    const res = await api.get<ExamPracticeQuestionsResult>('/study-program/monthly-tactic-exam');
    return res.data;
  },
};

// ── Ana sayfa hedef seviye ilerlemesi (3 Kasım 2026) ────────────────────
// backend/app/api/routes/level_goal.py / app/services/level_goal_service.py
export interface LevelGoalBreakdown {
  exam_accuracy_pct: number;
  exam_attempts: number;
  game_score_pct: number;
  game_xp_30d: number;
  study_program_pct: number;
  study_program_topics_completed: number | null;
  study_program_topics_total: number | null;
}

export interface LevelGoal {
  available: boolean;
  reason?: 'no_placement';
  needs_target?: boolean;
  learning_lang: string;
  placement_level?: string;
  current_level?: string;
  current_level_name?: string;
  target_level?: string | null;
  target_level_name?: string;
  suggested_target_level?: string;
  percent?: number;
  completed_steps?: number;
  total_steps?: number;
  breakdown?: LevelGoalBreakdown;
}

export const levelGoalApi = {
  get: async (): Promise<LevelGoal> => {
    const res = await api.get<LevelGoal>('/me/level-goal');
    return res.data;
  },
  setTarget: async (target_level: string): Promise<LevelGoal> => {
    const res = await api.patch<LevelGoal>('/me/level-goal', { target_level });
    return res.data;
  },
};

// ── "Günlük Kelime Avı" (24 Eylül 2026, Madde 2 seçimi) ────────────────
// backend/app/api/routes/daily_challenge.py ile birebir aynı alan eşleşmesi
// (mobile/src/api/dailyChallenge.ts ile de aynı).
export interface DailyChallengeState {
  puzzle_date: string;
  learning_lang: string;
  revealed: string;
  guessed_letters: string[];
  wrong_guesses: number;
  max_wrong_guesses: number;
  is_complete: boolean;
  is_failed: boolean;
  word: string | null;
  meaning: string | null;
  example: string | null;
  streak: number;
}

export interface DailyChallengeGuessResult {
  letter: string;
  correct: boolean;
  revealed: string;
  guessed_letters: string[];
  wrong_guesses: number;
  max_wrong_guesses: number;
  is_complete: boolean;
  is_failed: boolean;
  word: string | null;
  meaning: string | null;
  example: string | null;
  streak: number;
}

export const dailyChallengeApi = {
  // Gün için henüz kelime üretilmediyse backend null döner (cron henüz
  // çalışmadı / bu dil için uygun kelime yok) — CefrBadge/XPBar'daki AYNI
  // soft-disable deseni: çağıran taraf null'ı "kart hiç gösterme" olarak ele alır.
  today: async (): Promise<DailyChallengeState | null> => {
    const res = await api.get<DailyChallengeState | null>('/daily-challenge/today');
    return res.data;
  },
  guessLetter: async (letter: string): Promise<DailyChallengeGuessResult> => {
    const res = await api.post<DailyChallengeGuessResult>('/daily-challenge/guess-letter', { letter });
    return res.data;
  },
};

// ── "Roleplay/diyalog botu" (ilk sürüm: 24 Eylül 2026; 25 Kasım 2026'da
// dallanan diyalog ağacına geçiş — serbest metin yerine hazır cümleleri
// işaretleyerek konuşma pratiği). backend/app/api/routes/roleplay.py ile
// birebir aynı alan eşleşmesi.
export interface RoleplayScenarioSummary {
  slug: string;
  title_tr: string;
  title_en: string;
}

export interface RoleplayCategory {
  slug: string;
  title_tr: string;
  title_en: string;
  icon: string;
  scenarios: RoleplayScenarioSummary[];
}

export interface RoleplayOption {
  id: string;
  text: string;
}

export interface RoleplaySessionResponse {
  id: string;
  scenario_slug: string;
  category_slug: string;
  learning_lang: string;
  status: string;
  bot_line: string;
  options: RoleplayOption[];
}

export interface RoleplayChoiceResponse {
  reaction: string;
  quality: 'good' | 'ok' | 'poor';
  next_bot_line: string | null;
  options: RoleplayOption[] | null;
  status: string;
  xp_awarded: number;
}

export interface RoleplayFinishResponse {
  status: string;
  xp_awarded: number;
}

export const roleplayApi = {
  listCategories: async (): Promise<RoleplayCategory[]> => {
    const res = await api.get<RoleplayCategory[]>('/roleplay/categories');
    return res.data;
  },
  startSession: async (scenario_slug: string): Promise<RoleplaySessionResponse> => {
    const res = await api.post<RoleplaySessionResponse>('/roleplay/sessions', { scenario_slug });
    return res.data;
  },
  chooseOption: async (sessionId: string, optionId: string): Promise<RoleplayChoiceResponse> => {
    const res = await api.post<RoleplayChoiceResponse>(`/roleplay/sessions/${sessionId}/choices`, { option_id: optionId });
    return res.data;
  },
  finishSession: async (sessionId: string): Promise<RoleplayFinishResponse> => {
    const res = await api.post<RoleplayFinishResponse>(`/roleplay/sessions/${sessionId}/finish`);
    return res.data;
  },
};

// ── Görsel Tara — premium özellik (10 Kasım 2026 kullanıcı isteği:
// "bir resim çektiğimizde içindeki metni çözecek, hem metnin çevirisini
// yapacak, hem de metindeki kelimeleri liste halinde yazacak") ──
// Backend 403 döndürürse (premium değilse) çağıran taraf getErrorMessage
// ile mesajı gösterip /premium'a yönlendirmeli.
export const imageScanApi = {
  scan: async (file: File): Promise<ImageScanResult> => {
    const form = new FormData();
    form.append('file', file);
    const res = await api.post<ImageScanResult>('/image-scan', form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return res.data;
  },
};

// ── Çengel Bulmaca (crossword) — 18 Kasım 2026 kullanıcı isteği ──
// mobile/src/api/crossword.ts ile AYNI desen.
export const crosswordApi = {
  // 23 Kasım 2026 kullanıcı isteği -- her çağrıya opsiyonel `mode` parametresi
  // (standard/reverse/own_pool, bkz. mobile/src/api/crossword.ts ile birebir
  // aynı desen), backend'e query param olarak iletilir.
  levels: async (mode: CrosswordMode = 'standard'): Promise<CrosswordLevelsResponse> => {
    const res = await api.get<CrosswordLevelsResponse>('/crossword/levels', { params: { mode } });
    return res.data;
  },
  level: async (level: number, mode: CrosswordMode = 'standard'): Promise<CrosswordLevelResponse> => {
    const res = await api.get<CrosswordLevelResponse>(`/crossword/levels/${level}`, { params: { mode } });
    return res.data;
  },
  attemptWord: async (
    level: number,
    wordId: string,
    answer: string,
    mode: CrosswordMode = 'standard'
  ): Promise<CrosswordAttemptResult> => {
    const res = await api.post<CrosswordAttemptResult>(
      `/crossword/levels/${level}/words/${wordId}/attempt`,
      { answer },
      { params: { mode } }
    );
    return res.data;
  },
  hint: async (
    level: number,
    wordId: string,
    revealedCount: number,
    viaAd: boolean = false,
    mode: CrosswordMode = 'standard'
  ): Promise<CrosswordHintResult> => {
    const res = await api.post<CrosswordHintResult>(
      `/crossword/levels/${level}/words/${wordId}/hint`,
      { revealed_count: revealedCount, via_ad: viaAd },
      { params: { mode } }
    );
    return res.data;
  },
};

// ── Kelime Kartı Oluştur (Aralık 2026) ─────────────────────────────
// Basılabilir kelime kartı PDF'i: Lexis kelime havuzu veya kullanıcının
// kendi listesi, 3 şablon (bkz. backend app/api/routes/word_cards.py).
export type WordCardSource = 'system' | 'own' | 'exam';
export type WordCardExam = string; // 'all' ya da sınav kodu
export type WordCardCefr = 'A1' | 'A2' | 'B1' | 'B2' | 'C1';
export type WordCardLevel = WordCardCefr | 'all';
export type WordCardOwnStatus = 'all' | 'learning' | 'learned';
export type WordCardTemplate = 'classic' | 'vivid' | 'minimal';

export interface WordCardOptions {
  learning_lang: string;
  native_lang: string;
  learning_lang_name: string;
  native_lang_name: string;
  system_counts: Record<WordCardLevel, number>;
  own_counts: Record<WordCardOwnStatus, number>;
  exam_counts?: Record<string, number>;
  templates: WordCardTemplate[];
  max_cards: number;
  card_labels: {
    own: string; meaning: string; example: string; note: string;
  };
}

export interface WordCardSample {
  word: string;
  meaning: string;
  example: string;
  word_type: string;
  /** CEFR seviyesi (A1..C1) veya havuzla eşleşmeyen kendi kelimeleri için "own" */
  level: string;
}

export interface WordCardPdfRequest {
  source: WordCardSource;
  level: WordCardLevel;
  status: WordCardOwnStatus;
  exam?: WordCardExam;
  start: number;
  count: number;
  template: WordCardTemplate;
  include_guide: boolean;
}

export const wordCardsApi = {
  getOptions: async (): Promise<WordCardOptions> => {
    const res = await api.get<WordCardOptions>('/word-cards/options');
    return res.data;
  },
  getSample: async (
    source: WordCardSource, level: WordCardLevel, status: WordCardOwnStatus, exam: WordCardExam = 'all'
  ): Promise<{ cards: WordCardSample[] }> => {
    const res = await api.get<{ cards: WordCardSample[] }>('/word-cards/sample', {
      params: { source, level, status, exam },
    });
    return res.data;
  },
  downloadPdf: async (body: WordCardPdfRequest): Promise<void> => {
    const res = await api.post('/word-cards/pdf', body, { responseType: 'blob' });
    const end = body.start + body.count - 1;
    const kind = body.source === 'own' ? 'listem' : body.source === 'exam' ? `sinav-${body.exam ?? 'all'}` : body.level;
    downloadBlobResponse(res.data, `lexis-kelime-kartlari-${kind}-${body.start}-${end}-${body.template}.pdf`);
  },
};

// ── Haftalık Makale (Aralık 2026) — backend/app/api/routes/articles.py ──
export const articlesApi = {
  current: async (level?: string) => (await api.get('/articles/current', { params: level ? { level } : {} })).data,
  get: async (slug: string, level?: string) => (await api.get(`/articles/${slug}`, { params: level ? { level } : {} })).data,
  archive: async (params: { q?: string; date_from?: string; date_to?: string; topic?: string }) =>
    (await api.get('/articles', { params })).data as { items: any[]; total: number; my_level: string },
  complete: async (slug: string, level: string, quiz_score: number | null) =>
    (await api.post(`/articles/${slug}/complete`, { level, quiz_score })).data as { xp_gained: number; already: boolean },
  addWords: async (slug: string) => (await api.post(`/articles/${slug}/words`)).data as { added: string[]; skipped: string[] },
  publicGet: async (slug: string, level: string, lang = 'en') =>
    (await api.get(`/articles/public/${slug}`, { params: { level, lang } })).data,
  // Admin paneli — Makale yönetimi (Aralık 2026)
  adminList: async () => (await api.get('/articles/admin/list')).data as { items: AdminArticleItem[] },
  adminGet: async (slug: string) => (await api.get(`/articles/admin/${slug}`)).data as AdminArticleDetail,
  adminPublish: async (slug: string, now: boolean) => (await api.post(`/articles/admin/${slug}/publish`, { now })).data,
  adminUnpublish: async (slug: string) => (await api.post(`/articles/admin/${slug}/unpublish`)).data,
  adminDelete: async (slug: string) => (await api.delete(`/articles/admin/${slug}`)).data,
};

// ── News in Lexis (28 Aralık 2026) — backend/app/api/routes/news.py ──
export interface AdminNewsItem {
  slug: string; publish_date: string; category: string; title_tr: string; sources: string | null;
  status: 'draft' | 'published'; issues: string[];
  preview: { title: string; levels: Record<string, { text: string[]; words: { w: string; d: string }[]; q: string }> } | null;
}
export const newsAdminApi = {
  list: async () => (await api.get('/news/admin/list')).data as { items: AdminNewsItem[] },
  publish: async (slug: string) => (await api.post(`/news/admin/${slug}/publish`)).data,
  unpublish: async (slug: string) => (await api.post(`/news/admin/${slug}/unpublish`)).data,
};

export interface AdminArticleItem {
  slug: string; week_no: number; publish_date: string; topic: string; title_tr: string;
  status: 'draft_tr' | 'approved_tr' | 'published'; published_at: string | null;
  langs_ready: number; langs_total: number; ready: boolean;
}
export interface AdminArticleBody {
  title: string;
  levels: Record<string, string[]>;
  keywords: { word: string; meanings: Record<string, string> }[];
  quiz: { q: string; options: string[]; answer: number; why: Record<string, string> }[];
  closing?: string;
}
export interface AdminArticleDetail extends AdminArticleItem {
  sources: string | null;
  draft_tr: { title_en?: string; title_tr?: string; summary_tr?: string; levels_tr?: Record<string, string[]>; notes_tr?: string } | null;
  content: Record<string, AdminArticleBody>;
  check: { missing: string[]; issues: string[]; ready: boolean };
}


// ── Premium programı (seviyeler, kurum kodu, sosyal medya doğrulama) ─────────
export interface PremiumProgramStatus {
  tier: 'bronze' | 'silver' | 'gold' | null;
  until: string | null;
  source: string | null;
  features: Record<string, { limit?: number | null; used?: number; period?: string; unlocked?: boolean; min_tier?: string }>;
  redemption: { status: string; org_name: string; tier: string; require_social: boolean } | null;
  claims: Record<string, { status: string; note?: string | null }>;
}
export interface AdminSubscriber {
  user_id: string;
  username: string | null;
  display_name: string | null;
  email: string;
  created_at: string | null;
  tier: 'bronze' | 'silver' | 'gold' | null;
  source: string | null;
  premium_until: string | null;
  state: 'active' | 'expiring' | 'expired';
  subscription: { store: string | null; plan_code: string | null; status: string | null; product_id: string | null; current_period_end: string | null; cancelled_at: string | null; created_at: string | null } | null;
  subscription_count: number;
  redemption: { status: string; redeemed_at: string | null; activated_at: string | null; code: string | null; org_name: string | null } | null;
}
export interface AdminSubscribersResponse {
  items: AdminSubscriber[];
  summary: { total: number; active: number; expiring: number; expired: number; by_tier: Record<string, number>; by_source: Record<string, number> };
}

export const premiumProgramApi = {
  me: async (): Promise<PremiumProgramStatus> => (await api.get('/premium-program/me')).data,
  redeem: async (code: string) => (await api.post('/premium-program/redeem', { code })).data,
  submitClaim: async (platform: 'youtube' | 'instagram', handle: string, proof: File) => {
    const fd = new FormData();
    fd.append('handle', handle);
    fd.append('proof', proof);
    return (await api.post(`/premium-program/social/${platform}`, fd, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })).data;
  },
  adminCreateCodes: async (body: { org_name: string; tier: string; count: number; max_uses: number; duration_days?: number; require_social?: boolean; expires_at?: string | null; prefix?: string }) =>
    (await api.post('/premium-program/admin/codes', body)).data as { codes: string[] },
  adminListCodes: async () => (await api.get('/premium-program/admin/codes')).data as { items: Array<{ id: string; code: string; org_name: string; tier: string; max_uses: number; used_count: number; active: boolean; require_social: boolean; created_at: string }> },
  adminSetActive: async (id: string, active: boolean) => (await api.post(`/premium-program/admin/codes/${id}/active`, null, { params: { active } })).data,
  adminListClaims: async (status = 'pending') => (await api.get('/premium-program/admin/claims', { params: { status } })).data as { items: Array<{ id: string; user_id: string; platform: string; handle: string; proof_url: string | null; status: string; user: { username?: string } }> },
  adminReview: async (id: string, approve: boolean, note?: string) => (await api.post(`/premium-program/admin/claims/${id}/review`, { approve, note })).data as { premium_activated: boolean },
  adminRevokePremium: async (userId: string, resetCode = true) =>
    (await api.post(`/premium-program/admin/subscribers/${userId}/revoke`, { reset_code: resetCode })).data as { ok: boolean; store_active: boolean; reset: { redemptions: number; claims: number } },
  adminSubscribers: async (params: { q?: string; tier?: string; source?: string; state?: string } = {}) => (await api.get('/premium-program/admin/subscribers', { params })).data as AdminSubscribersResponse,
};

// ── Odak Odası (Aralık 2026) — backend/app/api/routes/focus.py ──
export type FocusSeat = { public_id: string; seat: number; nickname: string; state: 'focus' | 'break'; outfit?: any; is_me: boolean };
export type FocusRoomState = { room: { id: string; name: string; capacity: number }; count: number; seats: FocusSeat[]; heartbeat_interval?: number };
export const focusApi = {
  join: async (planned_min: number, capacity = 12) =>
    (await api.post('/focus/rooms/join', { planned_min, capacity })).data as FocusRoomState & { session_id: string; started_at: string; planned_min: number; heartbeat_interval: number },
  room: async (roomId: string, sessionId: string) =>
    (await api.get(`/focus/rooms/${roomId}`, { params: { session_id: sessionId } })).data as FocusRoomState,
  heartbeat: async (sid: string) => (await api.post(`/focus/sessions/${sid}/heartbeat`)).data,
  setState: async (sid: string, state: 'focus' | 'break') => (await api.post(`/focus/sessions/${sid}/state`, { state })).data,
  leave: async (sid: string) => (await api.post(`/focus/sessions/${sid}/leave`)).data,
  complete: async (sid: string) => (await api.post(`/focus/sessions/${sid}/complete`)).data as { ok: boolean; xp_awarded: number; rewarded?: boolean; already?: boolean; daily_limit?: number },
  statsToday: async () => (await api.get('/focus/stats/today')).data as { focused_today: number; online_now: number },
  report: async (public_id: string) => (await api.post('/focus/report', { public_id })).data,
  block: async (public_id: string) => (await api.post('/focus/block', { public_id })).data,
};

// Karakterim (14 Aralık 2026)
export const characterApi = {
  get: async () =>
    (await api.get('/character')).data as { config: Record<string, string>; total_xp: number; catalog: Record<string, Record<string, number>> },
  save: async (config: Record<string, string>) => (await api.put('/character', { config })).data as { config: Record<string, string> },
};

// Harf Çemberi (15 Aralık 2026)
export type HarfLetter = { letter: string; status: 'pending' | 'pass' | 'correct' | 'wrong'; word?: string };
export type HarfState = {
  id: string; status: 'active' | 'finished'; source: 'exam' | 'pool' | 'own'; exam: string | null; learning_lang: string;
  total_seconds: number; remaining_seconds: number; letters: HarfLetter[];
  current: { index: number; letter: string; meaning: string; definition: string; pos: string; length: number } | null;
  correct: number; wrong: number; passed: number; xp: number;
};
export const harfApi = {
  options: async () =>
    (await api.get('/harf/options')).data as { learning_lang: string; native_lang: string; supported: boolean; letters: number; seconds: number[]; exam_cards: number; exams: Record<string, number> },
  start: async (source: 'exam' | 'pool' | 'own', exam: string | null, seconds: number) =>
    (await api.post('/harf/start', { source, exam, seconds })).data as HarfState,
  answer: async (id: string, guess: string) =>
    (await api.post(`/harf/runs/${id}/answer`, { guess })).data as { result: 'correct' | 'wrong' | 'timeout' | 'finished'; word?: string; state: HarfState },
  pass: async (id: string) => (await api.post(`/harf/runs/${id}/pass`)).data as { state: HarfState },
  goto: async (id: string, index: number) => (await api.post(`/harf/runs/${id}/goto`, { index })).data as { state: HarfState },
  finish: async (id: string) =>
    (await api.post(`/harf/runs/${id}/finish`)).data as { state: HarfState; reveal: { letter: string; word: string; meaning: string; status: string }[] },
};


// ── YDS / YÖKDİL deneme sınavları (15 Aralık 2026) ──
export interface MockQuestion {
  id: string; position: number; category: string; passage: string | null; group_key: string | null;
  question_text: string; options: { id: string; text: string }[];
}
export interface MockSessionPayload {
  session_id: string; exam_type: string; field: string | null; kind: 'short' | 'full' | 'live'; mock_no: number | null;
  started_at: string; ends_at: string; server_now: string; questions: MockQuestion[];
}
export interface MockCatalog {
  lang: string; total: number; duration_min: number; short_total: number; short_duration_min: number; is_premium: boolean;
  blueprint: Record<string, { category: string; count: number; help: string }[]>;
  groups: { exam_type: 'yds' | 'yokdil'; field: string | null; ready_count: number;
    mocks: { mock_no: number; ready: boolean; best_short: number | null; best_full: number | null }[] }[];
}
export interface ExamResultAnalysis {
  headline: string;
  level: { scale: string; label: string; score: number; detail: string };
  overall: { correct: number; total: number; unanswered: number; pct: number };
  sections: { category: string; label: string; correct: number; total: number; unanswered: number; pct: number; status: 'strong' | 'ok' | 'weak'; lost: number; potential_gain_pts: number }[];
  skills: { tag: string; correct: number; total: number; pct: number; tip: string | null }[];
  strengths: string[]; weaknesses: string[];
  priorities: { category: string; label: string; pct: number; lost: number; potential_gain_pts: number; why: string; tips: string[] }[];
  time: { elapsed_sec: number; limit_sec: number; pace_sec: number; notes: string[] };
  behavior: string[]; plan: string[];
}
export interface MockResult {
  session_id: string; exam_type?: string; field?: string | null; kind: string; mock_no?: number | null;
  score: number; correct: number; total: number; elapsed_sec?: number; review_locked?: boolean;
  by_category?: Record<string, { correct: number; total: number }>;
  review?: (MockQuestion & { correct_option: string; selected: string | null; is_correct: boolean; explanation: string | null; topic_tag: string | null })[];
  rank?: number; participants?: number; percentile?: number;
  analysis?: ExamResultAnalysis;
}
export interface MockAnalysis {
  mock_count: number; avg_full_score: number | null; estimated_score: number | null; estimated_level: string | null; best_score: number | null;
  trend: { at: string; score: number; exam_type: string; kind: string }[];
  categories: { category: string; correct: number; total: number; pct: number; help: string }[];
  weakest_categories: { category: string; correct: number; total: number; pct: number; help: string }[];
  practice_by_type: { exam_type: string; correct: number; total: number; pct: number }[];
  weak_topics: { topic_tag: string; correct: number; total: number; pct: number }[];
  recent: { id: string; exam_type: string; field: string | null; kind: string; mock_no: number | null; score: number; correct: number; total: number; at: string }[];
  overview: {
    total_questions: number; mock_questions: number; practice_questions: number; study_seconds: number; active_days: number; streak: number;
    heatmap: { date: string; count: number }[]; weekly: { week: string; questions: number }[]; avg_sec_per_question: number | null;
    first_score: number | null; latest_score: number | null; improvement: number | null; best_rank: number | null;
    types: { exam_type: string; field: string | null; count: number; avg: number; best: number; last: number; change: number | null }[];
    next_level: { level: string; points: number; need: number } | null;
  };
  exams: { id: string; exam_type: string; field: string | null; kind: string; mock_no: number | null; live: boolean; score: number; correct: number; total: number;
    elapsed_sec: number | null; at: string; by_category: Record<string, { correct: number; total: number }>; rank?: number; participants?: number; percentile?: number }[];
  category_trends: Record<string, { at: string; pct: number }[]>;
  topic_trends: { topic_tag: string; total: number; pct: number; series: { week: string; pct: number; n: number }[] }[];
  practice_series: { at: string; exam_type: string; mode: string; total: number; pct: number }[];
}
export const mockApi = {
  analysis: async (): Promise<MockAnalysis> => (await api.get<MockAnalysis>('/mock/analysis')).data,
  catalog: async (lang = 'en'): Promise<MockCatalog> => (await api.get<MockCatalog>('/mock/catalog', { params: { lang } })).data,
  start: async (body: { exam_type: string; lang?: string; field?: string | null; mock_no: number; kind: 'short' | 'full' }): Promise<MockSessionPayload> =>
    (await api.post<MockSessionPayload>('/mock/start', body)).data,
  finish: async (sessionId: string, answers: Record<string, string | null>): Promise<MockResult> =>
    (await api.post<MockResult>(`/mock/sessions/${sessionId}/finish`, { answers })).data,
  result: async (sessionId: string): Promise<MockResult> => (await api.get<MockResult>(`/mock/sessions/${sessionId}/result`)).data,
  daily: async (lang = 'en'): Promise<{ done_today: boolean; today_score: number | null; wrong_pool: number; next_short_mock: number | null }> => (await api.get('/mock/daily', { params: { lang } })).data,
  categoryStart: async (category: string, exam_type = 'yds', lang = 'en'): Promise<MockSessionPayload> => (await api.post<MockSessionPayload>('/mock/category/start', { category, exam_type, lang })).data,
  dailyStart: async (lang = 'en'): Promise<MockSessionPayload> => (await api.post<MockSessionPayload>('/mock/daily/start', null, { params: { lang } })).data,
  history: async (): Promise<Array<{ id: string; exam_type: string; field: string | null; kind: string; mock_no: number | null; score: number; correct: number; total: number; elapsed_sec: number; started_at: string }>> =>
    (await api.get('/mock/history')).data,
};

// ───────── Hata Atölyesi (yanlış yapılan deneme soruları) ─────────
export interface WorkshopItem {
  id: string; exam_type: 'yds' | 'yokdil'; lang: string; field: string | null; category: string; mock_no: number | null; position: number | null;
  question_text: string; wrong_count: number; attempts: number; status: 'pending' | 'fixed' | 'clean'; last_at: string;
}
export interface WorkshopSummary {
  pending: number; fixed: number; fix_rate: number; streak_days: number;
  categories: { category: string; pending: number; fixed: number }[]; suggest_category: string | null;
}
export interface WorkshopDetail extends WorkshopItem {
  passage: string | null; options: Record<string, string>; correct_option: string; explanation: string | null; topic_tag: string | null;
  pattern: string | null; history: { at: string; selected: string | null; is_correct: boolean; source: string }[]; can_add_words: boolean;
}
export const workshopApi = {
  summary: async (lang = 'en'): Promise<WorkshopSummary> => (await api.get('/mock/workshop/summary', { params: { lang } })).data,
  list: async (p: { lang?: string; status?: string; category?: string | null; exam_type?: string | null; limit?: number; offset?: number }): Promise<{ total: number; items: WorkshopItem[] }> =>
    (await api.get('/mock/workshop/list', { params: Object.fromEntries(Object.entries(p).filter(([, v]) => v != null && v !== '')) })).data,
  detail: async (id: string): Promise<WorkshopDetail> => (await api.get(`/mock/workshop/question/${id}`)).data,
  start: async (body: { lang?: string; status?: string; category?: string | null; exam_type?: string | null; question_ids?: string[]; similar_to?: string; count?: number }): Promise<MockSessionPayload> =>
    (await api.post<MockSessionPayload>('/mock/workshop/start', body)).data,
};

// ───────── Canlı YDS / YÖKDİL sınavları ─────────
export interface LiveExam {
  id: string; exam_type: 'yds' | 'yokdil'; field: string | null; title: string; year: number; season: number;
  status: 'polling' | 'scheduled' | 'live' | 'finished' | 'cancelled';
  starts_at: string | null; duration_min: number; join_window_min: number; poll_closes_at: string | null; join_deadline: string | null;
  options: { id: string; starts_at: string; votes: number }[]; my_vote: string | null; total_votes: number;
  my_session: { id: string; status: string; score: number | null } | null;
  can_join: boolean; ready: boolean; server_now: string;
  my_tier?: 'bronze' | 'silver' | 'gold' | null; my_question_count?: number | null;
}
export interface LiveLeaderboard {
  participants: number; my_rank: number | null; avg_score: number | null;
  top: { rank: number; score: number; correct: number; elapsed_sec: number; me: boolean }[];
}
export const liveApi = {
  list: async (): Promise<{ exams: LiveExam[]; server_now: string; my_tier?: 'bronze' | 'silver' | 'gold' | null }> => (await api.get('/live/exams')).data,
  vote: async (id: string, optionId: string): Promise<LiveExam> => (await api.post<LiveExam>(`/live/exams/${id}/vote`, { option_id: optionId })).data,
  join: async (id: string): Promise<MockSessionPayload> => (await api.post<MockSessionPayload>(`/live/exams/${id}/join`)).data,
  leaderboard: async (id: string): Promise<LiveLeaderboard> => (await api.get<LiveLeaderboard>(`/live/exams/${id}/leaderboard`)).data,
};

// ── Diğer Sınavlar: tam deneme (IELTS / TOEFL, 27 Aralık 2026) ──
export interface CertSection { key: 'reading' | 'listening' | 'writing'; label: string; minutes: number; count: number; tts?: boolean; writing_tasks?: number }
export interface CertQuestion {
  id: string; position: number; category: string; passage: string | null; group_key: string | null; question_text: string;
  options: { id: string; text: string }[] | { min_words?: number; minutes?: number };
}
export interface CertSessionPayload {
  session_id: string; exam: string; mock_no: number; started_at: string; ends_at: string; server_now: string;
  sections: CertSection[]; tts_lang: string; questions: CertQuestion[];
}
export interface CertCatalog {
  is_premium: boolean;
  exams: { exam: string; name: string; lang: string; sections: CertSection[]; total_items: number; scored_items: number; total_minutes: number; ready_count: number;
    mocks: { mock_no: number; ready: boolean; best: number | null; locked: boolean }[] }[];
}
export interface CertResult {
  session_id: string; exam: string; mock_no: number; score: number; correct: number; total: number; elapsed_sec: number;
  by_category: Record<string, { correct: number; total: number }>;
  review: { id: string; position: number; category: string; passage: string | null; question_text: string; options: { id: string; text: string }[];
    correct_option: string; selected: string | null; is_correct: boolean; explanation: string | null; topic_tag: string | null }[];
  writing: { id: string; position: number; prompt: string; data: string | null; text: string; word_count: number; min_words: number | null; minutes: number | null; rubric: string[]; model_answer: string | null }[];
  analysis?: ExamResultAnalysis;
}
export const certMockApi = {
  catalog: async (): Promise<CertCatalog> => (await api.get<CertCatalog>('/cert-mock/catalog')).data,
  start: async (body: { exam: string; mock_no: number }): Promise<CertSessionPayload> => (await api.post<CertSessionPayload>('/cert-mock/start', body)).data,
  finish: async (sessionId: string, answers: Record<string, string | null>): Promise<CertResult> =>
    (await api.post<CertResult>(`/cert-mock/sessions/${sessionId}/finish`, { answers })).data,
  result: async (sessionId: string): Promise<CertResult> => (await api.get<CertResult>(`/cert-mock/sessions/${sessionId}/result`)).data,
};


// ── ÖSYM sınav takvimi + sınav planları (27 Aralık 2026) ──────────
export const examCalendarApi = {
  list: async (): Promise<ExamCalendarItem[]> => {
    const res = await api.get('/exam-calendar');
    return res.data.exams;
  },
  plans: async (): Promise<ExamPlan[]> => {
    const res = await api.get('/exam-calendar/plans');
    return res.data.plans;
  },
  createPlan: async (data: ExamPlanCreate): Promise<ExamPlan> => {
    const res = await api.post<ExamPlan>('/exam-calendar/plans', data);
    return res.data;
  },
  deletePlan: async (id: string): Promise<void> => {
    await api.delete(`/exam-calendar/plans/${id}`);
  },
};

// Makale Çalışması (31 Aralık 2026) — 6 adımlı 30 dk makale çalışma yöntemi
export interface ReadingLabSession {
  id: string;
  session_date: string;
  title: string;
  source_kind: 'own' | 'lexis';
  source_slug?: string | null;
  source_url?: string | null;
  article_text: string;
  data: Record<string, any>;
  steps_done: number[];
  completed: boolean;
  updated_at: string;
}
export type ReadingLabInput = Pick<ReadingLabSession, 'title' | 'source_kind' | 'article_text' | 'data' | 'steps_done' | 'completed'> & {
  source_slug?: string | null;
  source_url?: string | null;
};
export const readingLabApi = {
  list: async () =>
    (await api.get('/reading-lab/sessions')).data.sessions as Pick<ReadingLabSession, 'id' | 'session_date' | 'title' | 'source_kind' | 'steps_done' | 'completed' | 'updated_at'>[],
  get: async (id: string) => (await api.get(`/reading-lab/sessions/${id}`)).data as ReadingLabSession,
  create: async (body: ReadingLabInput) => (await api.post('/reading-lab/sessions', body)).data as ReadingLabSession,
  update: async (id: string, body: ReadingLabInput) => (await api.put(`/reading-lab/sessions/${id}`, body)).data as ReadingLabSession,
  remove: async (id: string) => { await api.delete(`/reading-lab/sessions/${id}`); },
  library: async () => (await api.get('/reading-lab/library')).data.sessions as ReadingLabLibItem[],
  exportSession: async (id: string) => (await api.post(`/reading-lab/sessions/${id}/export`)).data as ReadingLabExport,
};
export type ReadingLabLibItem = {
  id: string; session_date: string; title: string; source_kind: 'own' | 'lexis'; source_url: string | null;
  completed: boolean; steps_done: number[]; missing: number[];
  set_ids: { vocab: string | null; colls: string | null; grammar: string | null };
  vocab: { term: string; meaning: string }[];
  colls: { term: string; meaning: string; example: string | null }[];
  grammar: { term: string; meaning: string }[];
  summary: string;
};
export type ReadingLabExport = {
  plan_id: string | null; empty: boolean; words_added: number;
  sets: { kind: 'vocab' | 'colls' | 'grammar'; id: string; name: string; count: number; added: number }[];
};
