// constants/weeklyArticle.ts — Haftalık Makale ŞABLON verisi (web: web/src/lib/weeklyArticle.ts ile AYNI içerik).
// TASLAK: gerçek makaleler backend'den gelecek. Satır sayıları: A1 8 · A2 12 · B1 16 · B2 22 · C1 30 · C2 40.
export type ArticleLevel = 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';
export const ARTICLE_LEVELS: ArticleLevel[] = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
export const ARTICLE_LINE_COUNT: Record<ArticleLevel, number> = { A1: 8, A2: 12, B1: 16, B2: 22, C1: 30, C2: 40 };
export const SAMPLE_ARTICLE = {
  slug: '2026-50', week: 50, date: '14 Aralık 2026', title: "Gaza's Children: The Right to Learn", sources: 'UNICEF, BM Haber, OCHA',
  lines: [
    'Gaza is a small coastal area where more than two million people live.',
    'Since October 2023, war has changed almost every part of daily life there.',
    'According to UNICEF, children are among the people hardest hit.',
    'Many families have been displaced, and some had to leave their homes more than once.',
    'Schools and hospitals have been damaged, and clean water is a daily worry for many children.',
    'Even after a ceasefire was announced, the United Nations said that children still faced danger and hunger.',
    'Aid groups try to open temporary learning spaces so that children can study again.',
    'For these children, a notebook and a pencil are a sign of hope.',
    'International law says that civilians, especially children, must be protected.',
    'Humanitarian workers keep delivering help wherever and whenever they can.',
    'Many people around the world are asking leaders to protect schools and homes.',
    'Teachers who lost their own classrooms still gather children under trees and tents to teach them letters and numbers.',
    'Many children draw pictures of home, because drawing helps them share feelings that are hard to say aloud.',
    'Volunteers read stories to them, and the children listen carefully, hoping tomorrow will be calmer than today.',
    'Reading about their story is a first step towards empathy and peace.',
  ],
  keywords: [
    { word: 'displaced', meaning: 'yerinden edilmiş' }, { word: 'ceasefire', meaning: 'ateşkes' }, { word: 'civilians', meaning: 'siviller' },
    { word: 'humanitarian', meaning: 'insani yardımla ilgili' }, { word: 'empathy', meaning: 'empati, hissetme' },
  ],
  quiz: [
    { q: 'What does “displaced” mean in the text?', options: ['Forced to leave home', 'Very happy', 'Fast'], answer: 0, why: '“Displaced” = yerinden edilmiş.' },
    { q: 'Who needs humanitarian help in the text?', options: ['Only soldiers', 'Civilians and children', 'Nobody'], answer: 1, why: 'Metin siviller ve çocuklardan söz ediyor.' },
    { q: 'Which word means “feeling what others feel”?', options: ['Ceasefire', 'Empathy', 'Camp'], answer: 1, why: '“Empathy” = empati.' },
  ],
};
export const SAMPLE_ARCHIVE = [
  { slug: '2026-50', week: 50, date: '14 Ara 2026', title: "Gaza's Children: The Right to Learn", topic: 'Gazze & Filistin', read: false },
  { slug: '2026-49', week: 49, date: '07 Ara 2026', title: 'The Story of Coffee', topic: 'Dünyadan Hikâyeler', read: true },
  { slug: '2026-48', week: 48, date: '30 Kas 2026', title: 'Rivers That Change Cities', topic: 'Dünyadan Hikâyeler', read: true },
  { slug: '2026-47', week: 47, date: '23 Kas 2026', title: 'Why Do We Dream?', topic: 'Dünyadan Hikâyeler', read: true },
];
export const ARTICLES_SITE = 'lexiswords.com';
export function articleLines(level: ArticleLevel): string[] { return SAMPLE_ARTICLE.lines.slice(0, Math.min(ARTICLE_LINE_COUNT[level], SAMPLE_ARTICLE.lines.length)); }
