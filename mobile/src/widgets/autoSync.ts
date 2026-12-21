// src/widgets/autoSync.ts — Android Auto (araçta dinleme) kataloğunu hazırlar.
// Müzikle Öğren şarkıları (/clips/songs, herkese açık audio_url) ve arayüz
// metinleri telefonun diliyle yerel servise yazılır. En çok 6 saatte bir.
import { Platform } from 'react-native';
import { clipsApi } from '@/api/clips';
import { bulkStorage } from '@/utils/storage';
import { setCatalog } from '../../modules/lexis-auto/src';
import { widgetStringsFor } from './widgetStrings';

const LAST_KEY = 'lexis_auto_catalog_at';
const LOCALE_KEY = 'lexis_auto_catalog_locale';
const MIN_GAP_MS = 6 * 60 * 60 * 1000;

export async function syncAutoCatalog(locale: string, force = false): Promise<void> {
  if (Platform.OS !== 'android') return;
  const last = Number((await bulkStorage.getItem(LAST_KEY)) ?? '0');
  const lastLocale = await bulkStorage.getItem(LOCALE_KEY);
  // Dil değiştiyse (klasör/metin adları değişir) süreyi beklemeden yenile.
  if (!force && lastLocale === locale && Date.now() - last < MIN_GAP_MS) return;

  const s = widgetStringsFor(locale);
  const songs = await clipsApi.songs();
  const catalog = {
    ui: { locale, root: s.autoRoot, soon: s.soon },
    songs: songs
      .filter((x) => !!x.audio_url)
      .map((x) => ({
        id: x.id,
        title: x.title,
        lang: x.lang,
        level: x.level,
        url: x.audio_url,
        dur: x.duration_sec ?? 0,
      })),
  };
  if (await setCatalog(JSON.stringify(catalog))) {
    await bulkStorage.setItem(LAST_KEY, String(Date.now()));
    await bulkStorage.setItem(LOCALE_KEY, locale);
  }
}
