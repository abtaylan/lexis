// src/widgets/widgetData.ts — widget için günün kelimesi + seri verisi.
//
// Widget uygulama süreci kapalıyken de çizilir (headless JS), bu yüzden veriyi
// kendisi çeker: token SecureStore'dan (api/client.ts) okunur, sonuç
// AsyncStorage'a önbelleklenir. İnternet yoksa son önbellek gösterilir.
import { TOKEN_KEY } from '@/api/client';
import { statsApi } from '@/api/stats';
import { wordsApi } from '@/api/words';
import { bulkStorage, secureStorage } from '@/utils/storage';

const CACHE_KEY = 'lexis_widget_cache_v1';
const LOCALE_KEY = 'lexis_ui_locale'; // i18n/index.tsx ile aynı anahtar
const MAX_AGE_MS = 3 * 60 * 60 * 1000; // 3 saat

export interface WidgetWord {
  word: string;
  meaning: string;
  example: string;
  level: string;
  streak: number;
}

export type WidgetState =
  | { kind: 'word'; data: WidgetWord }
  | { kind: 'open' } // giriş yok / veri alınamadı
  | { kind: 'soon' }; // bu dil çifti için kelime henüz hazır değil

interface CacheEntry extends WidgetWord {
  day: string; // yerel tarih YYYY-MM-DD
  savedAt: number;
}

function today(): string {
  const d = new Date();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${m}-${day}`;
}

async function readCache(): Promise<CacheEntry | null> {
  const raw = await bulkStorage.getItem(CACHE_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as CacheEntry;
  } catch {
    return null;
  }
}

export async function getWidgetLocale(): Promise<string> {
  return (await bulkStorage.getItem(LOCALE_KEY)) ?? 'tr';
}

/** Günü değiştiyse ya da 3 saatten eskiyse yeniden çeker; ağ yoksa önbelleği döner. */
export async function loadWidgetState(force = false): Promise<WidgetState> {
  const token = await secureStorage.getItem(TOKEN_KEY);
  if (!token) {
    await bulkStorage.removeItem(CACHE_KEY);
    return { kind: 'open' };
  }

  const cache = await readCache();
  const fresh = !!cache && cache.day === today() && Date.now() - cache.savedAt < MAX_AGE_MS;
  if (cache && fresh && !force) {
    return { kind: 'word', data: cache };
  }

  try {
    const res = await wordsApi.wordOfTheDay();
    if (!res.found || !res.word) {
      return { kind: 'soon' };
    }
    let streak = cache?.streak ?? 0;
    try {
      const stats = await statsApi.getSummary();
      streak = stats.current_streak ?? 0;
    } catch {
      // seri alınamazsa eski değer kalır
    }
    const entry: CacheEntry = {
      word: res.word,
      meaning: res.meaning_native ?? res.meaning_target ?? '',
      example: res.example_1_target ?? '',
      level: res.level ?? '',
      streak,
      day: today(),
      savedAt: Date.now(),
    };
    await bulkStorage.setItem(CACHE_KEY, JSON.stringify(entry));
    return { kind: 'word', data: entry };
  } catch {
    if (cache) return { kind: 'word', data: cache };
    return { kind: 'open' };
  }
}
