// News in Lexis — veri tipleri, API, arayüz metinleri (28 Aralık 2026).
import type { Locale } from '@/lib/i18n';

const API = `${process.env.NEXT_PUBLIC_API_URL || 'https://lexis-production-6a53.up.railway.app'}/api/v1/news`;

export type NewsLevel = '1' | '2' | '3';
export const NEWS_LEVELS: NewsLevel[] = ['1', '2', '3'];
export type NewsCategory = 'science' | 'space' | 'nature' | 'animals' | 'technology' | 'health' | 'sports' | 'culture' | 'history' | 'society' | 'world';

export interface NewsSummary {
  slug: string; publish_date: string; category: NewsCategory;
  available: boolean; title: string | null; excerpt: string | null;
}
export interface NewsBody { text: string[]; words: { w: string; d: string }[]; q?: string }
export interface NewsArticle {
  slug: string; publish_date: string; category: NewsCategory; sources: string | null;
  lang: Locale; available: boolean; available_langs: string[];
  title: string | null; levels: Partial<Record<NewsLevel, NewsBody>>;
}

export function asLang(v: unknown): Locale {
  return NEWS_LANGS.some((l) => l.code === v) ? (v as Locale) : 'en';
}
export function asLevel(v: unknown): NewsLevel {
  return v === '2' || v === '3' ? v : '1';
}

export function asCategory(v: unknown): NewsCategory | null {
  return CAT_ORDER.includes(v as NewsCategory) ? (v as NewsCategory) : null;
}

export async function fetchNewsList(
  lang: Locale, level: NewsLevel, page: number, cat: NewsCategory | null, month: string | null = null, search = '',
) {
  try {
    const p = new URLSearchParams({ lang, level, page: String(page) });
    if (cat) p.set('category', cat);
    if (month) p.set('month', month);
    if (search) p.set('q', search);
    const r = await fetch(`${API}/public?${p}`, { next: { revalidate: 300 } });
    if (!r.ok) return null;
    return (await r.json()) as { items: NewsSummary[]; page: number; has_more: boolean };
  } catch {
    return null;
  }
}

export interface NewsFacets { months: { month: string; count: number }[]; categories: Partial<Record<NewsCategory, number>> }

export async function fetchNewsFacets() {
  try {
    const r = await fetch(`${API}/public/facets`, { next: { revalidate: 300 } });
    if (!r.ok) return null;
    return (await r.json()) as NewsFacets;
  } catch {
    return null;
  }
}

export function asMonth(v: unknown): string | null {
  return typeof v === 'string' && /^20\d{2}-(0[1-9]|1[0-2])$/.test(v) ? v : null;
}

export function formatMonth(month: string, locale: Locale) {
  return new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric', timeZone: 'UTC' })
    .format(new Date(`${month}-01T00:00:00Z`));
}

export async function fetchNewsArticle(slug: string, lang: Locale) {
  try {
    const r = await fetch(`${API}/public/${encodeURIComponent(slug)}?lang=${lang}`, { next: { revalidate: 300 } });
    if (!r.ok) return null;
    return (await r.json()) as NewsArticle;
  } catch {
    return null;
  }
}

/** Haber metni dilleri (13). */
export const NEWS_LANGS: { code: Locale; label: string; flag: string; speech: string }[] = [
  { code: 'en', label: 'English', flag: '🇬🇧', speech: 'en-US' },
  { code: 'tr', label: 'Türkçe', flag: '🇹🇷', speech: 'tr-TR' },
  { code: 'de', label: 'Deutsch', flag: '🇩🇪', speech: 'de-DE' },
  { code: 'fr', label: 'Français', flag: '🇫🇷', speech: 'fr-FR' },
  { code: 'es', label: 'Español', flag: '🇪🇸', speech: 'es-ES' },
  { code: 'it', label: 'Italiano', flag: '🇮🇹', speech: 'it-IT' },
  { code: 'pt', label: 'Português', flag: '🇵🇹', speech: 'pt-PT' },
  { code: 'nl', label: 'Nederlands', flag: '🇳🇱', speech: 'nl-NL' },
  { code: 'ru', label: 'Русский', flag: '🇷🇺', speech: 'ru-RU' },
  { code: 'ar', label: 'العربية', flag: '🇸🇦', speech: 'ar-SA' },
  { code: 'zh', label: '中文', flag: '🇨🇳', speech: 'zh-CN' },
  { code: 'ja', label: '日本語', flag: '🇯🇵', speech: 'ja-JP' },
  { code: 'ko', label: '한국어', flag: '🇰🇷', speech: 'ko-KR' },
];

