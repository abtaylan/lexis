// src/api/client.ts — web'deki lib/api.ts'in axios kurulumunun mobil karşılığı.
//
// Farklar:
//  - Token localStorage yerine SecureStore'da (bkz. utils/storage.ts).
//  - 401'de web'deki gibi window.location.href yok — bunun yerine bir
//    "unauthorized" event yayınlanır, AuthProvider bunu dinleyip logout()
//    çağırır ve navigasyon /login'e yönlendirir (bkz. store/auth.tsx).
//  - 401 ALINDIĞINDA ÖNCE refresh_token İLE SESSİZCE YENİLEME DENENİR (bkz.
//    tryRefreshToken) — Instagram tarzı "bir kere giriş yap, oturumu
//    kapatmadıkça bir daha sorma" davranışı için (3 Ekim 2026 kullanıcı
//    isteği). Access token Supabase'de varsayılan olarak 1 saatte
//    dolduğundan, bu olmadan kullanıcı uygulamayı 1 saatten uzun süre kapalı
//    tuttuğunda her seferinde e-posta/şifre girmek zorunda kalıyordu —
//    refresh_token zaten saklanıyordu ama hiçbir yerde kullanılmıyordu.
import axios from 'axios';
import Constants from 'expo-constants';
import { DeviceEventEmitter, Platform } from 'react-native';
import { secureStorage } from '@/utils/storage';
import { isOnline, setOnline } from '@/lib/offline/network';
import { cacheKey, cacheRead, cacheWrite } from '@/lib/offline/cache';
import { enqueueWrite, isQueueable } from '@/lib/offline/queue';
import { localWordsDue, localWordsList } from '@/lib/offline/localWords';

// Çevrimdışı mod (23 Aralık 2026): GET yanıtları cihaza yazılır, ağ yokken oradan döner;
// izinli yazma istekleri sıraya alınıp bağlantı gelince gönderilir (bkz. lib/offline/*).
const NO_CACHE = /^\/(auth|duels?|focus|roleplay|ads?|subscriptions?|messages?|live|games\/sessions|harf\/sessions|mock\/sessions|exams\/sessions|image-scan|premium-program)(\/|$|\?)/;
function shouldCacheGet(config: { method?: string; url?: string; responseType?: string; headers?: unknown }): boolean {
  if ((config.method ?? 'get').toLowerCase() !== 'get') return false;
  if (config.responseType && config.responseType !== 'json') return false;
  return !!config.url && !NO_CACHE.test(config.url);
}
function isNetworkFailure(error: { response?: unknown; code?: string }): boolean {
  return !error.response && error.code !== 'ERR_CANCELED';
}

// admin panelde "kayit platformu" + kullanici bazli giris istatistikleri
// icin (bkz. backend/app/services/login_events_service.py, migration
// 075_signup_platform_and_login_events). Expo web export'u da 'web' olarak
// isaretlenir (Platform.OS === 'web'), gercek native build'lerde ios/android.
const CLIENT_PLATFORM = Platform.OS === 'ios' ? 'ios' : Platform.OS === 'android' ? 'android' : 'web';

export const TOKEN_KEY = 'lexis_access_token';
export const REFRESH_TOKEN_KEY = 'lexis_refresh_token';

// EXPO_PUBLIC_ önekli env değişkenleri Expo tarafından otomatik olarak
// process.env'e gömülür (build-time). .env dosyası için bkz. mobile/.env.example.
const BASE_URL =
  process.env.EXPO_PUBLIC_API_URL ||
  (Constants.expoConfig?.extra?.apiUrl as string | undefined) ||
  'http://localhost:8000';

export const api = axios.create({
  baseURL: `${BASE_URL}/api/v1`,
  headers: { 'Content-Type': 'application/json', 'X-Client-Platform': CLIENT_PLATFORM },
  timeout: 20000,
});

type UnauthorizedHandler = () => void;
let unauthorizedHandler: UnauthorizedHandler | null = null;
export function setUnauthorizedHandler(fn: UnauthorizedHandler | null) {
  unauthorizedHandler = fn;
}

