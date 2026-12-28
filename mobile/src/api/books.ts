// src/api/books.ts — Dijital Kitap (Lexo & Lexa + Kutsal Yolculuk) mobil veri katmanı (4 Aralık 2026).
// Backend: api/routes/books.py. Web karşılığı: web/src/lib/bookApi.ts (web Supabase'ten doğrudan okur,
// mobilde Supabase istemcisi olmadığı için aynı veri bu uç noktalardan gelir).
// Okuma ilerlemesi ve anlatım tercihi cihazda (AsyncStorage) tutulur.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { api } from './client';

export interface Book { id: string; series: string; story_no: number | null; season: number; title: string; title_tr: string | null; level: string; cover_url: string | null }
export interface ChapterRow {
  id: string; episode: number; title: string; title_tr: string | null; level: string | null;
  audio_duration_ms: number | null; audio_duration_ms_tr?: number | null; audio_path_tr?: string | null;
}
export interface BookWord { word: string; type?: string; definition: string; forms?: string[] }
export interface Sentence { text: string; highlights: [number, number, string][] }
export interface QuizQ { question: string; correct: string; options: string[] }
export interface TimelineItem { kind: 'title' | 'sentence'; p?: number; s?: number; start: number; end: number }
export interface Chapter extends ChapterRow {
  words: BookWord[];
  paragraphs: Sentence[][];
  quiz: QuizQ[];
  timeline: TimelineItem[] | null;
  audio_path: string | null;
  paragraphs_tr: Sentence[][] | null;
  words_tr: BookWord[] | null;
  quiz_tr: QuizQ[] | null;
  timeline_tr: TimelineItem[] | null;
  audio_path_tr: string | null;
  audio_duration_ms_tr: number | null;
}

export const booksApi = {
  list: async () =>
    (await api.get<{ books: Book[]; chapters: { book_id: string; episode: number; title: string }[]; audio_base: string }>('/books')).data,
  chapters: async (bookId: string) =>
    (await api.get<{ book: Book; chapters: ChapterRow[] }>(`/books/${bookId}/chapters`)).data,
  chapter: async (bookId: string, episode: number) =>
    (await api.get<{ book: Book; chapter: Chapter; audio_base: string }>(`/books/${bookId}/chapters/${episode}`)).data,
  translation: async (bookId: string, episode: number, lang: Narration) =>
    (await api.get<{ translation: Translation | null }>(`/books/${bookId}/chapters/${episode}/translations/${lang}`)).data.translation,
};

export const NARRATIONS = ['en', 'tr', 'de', 'fr', 'es', 'it', 'pt', 'nl', 'ru', 'ar', 'ja', 'ko', 'zh'] as const;
export type Narration = (typeof NARRATIONS)[number];
export const NARRATION_NAMES: Record<Narration, string> = {
  en: 'English', tr: 'Türkçe', de: 'Deutsch', fr: 'Français', es: 'Español', it: 'Italiano', pt: 'Português',
  nl: 'Nederlands', ru: 'Русский', ar: 'العربية', ja: '日本語', ko: '한국어', zh: '中文',
};
export const isNarration = (v: unknown): v is Narration => (NARRATIONS as readonly unknown[]).includes(v);
export interface Translation {
  title: string; paragraphs: Sentence[][]; words: BookWord[]; quiz: QuizQ[];
  timeline: TimelineItem[] | null; audio_path: string | null; audio_duration_ms: number | null;
}

export interface SeriesMeta {
  slug: string;
  title: Record<'tr' | 'en', string>;
  tagline: Record<'tr' | 'en', string>;
  colors: [string, string];
  mascot: boolean;
}