/** Google Translate bağlantısı: haber metni hazır yazılmış olarak yeni sekmede açılır. */
export function translateUrl(lang: Locale, uiLang: Locale, text: string) {
  const target = uiLang !== lang ? uiLang : lang === 'tr' ? 'en' : 'tr';
  const g = (c: Locale) => (c === 'zh' ? 'zh-CN' : c);
  return `https://translate.google.com/?sl=${g(lang)}&tl=${g(target)}&op=translate&text=${encodeURIComponent(text)}`;
}

export function formatDate(iso: string, locale: Locale) {
  return new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })
    .format(new Date(`${iso}T00:00:00Z`));
}

type S = {
  tagline: string; newsLang: string; level: string; levelHint: [string, string, string];
  read: string; listen: string; stop: string; translate: string; words: string; question: string;
  sources: string; soon: string; empty: string; error: string; back: string; newer: string; older: string;
  cats: string[]; // CAT_ORDER ile aynı sırada
  all: string;
};

export const CAT_ORDER: NewsCategory[] = ['science', 'space', 'nature', 'animals', 'technology', 'health', 'sports', 'culture', 'history', 'society', 'world'];

export const NEWS_STRINGS: Record<Locale, S> = {
  tr: { tagline: 'Seviyene göre kısa haberler. Oku, dinle, yeni kelimeler öğren.', newsLang: 'Haber dili', level: 'Seviye', levelHint: ['Başlangıç', 'Orta', 'İleri'], read: 'Oku', listen: 'Dinle', stop: 'Durdur', translate: 'Google Translate ile çevir', words: 'Zor kelimeler', question: 'Düşün ve yanıtla', sources: 'Kaynak', soon: 'Bu dilde yakında gelecek.', empty: 'Haberler yakında gelecek.', error: 'Haberler şu anda yüklenemedi. Birazdan tekrar dene.', back: 'Geri', newer: 'Daha yeni', older: 'Daha eski', cats: ['Bilim', 'Uzay', 'Doğa', 'Hayvanlar', 'Teknoloji', 'Sağlık', 'Spor', 'Kültür', 'Tarih', 'Toplum', 'Dünya'], all: 'Tümü' },
  en: { tagline: 'Short news at your level. Read, listen and learn new words.', newsLang: 'News language', level: 'Level', levelHint: ['Beginner', 'Intermediate', 'Advanced'], read: 'Read', listen: 'Listen', stop: 'Stop', translate: 'Translate with Google', words: 'Difficult words', question: 'Think and answer', sources: 'Source', soon: 'Coming soon in this language.', empty: 'News is coming soon.', error: 'The news could not be loaded. Please try again shortly.', back: 'Back', newer: 'Newer', older: 'Older', cats: ['Science', 'Space', 'Nature', 'Animals', 'Technology', 'Health', 'Sports', 'Culture', 'History', 'Society', 'World'], all: 'All' },
  de: { tagline: 'Kurze Nachrichten auf deinem Niveau. Lesen, hören, neue Wörter lernen.', newsLang: 'Sprache der Nachrichten', level: 'Niveau', levelHint: ['Anfänger', 'Mittelstufe', 'Fortgeschritten'], read: 'Lesen', listen: 'Anhören', stop: 'Stopp', translate: 'Mit Google übersetzen', words: 'Schwierige Wörter', question: 'Denk nach und antworte', sources: 'Quelle', soon: 'In dieser Sprache demnächst verfügbar.', empty: 'Nachrichten folgen in Kürze.', error: 'Die Nachrichten konnten nicht geladen werden.', back: 'Zurück', newer: 'Neuer', older: 'Älter', cats: ['Wissenschaft', 'Weltraum', 'Natur', 'Tiere', 'Technik', 'Gesundheit', 'Sport', 'Kultur', 'Geschichte', 'Gesellschaft', 'Welt'], all: 'Alle' },
  fr: { tagline: 'Des actualités courtes à votre niveau. Lisez, écoutez, apprenez.', newsLang: 'Langue des actualités', level: 'Niveau', levelHint: ['Débutant', 'Intermédiaire', 'Avancé'], read: 'Lire', listen: 'Écouter', stop: 'Arrêter', translate: 'Traduire avec Google', words: 'Mots difficiles', question: 'Réfléchissez et répondez', sources: 'Source', soon: 'Bientôt disponible dans cette langue.', empty: 'Les actualités arrivent bientôt.', error: 'Impossible de charger les actualités.', back: 'Retour', newer: 'Plus récentes', older: 'Plus anciennes', cats: ['Science', 'Espace', 'Nature', 'Animaux', 'Technologie', 'Santé', 'Sport', 'Culture', 'Histoire', 'Société', 'Monde'], all: 'Tout' },
  es: { tagline: 'Noticias breves a tu nivel. Lee, escucha y aprende palabras.', newsLang: 'Idioma de las noticias', level: 'Nivel', levelHint: ['Principiante', 'Intermedio', 'Avanzado'], read: 'Leer', listen: 'Escuchar', stop: 'Detener', translate: 'Traducir con Google', words: 'Palabras difíciles', question: 'Piensa y responde', sources: 'Fuente', soon: 'Próximamente en este idioma.', empty: 'Las noticias llegarán pronto.', error: 'No se pudieron cargar las noticias.', back: 'Atrás', newer: 'Más recientes', older: 'Anteriores', cats: ['Ciencia', 'Espacio', 'Naturaleza', 'Animales', 'Tecnología', 'Salud', 'Deportes', 'Cultura', 'Historia', 'Sociedad', 'Mundo'], all: 'Todo' },
  it: { tagline: 'Notizie brevi al tuo livello. Leggi, ascolta, impara nuove parole.', newsLang: 'Lingua delle notizie', level: 'Livello', levelHint: ['Principiante', 'Intermedio', 'Avanzato'], read: 'Leggi', listen: 'Ascolta', stop: 'Ferma', translate: 'Traduci con Google', words: 'Parole difficili', question: 'Pensa e rispondi', sources: 'Fonte', soon: 'Presto in questa lingua.', empty: 'Le notizie arriveranno presto.', error: 'Impossibile caricare le notizie.', back: 'Indietro', newer: 'Più recenti', older: 'Precedenti', cats: ['Scienza', 'Spazio', 'Natura', 'Animali', 'Tecnologia', 'Salute', 'Sport', 'Cultura', 'Storia', 'Società', 'Mondo'], all: 'Tutto' },
  pt: { tagline: 'Notícias curtas no seu nível. Leia, ouça e aprenda palavras.', newsLang: 'Idioma das notícias', level: 'Nível', levelHint: ['Iniciante', 'Intermédio', 'Avançado'], read: 'Ler', listen: 'Ouvir', stop: 'Parar', translate: 'Traduzir com o Google', words: 'Palavras difíceis', question: 'Pense e responda', sources: 'Fonte', soon: 'Em breve neste idioma.', empty: 'As notícias chegam em breve.', error: 'Não foi possível carregar as notícias.', back: 'Voltar', newer: 'Mais recentes', older: 'Mais antigas', cats: ['Ciência', 'Espaço', 'Natureza', 'Animais', 'Tecnologia', 'Saúde', 'Desporto', 'Cultura', 'História', 'Sociedade', 'Mundo'], all: 'Tudo' },
  nl: { tagline: 'Kort nieuws op jouw niveau. Lees, luister en leer nieuwe woorden.', newsLang: 'Taal van het nieuws', level: 'Niveau', levelHint: ['Beginner', 'Gemiddeld', 'Gevorderd'], read: 'Lezen', listen: 'Luisteren', stop: 'Stoppen', translate: 'Vertalen met Google', words: 'Moeilijke woorden', question: 'Denk na en antwoord', sources: 'Bron', soon: 'Binnenkort in deze taal.', empty: 'Nieuws volgt binnenkort.', error: 'Het nieuws kon niet worden geladen.', back: 'Terug', newer: 'Nieuwer', older: 'Ouder', cats: ['Wetenschap', 'Ruimte', 'Natuur', 'Dieren', 'Technologie', 'Gezondheid', 'Sport', 'Cultuur', 'Geschiedenis', 'Samenleving', 'Wereld'], all: 'Alles' },
  ru: { tagline: 'Короткие новости вашего уровня. Читайте, слушайте, учите слова.', newsLang: 'Язык новостей', level: 'Уровень', levelHint: ['Начальный', 'Средний', 'Продвинутый'], read: 'Читать', listen: 'Слушать', stop: 'Стоп', translate: 'Перевести через Google', words: 'Трудные слова', question: 'Подумайте и ответьте', sources: 'Источник', soon: 'Скоро на этом языке.', empty: 'Новости скоро появятся.', error: 'Не удалось загрузить новости.', back: 'Назад', newer: 'Новее', older: 'Старее', cats: ['Наука', 'Космос', 'Природа', 'Животные', 'Технологии', 'Здоровье', 'Спорт', 'Культура', 'История', 'Общество', 'Мир'], all: 'Все' },
  ar: { tagline: 'أخبار قصيرة بمستواك. اقرأ واستمع وتعلّم كلمات جديدة.', newsLang: 'لغة الأخبار', level: 'المستوى', levelHint: ['مبتدئ', 'متوسط', 'متقدم'], read: 'اقرأ', listen: 'استمع', stop: 'إيقاف', translate: 'ترجم باستخدام Google', words: 'الكلمات الصعبة', question: 'فكّر وأجب', sources: 'المصدر', soon: 'قريبًا بهذه اللغة.', empty: 'الأخبار قريبًا.', error: 'تعذّر تحميل الأخبار.', back: 'رجوع', newer: 'الأحدث', older: 'الأقدم', cats: ['علوم', 'فضاء', 'طبيعة', 'حيوانات', 'تقنية', 'صحة', 'رياضة', 'ثقافة', 'تاريخ', 'مجتمع', 'العالم'], all: 'الكل' },
  zh: { tagline: '适合你水平的简短新闻。阅读、收听、学习新词。', newsLang: '新闻语言', level: '级别', levelHint: ['初级', '中级', '高级'], read: '阅读', listen: '收听', stop: '停止', translate: '用 Google 翻译', words: '生词', question: '想一想，答一答', sources: '来源', soon: '该语言版本即将推出。', empty: '新闻即将推出。', error: '新闻加载失败，请稍后再试。', back: '返回', newer: '较新', older: '较旧', cats: ['科学', '太空', '自然', '动物', '科技', '健康', '体育', '文化', '历史', '社会', '世界'], all: '全部' },
  ja: { tagline: 'レベル別の短いニュース。読んで、聞いて、単語を覚えよう。', newsLang: 'ニュースの言語', level: 'レベル', levelHint: ['初級', '中級', '上級'], read: '読む', listen: '聞く', stop: '停止', translate: 'Google翻訳で訳す', words: '難しい単語', question: '考えて答えよう', sources: '出典', soon: 'この言語は近日公開です。', empty: 'ニュースは近日公開です。', error: 'ニュースを読み込めませんでした。', back: '戻る', newer: '新しい記事', older: '古い記事', cats: ['科学', '宇宙', '自然', '動物', 'テクノロジー', '健康', 'スポーツ', '文化', '歴史', '社会', '世界'], all: 'すべて' },
  ko: { tagline: '내 수준에 맞는 짧은 뉴스. 읽고, 듣고, 새 단어를 배워요.', newsLang: '뉴스 언어', level: '레벨', levelHint: ['초급', '중급', '고급'], read: '읽기', listen: '듣기', stop: '정지', translate: 'Google 번역으로 보기', words: '어려운 단어', question: '생각하고 답해 보세요', sources: '출처', soon: '이 언어는 곧 제공됩니다.', empty: '뉴스가 곧 제공됩니다.', error: '뉴스를 불러오지 못했습니다.', back: '뒤로', newer: '최신', older: '이전', cats: ['과학', '우주', '자연', '동물', '기술', '건강', '스포츠', '문화', '역사', '사회', '세계'], all: '전체' },
};