api.interceptors.request.use(async (config) => {
  const token = await secureStorage.getItem(TOKEN_KEY);
  if (token) {
    config.headers = config.headers ?? {};
    (config.headers as Record<string, string>).Authorization = `Bearer ${token}`;
  }
  // Çevrimdışıyken uzun timeout'ta bekletme — önbelleğe hızlı düş.
  if (!isOnline()) config.timeout = 4000;
  return config;
});

// Aynı anda birden fazla istek 401 alırsa (ör. ekran açılışında paralel
// birkaç çağrı), /auth/refresh'i sadece BİR KERE tetikleyip diğerlerini o tek
// yenilemenin sonucunu beklemeye alır. Bu önemli: Supabase'de refresh token
// rotation açık, yani aynı refresh_token'ı paralel iki kere kullanmaya
// çalışmak ikincisinin başarısız olmasına (ve gereksiz bir logout'a) yol açar.
let refreshPromise: Promise<string | null> | null = null;
// Son yenileme denemesi başarısızsa nedeni: 'rejected' = sunucu refresh_token'ı
// geçersiz saydı (gerçekten çıkış gerek), 'network' = ağ/sunucu geçici hatası
// (oturum KORUNMALI — zayıf internette kullanıcıyı atmamak için).
let lastRefreshFailure: 'rejected' | 'network' | null = null;

async function tryRefreshToken(): Promise<string | null> {
  if (refreshPromise) return refreshPromise;

  refreshPromise = (async () => {
    try {
      lastRefreshFailure = null;
      const storedRefreshToken = await secureStorage.getItem(REFRESH_TOKEN_KEY);
      if (!storedRefreshToken) {
        lastRefreshFailure = 'rejected';
        return null;
      }

      // Kasıtlı olarak `api` instance'ı değil, çıplak axios kullanılıyor —
      // `api`'nin request interceptor'ı süresi dolmuş eski access_token'ı
      // Authorization header'ına eklerdi, oysa bu istekte kimlik doğrulama
      // tamamen refresh_token gövdesi üzerinden yapılmalı.
      //
      // BUG FIX (14 Ekim 2026 kullanıcı bildirimi): "kelime oyunu bitince
      // 'panele dön' diyorum, işlem yapıyor simgesi çıkıp kalıyor" — çıplak
      // axios'un (bu `api` instance'ının aksine) VARSAYILAN timeout'u yoktu
      // (sonsuz bekler). Erişim token'ı süresi dolunca (Supabase'de ~1 saat)
      // oyun bitişindeki finishSession() gibi herhangi bir istek 401 alıp bu
      // fonksiyonu tetikliyordu; zayıf/kopan mobil bağlantıda bu /auth/refresh
      // isteği hiç yanıt vermeyip sonsuza dek asılı kalabiliyordu — bu da
      // await eden çağıranın (ör. game.tsx::handleFinish) hiçbir zaman
      // dönmemesine, dolayısıyla ekranın 'loading' spinner'ında sonsuza dek
      // takılı kalmasına yol açıyordu (kullanıcı app'i kapatmadan çıkamıyordu).
      // Açık bir timeout eklendi; zaman aşımında axios hata nesnesinde
      // `response` olmaz, bu yüzden aşağıdaki catch bunu zaten doğru şekilde
      // 'network' (oturumu KORU) olarak sınıflandırıyor — davranış değişmedi,
      // sadece artık gerçekten sonlanıyor.
      const res = await axios.post(
        `${BASE_URL}/api/v1/auth/refresh`,
        { refresh_token: storedRefreshToken },
        { timeout: 15000 }
      );
      const { access_token, refresh_token: newRefreshToken } = res.data as {
        access_token?: string;
        refresh_token?: string;
      };
      if (!access_token) {
        lastRefreshFailure = 'rejected';
        return null;
      }

      await secureStorage.setItem(TOKEN_KEY, access_token);
      if (newRefreshToken) {
        await secureStorage.setItem(REFRESH_TOKEN_KEY, newRefreshToken);
      }
      return access_token;
    } catch (e) {
      const status = (e as { response?: { status?: number } })?.response?.status;
      // 400/401/403: token gerçekten geçersiz/kullanılmış. Yanıt yoksa
      // (timeout, offline) veya 5xx ise geçici sorun sayılır.
      lastRefreshFailure = status === 400 || status === 401 || status === 403 ? 'rejected' : 'network';
      return null;
    } finally {
      refreshPromise = null;
    }
  })();

  return refreshPromise;
}