// Yeni bir seri eklemek için buraya bir satır eklemek yeterli (kitaplar DB'de series=slug ile durur).
export const SERIES: SeriesMeta[] = [
  {
    slug: 'lexo-lexa',
    title: { tr: 'Lexo & Lexa', en: 'Lexo & Lexa' },
    tagline: { tr: 'Üç büyük macera, 90 bölüm. Oku, dinle, kelimeleri öğren.', en: 'Three big adventures, 90 chapters. Read, listen, learn the words.' },
    colors: ['#0EA5E9', '#7C3AED'],
    mascot: true,
  },
  {
    slug: 'kutsal-yolculuk',
    title: { tr: 'Kutsal Topraklar\'da: Zeytin Dallarının Yolu', en: 'The Holy Land: The Road of Olive Branches' },
    tagline: { tr: 'İstanbul · Konya · Şanlıurfa · Halep · Şam · Kudüs · Beytüllahim · El-Halil · Gazze · Tebük · Hayber · Medine · Cidde · Taif · Mekke', en: 'Istanbul · Konya · Şanlıurfa · Aleppo · Damascus · Jerusalem · Bethlehem · Hebron · Gaza · Tabuk · Khaybar · Medina · Jeddah · Taif · Mecca' },
    colors: ['#F59E0B', '#059669'],
    mascot: false,
  },
  {
    slug: 'endulus',
    title: { tr: 'Endülüs\'te: Kelimelerin Yolu', en: 'Andalusia: The Road of Words' },
    tagline: { tr: 'Tanca · Kurtuba · Sevilla · Toledo · Gırnata · Fes', en: 'Tangier · Córdoba · Seville · Toledo · Granada · Fez' },
    colors: ['#E11D48', '#0D9488'],
    mascot: false,
  },
  {
    slug: 'balkanlar',
    title: { tr: 'Balkanlar\'da: Köprülerin Yolu', en: 'The Balkans: The Road of Bridges' },
    tagline: { tr: 'Edirne · Filibe · Sofya · Üsküp · Ohri · Berat · Prizren · Saraybosna · Mostar', en: 'Edirne · Plovdiv · Sofia · Skopje · Ohrid · Berat · Prizren · Sarajevo · Mostar' },
    colors: ['#0284C7', '#10B981'],
    mascot: false,
  },
  {
    slug: 'ozbekistan',
    title: { tr: 'Özbekistan\'da: İpeğin ve Yıldızların Yolu', en: 'Uzbekistan: The Road of Silk and Stars' },
    tagline: { tr: 'Taşkent · Fergana · Semerkant · Buhara · Hive', en: 'Tashkent · Fergana · Samarkand · Bukhara · Khiva' },
    colors: ['#1E3A8A', '#F59E0B'],
    mascot: false,
  },
  {
    slug: 'bozkir',
    title: { tr: 'Bozkır Yolunda: Söz ve Rüzgârın Kitabı', en: 'On the Steppe Road: The Book of Words and Wind' },
    tagline: { tr: 'Oş · Naryn · Kaşgar · Hotan · Balasagun · Talas · Otrar · Türkistan · Bozkır', en: 'Osh · Naryn · Kashgar · Khotan · Balasagun · Talas · Otrar · Turkestan · The Steppe' },
    colors: ['#075985', '#D97706'],
    mascot: false,
  },
  {
    slug: 'hint',
    title: { tr: 'Hint Yolunda: Gül ve Kitap', en: 'On the Road to India: The Rose and the Book' },
    tagline: { tr: 'Pamir · Belh · Herat · Gazne · Kabil · Lahor · Delhi · Agra · Hayderabad · Gucerat', en: 'Pamir · Balkh · Herat · Ghazni · Kabul · Lahore · Delhi · Agra · Hyderabad · Gujarat' },
    colors: ['#9F1239', '#047857'],
    mascot: false,
  },
  {
    slug: 'deniz',
    title: { tr: 'Denizlerin Ötesinde: Muson Yolu', en: 'Beyond the Seas: The Monsoon Road' },
    tagline: { tr: 'Kalikut · Seylan · Maldivler · Açe · Malakka · Cava · Kanton · Zeytun · Hürmüz · Malindi', en: 'Calicut · Ceylon · Maldives · Aceh · Malacca · Java · Canton · Zaytun · Hormuz · Malindi' },
    colors: ['#0E7490', '#F59E0B'],
    mascot: false,
  },
  {
    slug: 'afrika',
    title: { tr: 'Afrika\'nın Altın Yolunda: Kervanlar ve Kitaplar', en: 'On Africa\'s Golden Road: Caravans and Books' },
    tagline: { tr: 'Malindi · Kilwa · Zanzibar · Harar · Sahra · Agadez · Gao · Cenne · Timbuktu · Mali', en: 'Malindi · Kilwa · Zanzibar · Harar · Sahara · Agadez · Gao · Djenné · Timbuktu · Mali' },
    colors: ['#B45309', '#FACC15'],
    mascot: false,
  },
  {
    slug: 'nil',
    title: { tr: 'Nil\'den Atlas\'a: İlmin Kapıları', en: 'From the Nile to the Atlas: The Gates of Knowledge' },
    tagline: { tr: 'Kahire · Ezher · İskenderiye · Kayravan · Tunus · Cezayir', en: 'Cairo · Al-Azhar · Alexandria · Kairouan · Tunis · Algiers' },
    colors: ['#0369A1', '#EA580C'],
    mascot: false,
  },
  {
    slug: 'bagdat',
    title: { tr: 'Bağdat\'tan Tebriz\'e: Bilgelik Evi', en: 'From Baghdad to Tabriz: The House of Wisdom' },
    tagline: { tr: 'Bağdat · Beytülhikme · Nizamiye · Basra · Samarra · Nişabur · İsfahan · Şiraz · Tebriz', en: 'Baghdad · House of Wisdom · Nizamiyya · Basra · Samarra · Nishapur · Isfahan · Shiraz · Tabriz' },
    colors: ['#1E40AF', '#0D9488'],
    mascot: false,
  },
  {
    slug: 'kafkasya',
    title: { tr: 'Kafkasya\'dan İdil\'e: Bozkırın Yolları', en: 'From the Caucasus to the Volga: Roads of the Steppe' },
    tagline: { tr: 'Gence · Şeki · Bakü · Derbent · Bulgar · Kazan · Başkurdistan · Bahçesaray · Kefe · Sinop', en: 'Ganja · Sheki · Baku · Derbent · Bulgar · Kazan · Bashkortostan · Bakhchysarai · Kefe · Sinop' },
    colors: ['#7C2D12', '#15803D'],
    mascot: false,
  },
  {
    slug: 'anadolu',
    title: { tr: 'Anadolu\'da: Yurdun Yolu', en: 'In Anatolia: The Road Home' },
    tagline: { tr: 'Sinop · Kastamonu · Amasya · Divriği · Kayseri · Ahlat · Söğüt · İznik · Bursa · Manisa · Edirne · İstanbul', en: 'Sinop · Kastamonu · Amasya · Divriği · Kayseri · Ahlat · Söğüt · İznik · Bursa · Manisa · Edirne · Istanbul' },
    colors: ['#4D7C0F', '#B45309'],
    mascot: false,
  },
];

