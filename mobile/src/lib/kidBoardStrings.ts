// mobile/src/lib/kidBoardStrings.ts — Çocuk liderlik tablosu metinleri (13 dil).
export interface BoardStrings { title: string; sub: string; you: string; empty: string; xp: string; yourRank: string }
const B: Record<string, BoardStrings> = {
  tr: { title: 'Liderlik Tablosu', sub: 'En çok XP toplayan kâşifler', you: 'Sen', empty: 'Henüz kimse yok. İlk sen ol!', xp: 'XP', yourRank: 'Senin sıran' },
  en: { title: 'Leaderboard', sub: 'Explorers with the most XP', you: 'You', empty: 'Nobody yet. Be the first!', xp: 'XP', yourRank: 'Your rank' },
  ar: { title: 'لوحة المتصدرين', sub: 'المستكشفون الأعلى نقاطًا', you: 'أنت', empty: 'لا أحد بعد. كن الأول!', xp: 'نقطة', yourRank: 'ترتيبك' },
  ru: { title: 'Таблица лидеров', sub: 'Исследователи с наибольшим XP', you: 'Ты', empty: 'Пока никого. Будь первым!', xp: 'XP', yourRank: 'Твоё место' },
  de: { title: 'Bestenliste', sub: 'Entdecker mit den meisten XP', you: 'Du', empty: 'Noch niemand. Sei der Erste!', xp: 'XP', yourRank: 'Dein Platz' },
  fr: { title: 'Classement', sub: "Les explorateurs avec le plus d'XP", you: 'Toi', empty: "Personne pour l'instant. Sois le premier !", xp: 'XP', yourRank: 'Ton rang' },
  es: { title: 'Clasificación', sub: 'Exploradores con más XP', you: 'Tú', empty: 'Aún nadie. ¡Sé el primero!', xp: 'XP', yourRank: 'Tu puesto' },
  it: { title: 'Classifica', sub: 'Esploratori con più XP', you: 'Tu', empty: 'Ancora nessuno. Sii il primo!', xp: 'XP', yourRank: 'Il tuo posto' },
  pt: { title: 'Classificação', sub: 'Exploradores com mais XP', you: 'Você', empty: 'Ninguém ainda. Seja o primeiro!', xp: 'XP', yourRank: 'Sua posição' },
  nl: { title: 'Ranglijst', sub: 'Ontdekkers met de meeste XP', you: 'Jij', empty: 'Nog niemand. Wees de eerste!', xp: 'XP', yourRank: 'Jouw plek' },
  ja: { title: 'ランキング', sub: 'XPがいちばんおおいたんけんか', you: 'あなた', empty: 'まだだれもいないよ。いちばんのりしよう！', xp: 'XP', yourRank: 'あなたのじゅんい' },
  ko: { title: '순위표', sub: 'XP가 가장 많은 탐험가', you: '나', empty: '아직 아무도 없어요. 첫 번째가 되어 보세요!', xp: 'XP', yourRank: '내 순위' },
  zh: { title: '排行榜', sub: 'XP最多的小探险家', you: '你', empty: '还没有人，快来当第一名！', xp: 'XP', yourRank: '你的名次' },
};
export const boardT = (l: string): BoardStrings => B[l] ?? B.en;
