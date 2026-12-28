// web/src/lib/bookApi.ts — Dijital Kitap (Lexo & Lexa ve gelecek seriler) veri katmanı.
// Kaynak: Supabase cartoon_books / cartoon_book_chapters (RLS: yalnız yayınlanmışlar okunur),
// ses: herkese açık "book-audio" bucket'ı. Okuma ilerlemesi cihazda (localStorage) tutulur.
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import type { Locale } from '@/lib/i18n';

export const AUDIO_BASE = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/book-audio/`;

export interface Book { id: string; series: string; story_no: number | null; season: number; title: string; level: string }
export interface ChapterRow { id: string; episode: number; title: string; title_tr: string | null; level: string | null; audio_duration_ms: number | null }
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
  // Çift dilli seriler (Kutsal Yolculuk): Türkçe katman. Hikâye 1'de hepsi null.
  paragraphs_tr: Sentence[][] | null;
  words_tr: BookWord[] | null;
  quiz_tr: QuizQ[] | null;
  timeline_tr: TimelineItem[] | null;
  audio_path_tr: string | null;
  audio_duration_ms_tr: number | null;
}

/** Anlatım dili (EN/TR) ve altyazı tercihi — cihazda hatırlanır. */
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
const NARR_KEY = 'lx_book_narr';
const SUBS_KEY = 'lx_book_subs';
export function getNarrationPref(): Narration {
  if (typeof window === 'undefined') return 'en';
  try { const v = localStorage.getItem(NARR_KEY); return isNarration(v) ? v : 'en'; } catch { return 'en'; }
}
export function setNarrationPref(n: Narration) {
  try { localStorage.setItem(NARR_KEY, n); } catch { /* tercih tutulamaz; okuma etkilenmez */ }
}
export function getSubsPref(): boolean {
  if (typeof window === 'undefined') return false;
  try { return localStorage.getItem(SUBS_KEY) === '1'; } catch { return false; }
}
export function setSubsPref(on: boolean) {
  try { localStorage.setItem(SUBS_KEY, on ? '1' : '0'); } catch { /* tercih tutulamaz */ }
}

export interface SeriesMeta {
  slug: string;
  title: Record<'tr' | 'en', string>;
  tagline: Record<'tr' | 'en', string>;
  gradient: string; // tailwind gradient sınıfları
  mascot: boolean;
  cover?: string;
}

// Yeni bir seri eklemek için buraya bir satır eklemek yeterli (kitaplar DB'de series=slug ile durur).
export const SERIES: SeriesMeta[] = [
  {
    slug: 'lexo-lexa',
    title: { tr: 'Lexo & Lexa', en: 'Lexo & Lexa' },
    tagline: { tr: 'Üç büyük macera, 90 bölüm. Oku, dinle, kelimeleri öğren.', en: 'Three big adventures, 90 chapters. Read, listen, learn the words.' },
    gradient: 'from-sky-500 via-blue-500 to-violet-500',
    mascot: true,
  },
  {
    slug: 'kutsal-yolculuk',
    title: { tr: 'Kutsal Topraklar\'da: Zeytin Dallarının Yolu', en: 'The Holy Land: The Road of Olive Branches' },
    tagline: { tr: 'İstanbul · Konya · Şanlıurfa · Halep · Şam · Kudüs · Beytüllahim · El-Halil · Gazze · Tebük · Hayber · Medine · Cidde · Taif · Mekke', en: 'Istanbul · Konya · Şanlıurfa · Aleppo · Damascus · Jerusalem · Bethlehem · Hebron · Gaza · Tabuk · Khaybar · Medina · Jeddah · Taif · Mecca' },
    gradient: 'from-amber-500 via-orange-500 to-emerald-600',
    mascot: false,
    cover: '/book-covers/kutsal-yolculuk.svg',
  },
  {
    slug: 'endulus',
    title: { tr: 'Endülüs\'te: Kelimelerin Yolu', en: 'Andalusia: The Road of Words' },
    tagline: { tr: 'Tanca · Kurtuba · Sevilla · Toledo · Gırnata · Fes', en: 'Tangier · Córdoba · Seville · Toledo · Granada · Fez' },
    gradient: 'from-rose-600 via-orange-500 to-teal-600',
    mascot: false,
    cover: '/book-covers/endulus.svg',
  },
  {
    slug: 'balkanlar',
    title: { tr: 'Balkanlar\'da: Köprülerin Yolu', en: 'The Balkans: The Road of Bridges' },
    tagline: { tr: 'Edirne · Filibe · Sofya · Üsküp · Ohri · Berat · Prizren · Saraybosna · Mostar', en: 'Edirne · Plovdiv · Sofia · Skopje · Ohrid · Berat · Prizren · Sarajevo · Mostar' },
    gradient: 'from-sky-600 via-emerald-500 to-amber-500',
    mascot: false,
    cover: '/book-covers/balkanlar.svg',
  },
  {
    slug: 'ozbekistan',
    title: { tr: 'Özbekistan\'da: İpeğin ve Yıldızların Yolu', en: 'Uzbekistan: The Road of Silk and Stars' },
    tagline: { tr: 'Taşkent · Fergana · Semerkant · Buhara · Hive', en: 'Tashkent · Fergana · Samarkand · Bukhara · Khiva' },
    gradient: 'from-blue-900 via-indigo-700 to-amber-500',
    mascot: false,
    cover: '/book-covers/ozbekistan.svg',
  },
  {
    slug: 'bozkir',
    title: { tr: 'Bozkır Yolunda: Söz ve Rüzgârın Kitabı', en: 'On the Steppe Road: The Book of Words and Wind' },
    tagline: { tr: 'Oş · Naryn · Kaşgar · Hotan · Balasagun · Talas · Otrar · Türkistan · Bozkır', en: 'Osh · Naryn · Kashgar · Khotan · Balasagun · Talas · Otrar · Turkestan · The Steppe' },
    gradient: 'from-sky-800 via-amber-500 to-emerald-700',
    mascot: false,
    cover: '/book-covers/bozkir.svg',
  },
  {
    slug: 'hint',
    title: { tr: 'Hint Yolunda: Gül ve Kitap', en: 'On the Road to India: The Rose and the Book' },
    tagline: { tr: 'Pamir · Belh · Herat · Gazne · Kabil · Lahor · Delhi · Agra · Hayderabad · Gucerat', en: 'Pamir · Balkh · Herat · Ghazni · Kabul · Lahore · Delhi · Agra · Hyderabad · Gujarat' },
    gradient: 'from-rose-800 via-pink-600 to-emerald-700',
    mascot: false,
    cover: '/book-covers/hint.svg',
  },
  {
    slug: 'deniz',
    title: { tr: 'Denizlerin Ötesinde: Muson Yolu', en: 'Beyond the Seas: The Monsoon Road' },
    tagline: { tr: 'Kalikut · Seylan · Maldivler · Açe · Malakka · Cava · Kanton · Zeytun · Hürmüz · Malindi', en: 'Calicut · Ceylon · Maldives · Aceh · Malacca · Java · Canton · Zaytun · Hormuz · Malindi' },
    gradient: 'from-cyan-800 via-sky-600 to-amber-500',
    mascot: false,
    cover: '/book-covers/deniz.svg',
  },
  {
    slug: 'afrika',
    title: { tr: 'Afrika\'nın Altın Yolunda: Kervanlar ve Kitaplar', en: 'On Africa\'s Golden Road: Caravans and Books' },
    tagline: { tr: 'Malindi · Kilwa · Zanzibar · Harar · Sahra · Agadez · Gao · Cenne · Timbuktu · Mali', en: 'Malindi · Kilwa · Zanzibar · Harar · Sahara · Agadez · Gao · Djenné · Timbuktu · Mali' },
    gradient: 'from-amber-700 via-yellow-600 to-orange-700',
    mascot: false,
    cover: '/book-covers/afrika.svg',
  },
  {
    slug: 'nil',
    title: { tr: 'Nil\'den Atlas\'a: İlmin Kapıları', en: 'From the Nile to the Atlas: The Gates of Knowledge' },
    tagline: { tr: 'Kahire · Ezher · İskenderiye · Kayravan · Tunus · Cezayir', en: 'Cairo · Al-Azhar · Alexandria · Kairouan · Tunis · Algiers' },
    gradient: 'from-sky-800 via-cyan-700 to-orange-600',
    mascot: false,
    cover: '/book-covers/nil.svg',
  },
  {
    slug: 'bagdat',
    title: { tr: 'Bağdat\'tan Tebriz\'e: Bilgelik Evi', en: 'From Baghdad to Tabriz: The House of Wisdom' },
    tagline: { tr: 'Bağdat · Beytülhikme · Nizamiye · Basra · Samarra · Nişabur · İsfahan · Şiraz · Tebriz', en: 'Baghdad · House of Wisdom · Nizamiyya · Basra · Samarra · Nishapur · Isfahan · Shiraz · Tabriz' },
    gradient: 'from-indigo-900 via-blue-800 to-teal-600',
    mascot: false,
    cover: '/book-covers/bagdat.svg',
  },
  {
    slug: 'kafkasya',
    title: { tr: 'Kafkasya\'dan İdil\'e: Bozkırın Yolları', en: 'From the Caucasus to the Volga: Roads of the Steppe' },
    tagline: { tr: 'Gence · Şeki · Bakü · Derbent · Bulgar · Kazan · Başkurdistan · Bahçesaray · Kefe · Sinop', en: 'Ganja · Sheki · Baku · Derbent · Bulgar · Kazan · Bashkortostan · Bakhchysarai · Kefe · Sinop' },
    gradient: 'from-amber-900 via-red-800 to-emerald-700',
    mascot: false,
    cover: '/book-covers/kafkasya.svg',
  },
  {
    slug: 'anadolu',
    title: { tr: 'Anadolu\'da: Yurdun Yolu', en: 'In Anatolia: The Road Home' },
    tagline: { tr: 'Sinop · Kastamonu · Amasya · Divriği · Kayseri · Ahlat · Söğüt · İznik · Bursa · Manisa · Edirne · İstanbul', en: 'Sinop · Kastamonu · Amasya · Divriği · Kayseri · Ahlat · Söğüt · İznik · Bursa · Manisa · Edirne · Istanbul' },
    gradient: 'from-lime-800 via-amber-700 to-sky-700',
    mascot: false,
    cover: '/book-covers/anadolu.svg',
  },
];

export const T = {
  tr: {
    title: 'Dijital Kitap', subtitle: 'Hikâyeleri oku, dinle, kelimeleri öğren.', story: 'Hikâye', season: 'Sezon', chapter: 'Bölüm',
    chapters: 'bölüm', read: 'okundu', loading: 'Yükleniyor…', error: 'Yüklenemedi, tekrar dene.', soon: 'Yakında', open: 'Aç', seasonsTitle: 'Sezonlar',
    wordsTitle: 'Bu bölümün kelimeleri', tapHint: 'Renkli kelimelere dokun, anlamını gör.', quiz: 'Mini quiz', check: 'Kontrol et',
    score: 'Sonuç', again: 'Tekrar dene', next: 'Sonraki bölüm', toList: 'Bölüm listesi', play: 'Dinle', pause: 'Duraklat', min: 'dk', listen: 'Sesli oku',
    prevPage: 'Önceki sayfa', nextPage: 'Sonraki sayfa', pageWord: 'Sayfa',
    learnWords: 'Bu bölümde öğreneceğin kelimeler', startRead: 'Okumaya başla', startListen: 'Dinleyerek başla', readTime: 'dk okuma', listenTime: 'ses',
    perfect: 'Harika! Hepsi doğru.', keep: 'Güzel gidiyorsun!', fontSize: 'Yazı boyutu', noChapters: 'Bu sezonda henüz bölüm yok.',
    narration: 'Anlatım', narrEn: 'İngilizce', narrTr: 'Türkçe', subtitles: 'Altyazı',
  },
  en: {
    title: 'Digital Book', subtitle: 'Read the stories, listen, learn the words.', story: 'Story', season: 'Season', chapter: 'Chapter',
    chapters: 'chapters', read: 'read', loading: 'Loading…', error: 'Could not load. Try again.', soon: 'Coming soon', open: 'Open', seasonsTitle: 'Seasons',
    wordsTitle: 'Words in this chapter', tapHint: 'Tap the colored words to see their meaning.', quiz: 'Mini quiz', check: 'Check',
    score: 'Score', again: 'Try again', next: 'Next chapter', toList: 'Chapter list', play: 'Listen', pause: 'Pause', min: 'min', listen: 'Listen',
    prevPage: 'Previous page', nextPage: 'Next page', pageWord: 'Page',
    learnWords: 'Words you will learn in this chapter', startRead: 'Start reading', startListen: 'Start listening', readTime: 'min read', listenTime: 'audio',
    perfect: 'Perfect! All correct.', keep: 'Nice work!', fontSize: 'Text size', noChapters: 'No chapters in this season yet.',
    narration: 'Narration', narrEn: 'English', narrTr: 'Turkish', subtitles: 'Subtitles',
  },
} as const;
export type Strings = Record<keyof typeof T.tr, string>;
export const bookT = (locale: Locale): Strings => (locale === 'tr' ? T.tr : T.en);
export const lang2 = (locale: Locale): 'tr' | 'en' => (locale === 'tr' ? 'tr' : 'en');

/** CEFR seviyesine göre rozet renkleri. */
export function levelClass(level: string | null | undefined): string {
  const c = (level ?? 'B1').trim().charAt(0).toUpperCase();
  if (c === 'A') return 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300';
  if (c === 'B') return 'bg-sky-100 text-sky-700 dark:bg-sky-900/30 dark:text-sky-300';
  return 'bg-violet-100 text-violet-700 dark:bg-violet-900/30 dark:text-violet-300';
}

export async function fetchBooks(): Promise<Book[]> {
  const { data, error } = await supabase.from('cartoon_books').select('id,series,story_no,season,title,level').order('season');
  if (error) throw error;
  return (data ?? []) as Book[];
}

export async function fetchBook(series: string, season: number): Promise<Book | null> {
  const { data, error } = await supabase.from('cartoon_books').select('id,series,story_no,season,title,level').eq('series', series).eq('season', season).maybeSingle();
  if (error) throw error;
  return (data as Book | null) ?? null;
}

/** Tüm kitaplardaki bölüm numaraları (sezon başına bölüm sayısı + ilerleme için). Hafif sorgu. */
export async function fetchChapterIndex(): Promise<{ book_id: string; episode: number; title: string }[]> {
  // Supabase tek istekte en fazla 1000 satır döndürür; bölüm sayısı bunu aştığı için sayfa sayfa okunur.
  const out: { book_id: string; episode: number; title: string }[] = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await supabase.from('cartoon_book_chapters').select('book_id,episode,title')
      .order('episode').order('id').range(from, from + 999);
    if (error) throw error;
    out.push(...((data ?? []) as typeof out));
    if ((data ?? []).length < 1000) return out;
  }
}

export async function fetchChapters(bookId: string): Promise<ChapterRow[]> {
  const { data, error } = await supabase.from('cartoon_book_chapters').select('id,episode,title,title_tr,level,audio_duration_ms').eq('book_id', bookId).order('episode');
  if (error) throw error;
  return (data ?? []) as ChapterRow[];
}

export async function fetchChapter(bookId: string, episode: number): Promise<Chapter> {
  const { data, error } = await supabase.from('cartoon_book_chapters')
    .select('id,episode,title,title_tr,level,audio_duration_ms,audio_path,words,paragraphs,quiz,timeline,paragraphs_tr,words_tr,quiz_tr,timeline_tr,audio_path_tr,audio_duration_ms_tr')
    .eq('book_id', bookId).eq('episode', episode).single();
  if (error) throw error;
  return data as Chapter;
}

/** EN ve TR dışındaki diller; çeviri henüz yoksa null. */
export async function fetchTranslation(chapterId: string, lang: Narration): Promise<Translation | null> {
  const { data, error } = await supabase.from('cartoon_book_chapter_translations')
    .select('title,paragraphs,words,quiz,timeline,audio_path,audio_duration_ms')
    .eq('chapter_id', chapterId).eq('lang', lang).maybeSingle();
  if (error) throw error;
  return (data as Translation | null) ?? null;
}

// ── Okuma ilerlemesi (cihazda) ──────────────────────────────────────────────
const READ_KEY = 'lx_book_read';
export const readKey = (series: string, season: number, episode: number) => `${series}:${season}:${episode}`;

export function getReadSet(): Set<string> {
  if (typeof window === 'undefined') return new Set();
  try {
    return new Set(JSON.parse(localStorage.getItem(READ_KEY) || '[]') as string[]);
  } catch {
    return new Set();
  }
}

export function markRead(key: string) {
  if (typeof window === 'undefined') return;
  try {
    const s = getReadSet();
    if (s.has(key)) return;
    s.add(key);
    localStorage.setItem(READ_KEY, JSON.stringify([...s]));
  } catch {
    // localStorage kapalıysa ilerleme tutulmaz; okuma etkilenmez.
  }
}

const EMPTY_SET: Set<string> = new Set();
/** Cihazdaki okuma ilerlemesi (sayfa her açıldığında yeniden okunur). */
export function useReadSet(): Set<string> {
  const q = useQuery({ queryKey: ['book-read'], queryFn: async () => getReadSet(), gcTime: 0, staleTime: 0 });
  return q.data ?? EMPTY_SET;
}