export const BOOK_STRINGS = {
  tr: {
    title: 'Dijital Kitap', subtitle: 'Hikâyeleri oku, dinle, kelimeleri öğren.', story: 'Hikâye', season: 'Sezon', chapter: 'Bölüm',
    chapters: 'bölüm', read: 'okundu', loading: 'Yükleniyor…', error: 'Yüklenemedi, tekrar dene.', soon: 'Yakında', seasonsTitle: 'Sezonlar',
    wordsTitle: 'Bu bölümün kelimeleri', tapHint: 'Renkli kelimelere dokun, anlamını gör.', quiz: 'Mini quiz', check: 'Kontrol et',
    score: 'Sonuç', again: 'Tekrar dene', next: 'Sonraki bölüm', toList: 'Bölüm listesi', play: 'Dinle', pause: 'Duraklat', min: 'dk',
    prevPage: 'Önceki', nextPage: 'Sonraki', pageWord: 'Sayfa',
    learnWords: 'Bu bölümde öğreneceğin kelimeler', startRead: 'Okumaya başla', startListen: 'Dinleyerek başla', readTime: 'dk okuma', listenTime: 'ses',
    perfect: 'Harika! Hepsi doğru.', keep: 'Güzel gidiyorsun!', fontSize: 'Yazı boyutu', noChapters: 'Bu sezonda henüz bölüm yok.',
    narration: 'Anlatım', narrEn: 'İngilizce', narrTr: 'Türkçe',
  },
  en: {
    title: 'Digital Book', subtitle: 'Read the stories, listen, learn the words.', story: 'Story', season: 'Season', chapter: 'Chapter',
    chapters: 'chapters', read: 'read', loading: 'Loading…', error: 'Could not load. Try again.', soon: 'Coming soon', seasonsTitle: 'Seasons',
    wordsTitle: 'Words in this chapter', tapHint: 'Tap the colored words to see their meaning.', quiz: 'Mini quiz', check: 'Check',
    score: 'Score', again: 'Try again', next: 'Next chapter', toList: 'Chapter list', play: 'Listen', pause: 'Pause', min: 'min',
    prevPage: 'Previous', nextPage: 'Next', pageWord: 'Page',
    learnWords: 'Words you will learn in this chapter', startRead: 'Start reading', startListen: 'Start listening', readTime: 'min read', listenTime: 'audio',
    perfect: 'Perfect! All correct.', keep: 'Nice work!', fontSize: 'Text size', noChapters: 'No chapters in this season yet.',
    narration: 'Narration', narrEn: 'English', narrTr: 'Turkish',
  },
} as const;
export type BookStrings = Record<keyof typeof BOOK_STRINGS.tr, string>;
export const bookT = (locale: string): BookStrings => (locale === 'tr' ? BOOK_STRINGS.tr : BOOK_STRINGS.en);
export const lang2 = (locale: string): 'tr' | 'en' => (locale === 'tr' ? 'tr' : 'en');

