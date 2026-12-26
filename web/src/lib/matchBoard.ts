// matchBoard.ts — Eşleştirme Çılgınlığı tahta mantığı (saf TS). Mobil ve web kopyası birebir aynıdır.
// Puan formülü backend/app/services/match_game.py ile aynıdır.
export interface MatchPair { id: number; word: string; meaning: string }
export interface Board { left: (MatchPair | null)[]; right: (MatchPair | null)[]; next: number }

export const SLOTS = 5;

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Boş yuvaları desteden doldurur; kelime ve anlam yuvaları ayrı karıştırılır. */
function refill(b: Board, deck: MatchPair[]): Board {
  const emptyL = shuffle(b.left.map((p, i) => (p ? -1 : i)).filter((i) => i >= 0));
  const emptyR = shuffle(b.right.map((p, i) => (p ? -1 : i)).filter((i) => i >= 0));
  const left = [...b.left];
  const right = [...b.right];
  let next = b.next;
  for (let k = 0; k < emptyL.length && next < deck.length; k++, next++) {
    left[emptyL[k]] = deck[next];
    right[emptyR[k]] = deck[next];
  }
  return { left, right, next };
}

export function newBoard(deck: MatchPair[]): Board {
  return refill({ left: Array(SLOTS).fill(null), right: Array(SLOTS).fill(null), next: 0 }, deck);
}

/** Doğru eşleşen çifti kaldırır. Tek boşluk hemen dolmaz (yeni çift belli olmasın); 2 boşlukta birden dolar. */
export function removePair(b: Board, id: number, deck: MatchPair[]): Board {
  const left = b.left.map((p) => (p?.id === id ? null : p));
  const right = b.right.map((p) => (p?.id === id ? null : p));
  const empty = left.filter((p) => !p).length;
  const next: Board = { left, right, next: b.next };
  return empty >= 2 ? refill(next, deck) : next;
}

export const boardCleared = (b: Board) => b.left.every((p) => !p);

export function liveScore(events: string, multiplier: number): { score: number; combo: number } {
  let score = 0;
  let combo = 0;
  for (const e of events) {
    if (e === '1') {
      combo += 1;
      score += 10 + Math.min(combo - 1, 10);
    } else {
      combo = 0;
      score = Math.max(0, score - 5);
    }
  }
  return { score: Math.floor(score * multiplier + 0.5), combo };
}
