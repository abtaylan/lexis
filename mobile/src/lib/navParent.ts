// Geri butonu kuralı (12 Aralık 2026, Behçet'in tarifi) — MOBİL.
// Geri butonu HER ZAMAN o ekranın bir ÜST ekranına döner: geçmişe (router.back)
// ya da ana menüye değil. Örn: Dashboard → Oyun → Adam Asmaca iken Geri → Oyun
// (mod listesi). Dashboard → Oyun açıkken Diyalog Pratiği açılırsa, Diyalog'un
// üstü Dashboard'dur.
//
// Bu dosya ekran ağacının (üst ekran) TEK kaynağıdır. Anahtar: ekran dosya adı
// (app/(app)/<ad>.tsx). Listede olmayan ekranın üstü Dashboard'dur.
// Web karşılığı: web/src/lib/navParent.ts (aynı hiyerarşi).

const PARENT: Record<string, string> = {
  // Öğren
  'articles-archive': 'articles',
  clip: 'game',
  telaffuz: 'game',
  harf: 'game',
  crossword: 'game',
  'crossword-puzzle': 'crossword',
  'daily-word': 'dashboard',
  // Sınav Çalışmaları
  'exam-grammar': 'exam-prep',
  'exam-grammar-detail': 'exam-grammar',
  'exam-tactics': 'exam-prep',
  'exam-suggest': 'exam-prep',
  'exam-topic-practice': 'exam-prep',
  'essay-home': 'exam-prep',
  'essay-lesson': 'essay-home',
  'essay-templates': 'essay-home',
  'essay-phrases': 'essay-home',
  'essay-drafts': 'essay-home',
  'essay-write': 'essay-templates',
  roadmap: 'schedule',
  'study-notes-detail': 'study-notes',
  // Sosyal & Yarışma
  'duel-room': 'duels',
  fishing: 'duels',
  bluff: 'duels',
  arena: 'duels',
  babel: 'duels',
  phone: 'duels',
  gold: 'duels',
  'team-live': 'duels',
  lava: 'duels',
  escape: 'duels',
  match: 'game',
  'league-detail': 'league',
  'custom-leagues': 'league',
  'custom-league-detail': 'custom-leagues',
  'message-thread': 'messages',
  'user-profile': 'friends',
  // Lexo & Lexa
  'lexo-lexa': 'lexo-lexa-hub',
  'lexo-games': 'lexo-lexa-hub',
  'lexo-roadmap': 'lexo-lexa-hub',
  'lexo-stickers': 'lexo-lexa-hub',
  'digital-book': 'lexo-lexa-hub',
  'digital-book-reader': 'digital-book',
  'lexo-balloon': 'lexo-games',
  'lexo-cloze': 'lexo-games',
  'lexo-daily': 'lexo-games',
  'lexo-hat': 'lexo-games',
  'lexo-harf': 'lexo-games',
  'lexo-kitchen': 'lexo-games',
  'lexo-listen': 'lexo-games',
  'lexo-memory': 'lexo-games',
  'lexo-rain': 'lexo-games',
  'lexo-sort': 'lexo-games',
  'lexo-meteor': 'lexo-games',
  'lexo-lang': 'lexo-games',
  'lexo-tabu': 'lexo-games',
  'lexo-summit': 'lexo-games',
  'lexo-shop': 'lexo-games',
  'lexo-cards': 'lexo-games',
  'lexo-script': 'lexo-games',
  'lexo-defense': 'lexo-games',
  'lexo-wheel': 'lexo-games',
  'lexo-loan': 'lexo-games',
  'lexo-groups': 'lexo-games',
  'lexo-search': 'lexo-games',
  'lexo-spell': 'lexo-games',
  'lexo-story': 'lexo-games',
  'lexo-train': 'lexo-games',
  'lexo-treasure': 'lexo-games',
  // Pekiştir > Kelime Setlerim (24 Aralık 2026)
  'word-sets': 'dashboard',
  'word-set-new': 'word-sets',
  'word-set': 'word-sets',
  'word-set-plan': 'word-sets',
  'word-set-study': 'word-set',
  // Makale Çalışması + Kalıplar (1 Ocak 2027)
  'reading-lab': 'dashboard',
  'reading-lab-library': 'reading-lab',
  'word-collocations': 'dashboard',
  // Lexis Teach (27 Aralık 2026)
  homework: 'dashboard',
  'homework-detail': 'homework',
  // Hesap
  premium: 'profile',
  'offline-content': 'profile',
  rewards: 'profile',
};

