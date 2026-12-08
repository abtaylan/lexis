// lib/weeklyArticle.ts — Haftalık Makale ortak sabitleri (Aralık 2026). Veri backend'den gelir (articlesApi, lib/api.ts).
// Satır sayıları: A1 8 · A2 12 · B1 16 · B2 22 · C1 30 · C2 40. Mobil karşılığı: mobile/src/constants/weeklyArticle.ts.
export type ArticleLevel = 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';
export const ARTICLE_LEVELS: ArticleLevel[] = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
export const ARTICLE_LINE_COUNT: Record<ArticleLevel, number> = { A1: 8, A2: 12, B1: 16, B2: 22, C1: 30, C2: 40 };
export const ARTICLES_SITE = 'lexiswords.com';
// Henüz içerik/çeviri olmayan diller için "yakında" (kullanıcı kuralı: bir dilde yoksa gizle/yakında yaz).
export const ARTICLES_COMING_SOON: Record<string, string> = { tr: 'Çok yakında!', en: 'Coming soon!' };
export const ARTICLE_TOPICS = ['Hepsi', 'Gazze & Filistin', 'İnsan Hakları', 'Afrika', 'Sömürgecilik', 'Soykırımlar', 'Yerli Halklar', 'Barış & Umut', 'Dünyadan Hikâyeler'];

export interface ArticleData {
  available: boolean;
  slug: string;
  week_no?: number;
  publish_date?: string;
  topic?: string;
  sources?: string | null;
  lang?: string;
  level?: ArticleLevel;
  title?: string;
  title_tr?: string;
  lines?: string[];
  keywords?: { word: string; meaning: string }[];
  quiz?: { q: string; options: string[]; answer: number; why: string }[];
  closing?: string | null;
  my_level?: ArticleLevel;
  completed?: boolean;
  quiz_score?: number | null;
  public?: boolean;
}
export interface ArticleListItem { slug: string; week_no: number; publish_date: string; topic: string; title: string; title_tr: string; read: boolean }
export function formatArticleDate(iso?: string): string {
  if (!iso) return '';
  return new Date(iso + 'T00:00:00').toLocaleDateString('tr-TR', { day: '2-digit', month: 'long', year: 'numeric' });
}