/** Arşiv, arama ve diğer haberler metinleri. */
export const NEWS_EXTRA: Record<Locale, { dates: string; search: string; more: string }> = {
  tr: { dates: 'Tüm tarihler', search: 'Haberlerde ara', more: 'Diğer haberler' },
  en: { dates: 'All dates', search: 'Search news', more: 'More news' },
  de: { dates: 'Alle Daten', search: 'Nachrichten suchen', more: 'Weitere Nachrichten' },
  fr: { dates: 'Toutes les dates', search: 'Rechercher', more: 'Autres actualités' },
  es: { dates: 'Todas las fechas', search: 'Buscar noticias', more: 'Más noticias' },
  it: { dates: 'Tutte le date', search: 'Cerca notizie', more: 'Altre notizie' },
  pt: { dates: 'Todas as datas', search: 'Procurar notícias', more: 'Mais notícias' },
  nl: { dates: 'Alle datums', search: 'Nieuws zoeken', more: 'Meer nieuws' },
  ru: { dates: 'Все даты', search: 'Поиск новостей', more: 'Другие новости' },
  ar: { dates: 'كل التواريخ', search: 'ابحث في الأخبار', more: 'أخبار أخرى' },
  zh: { dates: '全部日期', search: '搜索新闻', more: '更多新闻' },
  ja: { dates: 'すべての日付', search: 'ニュースを検索', more: 'ほかのニュース' },
  ko: { dates: '전체 날짜', search: '뉴스 검색', more: '다른 뉴스' },
};