/** Pathname'den ekran adını çıkarır: '/duels' → 'duels'. */
export function screenNameOf(pathname: string | null | undefined): string {
  const parts = (pathname || '').split('?')[0].split('/').filter(Boolean);
  return parts.length ? parts[parts.length - 1] : 'dashboard';
}

/** ÇOCUK MODU üst ekranları (Geri = bir üst menü). Listede yoksa çocuk ana sayfası (Dünya Turu). */
const KID_PARENT: Record<string, string> = {
  homework: 'kids-reinforce',
  'homework-detail': 'homework',
  clip: 'kids-songs',
  'lexo-lexa': 'kids-cartoon',
  'lexo-lexa-hub': 'kids-cartoon',
  'kids-play': 'kids-reinforce',
  'kids-wardrobe': 'kids-me',
  'kids-board': 'kids-me',
  stats: 'kids-me',
  'kids-reinforce': 'kids',
  'word-sets': 'kids-reinforce',
  'word-set-new': 'word-sets',
  'word-set': 'word-sets',
  'word-set-plan': 'word-sets',
  'word-set-study': 'word-sets',
  'kids-songs': 'kids',
  'kids-cartoon': 'kids',
  'kids-me': 'kids',
};
/** Çocuk modunda listede olmayan her ekran (quiz, kartlar, oyunlar, Lexo oyunları, Kelime Atölyesi…) "Oyayarak Pekiştir"den açılır; Geri → Pekiştir. */
export function getKidParentRoute(pathname: string | null | undefined): string {
  const n = screenNameOf(pathname);
  if (n === 'kids') return '/(app)/kids';
  return `/(app)/${KID_PARENT[n] ?? 'kids-reinforce'}`;
}

/** Verilen ekranın bir üst ekranı (expo-router yolu). */
export function getParentRoute(pathname: string | null | undefined): string {
  const name = screenNameOf(pathname);
  return `/(app)/${PARENT[name] ?? 'dashboard'}`;
}

/**
 * Altta Geri çubuğunu OTOMATİK gösteren ekranlar (ScreenContainer ekler).
 * Kendi <BackBar/>'ı olan ekranlar (Lexo & Lexa, Makaleler, Premium, Kelime
 * Atölyesi…) burada YOK — çift buton olmasın. Sekme ekranları (dashboard,
 * words, game kökü, leaderboard, schedule, profile) burada yok: geri gerekmez.
 */
export const AUTO_BACK_SCREENS = new Set<string>([
  'crossword', 'crossword-puzzle', 'custom-leagues', 'custom-league-detail', 'daily-word',
  'duel-room', 'duels', 'fishing', 'bluff', 'arena', 'babel', 'phone', 'gold', 'team-live', 'lava', 'escape', 'match', 'exam-grammar', 'exam-grammar-detail', 'exam-tactics', 'exam-prep', 'exams', 'mock', 'exam-results', 'error-workshop', 'live-exams',
  'essay-home', 'essay-lesson', 'essay-templates', 'essay-write', 'essay-phrases', 'essay-drafts',
  'exam-suggest', 'exam-topic-practice', 'flashcards', 'friends', 'image-scan', 'league',
  'league-detail', 'messages', 'notifications', 'quests', 'quiz', 'report',
  'rewards', 'roadmap', 'stats', 'study-focus-topics', 'study-notes',
  'study-notes-detail', 'user-profile', 'weak-difficulty', 'offline-content',
]);
