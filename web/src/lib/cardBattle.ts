// cardBattle.ts — E1 "Kelime Destesi Savaşı" motoru (saf fonksiyonlar). Mobil ve web kopyası birebir aynıdır.
export type CardKind = 'attack' | 'strong' | 'shield' | 'heal';
export interface BattleWord { id: string; word: string; definition: string; lang?: string }
export interface BattleCard { word: BattleWord; kind: CardKind }
export interface BattleLast { ok: boolean; kind: CardKind; value: number; word: string; meaning: string; taken: number }
export interface Battle {
  stage: number; hp: number; foe: number; foeMax: number; turn: number; combo: number; right: number;
  words: BattleWord[]; next: number; drawn: number; stars: Record<string, number>;
  hand: BattleCard[]; picked: number | null; options: string[]; last: BattleLast | null;
}

export const HERO_HP = 40;
export const HAND = 3;
export const MAX_STARS = 2;
const FOES = ['🐌', '🦇', '🕷️', '🐺', '🐗', '🦂', '🐍', '👹', '🦖', '🐉'];
const KINDS: CardKind[] = ['attack', 'shield', 'attack', 'strong', 'heal'];
const BASE: Record<CardKind, number> = { attack: 10, strong: 16, shield: 10, heal: 10 };

export const foeEmoji = (stage: number) => FOES[(stage - 1) % FOES.length];
const hits = (kind: CardKind) => kind === 'attack' || kind === 'strong';

/** Canavarın bu turun sonunda vuracağı hasar; her 3. tur ağır vuruş. */
export function foeHit(b: Battle): number {
  const base = 3 + Math.ceil(Math.min(b.stage, 12) / 2);
  return b.turn % 3 === 2 ? Math.round(base * 1.8) : base;
}

export function cardPower(b: Battle, card: BattleCard): number {
  // Kahraman da canavarla birlikte güçlenir: her iki aşamada bir bütün kartlara +1.
  return BASE[card.kind] + Math.floor(Math.min(b.stage, 12) / 2) + (b.stars[card.word.id] ?? 0) * 3 + (hits(card.kind) ? Math.min(b.combo, 3) * 2 : 0);
}

function shuffled<T>(list: T[]): T[] {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** Elde olmayan sıradaki kelimeyi çeker; elde saldırı kalmadıysa yeni kart saldırıdır. */
function draw(b: Battle, hand: BattleCard[]): { card: BattleCard; next: number; drawn: number } {
  let next = b.next;
  while (hand.some((c) => c.word.id === b.words[next % b.words.length].id)) next++;
  const kind = hand.length === HAND - 1 && !hand.some((c) => hits(c.kind)) ? 'attack' : KINDS[b.drawn % KINDS.length];
  return { card: { word: b.words[next % b.words.length], kind }, next: next + 1, drawn: b.drawn + 1 };
}

/** words: en az 4 kelime, anlamları farklı. */
export function newBattle(words: BattleWord[], stage: number): Battle {
  const foe = 36 + Math.min(stage, 12) * 6;
  let b: Battle = { stage, hp: HERO_HP, foe, foeMax: foe, turn: 0, combo: 0, right: 0, words: shuffled(words), next: 0, drawn: 0, stars: {}, hand: [], picked: null, options: [], last: null };
  while (b.hand.length < HAND) {
    const d = draw(b, b.hand);
    b = { ...b, hand: [...b.hand, d.card], next: d.next, drawn: d.drawn };
  }
  return b;
}

/** "strong" kartta anlam gösterilir ve kelime seçilir (daha zor); diğerlerinde tersi. */
export const cardPrompt = (card: BattleCard) => (card.kind === 'strong' ? card.word.definition : card.word.word);
const answerOf = (card: BattleCard) => (card.kind === 'strong' ? card.word.word : card.word.definition);

export function pickCard(b: Battle, index: number): Battle {
  const card = b.hand[index];
  if (!card || b.picked !== null) return b;
  const right = answerOf(card);
  const others = b.words.map((w) => (card.kind === 'strong' ? w.word : w.definition)).filter((x) => x !== right);
  return { ...b, picked: index, last: null, options: shuffled([right, ...shuffled(others).slice(0, 3)]) };
}

export function answerCard(b: Battle, option: string): Battle {
  if (b.picked === null || b.hp <= 0 || b.foe <= 0) return b;
  const card = b.hand[b.picked];
  const ok = option === answerOf(card);
  const value = ok ? cardPower(b, card) : 0;
  const foe = ok && hits(card.kind) ? Math.max(0, b.foe - value) : b.foe;
  const healed = ok && card.kind === 'heal' ? Math.min(HERO_HP, b.hp + value) : b.hp;
  const taken = foe <= 0 ? 0 : Math.max(0, foeHit(b) - (ok && card.kind === 'shield' ? value : 0));
  const stars = ok ? { ...b.stars, [card.word.id]: Math.min(MAX_STARS, (b.stars[card.word.id] ?? 0) + 1) } : b.stars;
  const rest = b.hand.filter((_, i) => i !== b.picked);
  const d = draw(b, b.hand);
  const hand = [...rest];
  hand.splice(b.picked, 0, d.card);
  return {
    ...b, foe, hp: Math.max(0, healed - taken), turn: b.turn + 1, combo: ok ? b.combo + 1 : 0, right: b.right + (ok ? 1 : 0),
    stars, hand, next: d.next, drawn: d.drawn, picked: null, options: [],
    last: { ok, kind: card.kind, value, word: card.word.word, meaning: card.word.definition, taken },
  };
}