/** CEFR seviyesine göre rozet rengi. */
export function levelColors(level: string | null | undefined): { bg: string; fg: string } {
  const c = (level ?? 'B1').trim().charAt(0).toUpperCase();
  if (c === 'A') return { bg: '#D1FAE5', fg: '#047857' };
  if (c === 'B') return { bg: '#E0F2FE', fg: '#0369A1' };
  return { bg: '#EDE9FE', fg: '#6D28D9' };
}

// ── Cihazdaki tercihler / ilerleme ──────────────────────────────────────────
const NARR_KEY = 'lx_book_narr';
const READ_KEY = 'lx_book_read';

export async function getNarrationPref(): Promise<Narration> {
  try { const v = await AsyncStorage.getItem(NARR_KEY); return isNarration(v) ? v : 'en'; } catch { return 'en'; }
}
export async function setNarrationPref(n: Narration): Promise<void> {
  try { await AsyncStorage.setItem(NARR_KEY, n); } catch { /* tercih tutulamaz; okuma etkilenmez */ }
}

export const readKey = (series: string, season: number, episode: number) => `${series}:${season}:${episode}`;

export async function getReadSet(): Promise<Set<string>> {
  try {
    return new Set(JSON.parse((await AsyncStorage.getItem(READ_KEY)) || '[]') as string[]);
  } catch {
    return new Set();
  }
}

export async function markRead(key: string): Promise<void> {
  try {
    const s = await getReadSet();
    if (s.has(key)) return;
    s.add(key);
    await AsyncStorage.setItem(READ_KEY, JSON.stringify([...s]));
  } catch {
    // depolama kapalıysa ilerleme tutulmaz; okuma etkilenmez.
  }
}