api.interceptors.response.use(
  (res) => {
    if (!isOnline()) setOnline(true);
    const cfg = res.config;
    if (shouldCacheGet(cfg) && res.status === 200) {
      void cacheWrite(cacheKey(cfg.url ?? '', cfg.params as Record<string, unknown> | undefined), res.data);
    }
    return res;
  },
  async (error) => {
    // ---- Çevrimdışı katmanı: yanıt yok = ağ yok ----
    if (error?.config && !error.response && isNetworkFailure(error)) {
      const cfg = error.config as { method?: string; url?: string; params?: Record<string, unknown>; data?: unknown; responseType?: string; headers?: Record<string, string> };
      const replay = cfg.headers?.['x-lexis-replay'];
      if (!replay) {
        if (shouldCacheGet(cfg)) {
          const hit = await cacheRead(cacheKey(cfg.url ?? '', cfg.params));
          let localData: unknown = hit ? hit.data : null;
          if (!hit && cfg.url === '/words') localData = await localWordsList(cfg.params);
          if (!hit && cfg.url === '/words/due/today') localData = await localWordsDue();
          if (hit || localData) {
            setOnline(false);
            return { data: localData, status: 200, statusText: 'OK', headers: { 'x-lexis-offline': '1' }, config: error.config, request: {} };
          }
        } else if (isQueueable(cfg.method, cfg.url)) {
          let body: unknown = cfg.data;
          if (typeof body === 'string') { try { body = JSON.parse(body); } catch { /* ham bırak */ } }
          await enqueueWrite({ method: (cfg.method ?? 'post').toLowerCase() as 'post' | 'put' | 'patch', url: cfg.url ?? '', data: body, params: cfg.params });
          setOnline(false);
          return { data: { queued: true, offline: true }, status: 202, statusText: 'Queued', headers: { 'x-lexis-offline': '1' }, config: error.config, request: {} };
        }
      }
      setOnline(false);
    }
    const originalRequest = error.config as (typeof error.config & { _retry?: boolean }) | undefined;
    // Web'deki mantıkla aynı: sadece daha önce bir token ile yapılmış istekte
    // 401 alınırsa "oturum süresi doldu" say. Login/Register'da 401 = yanlış
    // şifre demektir, bu durumda refresh denenmemeli/çıkış yapılmamalı.
    const hadAuthHeader = !!originalRequest?.headers?.Authorization;

    if (error.response?.status === 401 && hadAuthHeader && !originalRequest?._retry) {
      // `_retry`, yenilenmiş token ile tekrarlanan isteğin de 401 dönmesi
      // durumunda sonsuz döngüye girilmesini engelliyor.
      originalRequest!._retry = true;
      const newToken = await tryRefreshToken();
      if (newToken) {
        originalRequest!.headers = originalRequest!.headers ?? {};
        (originalRequest!.headers as Record<string, string>).Authorization = `Bearer ${newToken}`;
        return api(originalRequest!);
      }

      // Geçici ağ/sunucu hatası: oturumu silme, sadece bu isteği hata ver.
      if (lastRefreshFailure === 'network') {
        return Promise.reject(error);
      }

      // refresh_token da geçersiz/süresi dolmuş (ör. uygulama haftalarca
      // açılmadıysa) — artık gerçekten oturumu kapatmak gerekiyor.
      await secureStorage.removeItem(TOKEN_KEY);
      await secureStorage.removeItem(REFRESH_TOKEN_KEY);
      unauthorizedHandler?.();
    }
    // Premium kilidi / kota dolu: tek noktadan modal göster (components/PremiumLimitModal.tsx).
    // Ekranlar detail'i metin sanıp basabildiği için nesne metne çevrilir.
    const pd = error.response?.data?.detail;
    if (error.response?.status === 403 && pd && typeof pd === 'object' && (pd.code === 'premium_required' || pd.code === 'quota_exceeded')) {
      DeviceEventEmitter.emit('lexis:premium-limit', pd);
      error.response.data.detail = pd.code === 'quota_exceeded' ? 'Günlük kullanım hakkın doldu.' : 'Bu özellik için üyelik seviyen yeterli değil.';
    }
    return Promise.reject(error);
  }
);
