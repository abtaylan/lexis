// src/api/wordCards.ts — Basılı kelime kartları (web: lib/api.ts wordCardsApi karşılığı).
// PDF indirme: axios arraybuffer -> base64 -> expo-file-system (legacy API) -> expo-sharing.
// expo-file-system / expo-sharing native modüllerdir; require ile güvenli yüklenir.
import { api } from '@/api/client';

export type WordCardSource = 'system' | 'own' | 'exam';
export type WordCardExam = 'all' | 'yds' | 'yokdil' | 'ielts' | 'toefl';
export type WordCardLevel = 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'all';
export type WordCardOwnStatus = 'all' | 'learning' | 'learned';
export type WordCardTemplate = 'classic' | 'vivid' | 'minimal';

export interface WordCardOptions {
  learning_lang: string;
  native_lang: string;
  learning_lang_name: string;
  native_lang_name: string;
  system_counts: Record<string, number>;
  own_counts: Record<string, number>;
  exam_counts?: Record<string, number>;
  templates: WordCardTemplate[];
  max_cards: number;
  card_labels: { own: string; meaning: string; example: string; note: string };
}

export interface WordCardSample {
  word: string;
  meaning: string;
  example: string;
  word_type: string;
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

const B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';

function toBase64(buf: ArrayBuffer): string {
  const bytes = new Uint8Array(buf);
  let out = '';
  for (let i = 0; i < bytes.length; i += 3) {
    const a = bytes[i];
    const b = i + 1 < bytes.length ? bytes[i + 1] : 0;
    const c = i + 2 < bytes.length ? bytes[i + 2] : 0;
    out += B64[a >> 2] + B64[((a & 3) << 4) | (b >> 4)];
    out += i + 1 < bytes.length ? B64[((b & 15) << 2) | (c >> 6)] : '=';
    out += i + 2 < bytes.length ? B64[c & 63] : '=';
  }
  return out;
}

export const wordCardsApi = {
  getOptions: async (): Promise<WordCardOptions> => {
    const res = await api.get<WordCardOptions>('/word-cards/options');
    return res.data;
  },
  getSample: async (
    source: WordCardSource,
    level: WordCardLevel,
    status: WordCardOwnStatus,
    exam: WordCardExam = 'all',
  ): Promise<{ cards: WordCardSample[] }> => {
    const res = await api.get<{ cards: WordCardSample[] }>('/word-cards/sample', {
      params: { source, level, status, exam },
    });
    return res.data;
  },
  /** PDF'i indirir, cihaza yazar ve paylaşım sayfasını açar (Yazdır / Dosyalara kaydet / Gönder). */
  downloadPdf: async (body: WordCardPdfRequest): Promise<void> => {
    const res = await api.post('/word-cards/pdf', body, { responseType: 'arraybuffer' });
    const end = body.start + body.count - 1;
    const kind = body.source === 'own' ? 'listem' : body.source === 'exam' ? `sinav-${body.exam ?? 'all'}` : body.level;
    const name = `lexis-kelime-kartlari-${kind}-${body.start}-${end}-${body.template}.pdf`;

    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const FS = require('expo-file-system/legacy');
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const Sharing = require('expo-sharing');
    const uri: string = `${FS.cacheDirectory}${name}`;
    await FS.writeAsStringAsync(uri, toBase64(res.data as ArrayBuffer), { encoding: FS.EncodingType.Base64 });
    if (await Sharing.isAvailableAsync()) {
      await Sharing.shareAsync(uri, { mimeType: 'application/pdf', UTI: 'com.adobe.pdf', dialogTitle: name });
    }
  },
};
