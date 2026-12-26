// meteor.ts — C2 "Kelime Meteoru" oyun motoru (saf fonksiyonlar). Mobil ve web kopyası birebir aynıdır.
import { lowerL } from './gameText';

export const METEOR_LIVES = 3;
export const METEOR_LANES = [2, 27, 52];
export const METEOR_TICK = 50;

export interface MeteorWord { id: string; word: string; definition: string; lang?: string }
export interface Meteor { key: number; word: MeteorWord; lane: number; born: number; dur: number }
export interface MeteorState { meteors: Meteor[]; next: number; destroyed: number; lives: number; spawnAt: number; boom: number }

export const newMeteorState = (now: number): MeteorState => ({ meteors: [], next: 0, destroyed: 0, lives: METEOR_LIVES, spawnAt: now, boom: 0 });

/** Zaman ilerlet: yere çarpanlar can götürür, sırası gelince yeni meteor doğar. */
export function stepMeteors(s: MeteorState, pool: MeteorWord[], now: number): MeteorState {
  if (s.lives <= 0 || pool.length === 0) return s;
  const alive = s.meteors.filter((m) => now - m.born < m.dur);
  const hit = s.meteors.length - alive.length;
  const out: MeteorState = { ...s, meteors: alive, lives: s.lives - hit, boom: hit ? s.boom + 1 : s.boom };
  const max = Math.min(3, 1 + Math.floor(s.destroyed / 4));
  if (out.lives > 0 && alive.length < max && (now >= s.spawnAt || alive.length === 0)) {
    const word = pool[s.next % pool.length];
    if (!alive.some((m) => m.word.id === word.id)) {
      const used = alive.map((m) => m.lane);
      const free = METEOR_LANES.filter((l) => !used.includes(l));
      const lanes = free.length ? free : METEOR_LANES;
      const dur = Math.max(7000, 14000 - s.destroyed * 300);
      out.meteors = [...alive, { key: s.next, word, lane: lanes[Math.floor(Math.random() * lanes.length)], born: now, dur }];
      out.spawnAt = now + Math.max(2500, 5000 - s.destroyed * 120);
    }
    out.next = s.next + 1;
  }
  return out;
}

/** Karşılaştırma: büyük/küçük harf, Latin aksanları ve Arapça harekeleri önemsenmez. */
export function meteorNorm(s: string, lang?: string): string {
  return lowerL(s.trim(), lang).normalize('NFD').replace(/[\u0300-\u036f\u064b-\u065f]/g, '').normalize('NFC').replace(/\s+/g, ' ');
}

/** Yazılan kelime ekrandaki bir meteora uyuyorsa yere en yakın olanı yok eder; uymuyorsa null. */
export function shootMeteor(s: MeteorState, text: string, now: number): MeteorState | null {
  const found = s.meteors
    .filter((m) => meteorNorm(m.word.word, m.word.lang) === meteorNorm(text, m.word.lang))
    .sort((a, b) => (now - b.born) / b.dur - (now - a.born) / a.dur)[0];
  if (!found) return null;
  return { ...s, meteors: s.meteors.filter((m) => m.key !== found.key), destroyed: s.destroyed + 1 };
}
