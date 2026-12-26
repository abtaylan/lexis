// sortGame.ts — C5 "Sepet Atölyesi" yardımcıları. Mobil ve web kopyası birebir aynıdır.
export const SORT_SECONDS = 60;
export const ORDER_ROUNDS = 5;
export const LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
export const BASKETS: Record<'type' | 'level', string[]> = { type: ['noun', 'verb', 'adjective'], level: ['A', 'B', 'C'] };

export interface Leveled { id: string; word: string; category: string }

/** Her turda farklı seviyelerden 5 kelime (havuz biterse baştan döner). */
export function buildOrderRounds<T extends Leveled>(words: T[]): T[][] {
  const by = LEVELS.map((l) => words.filter((w) => w.category === l));
  const rounds: T[][] = [];
  for (let r = 0; r < ORDER_ROUNDS; r++) {
    const picks = by
      .map((list) => (list.length ? list[r % list.length] : null))
      .filter((w): w is T => w !== null)
      .sort(() => Math.random() - 0.5)
      .slice(0, 5);
    rounds.push(picks);
  }
  return rounds;
}

/** Kolaydan zora doğru yerdeki kelime sayısı. */
export function orderScore(picked: Leveled[]): number {
  const sorted = picked.map((w) => w.category).sort();
  return picked.filter((w, i) => w.category === sorted[i]).length;
}
