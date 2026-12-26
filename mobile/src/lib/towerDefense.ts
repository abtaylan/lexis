// towerDefense.ts — E4 "Kule Savunma" motoru (saf fonksiyonlar). Mobil ve web kopyası birebir aynıdır.
export type TowerKind = 'archer' | 'ice';
export interface Tower { kind: TowerKind; level: number; cool: number }
export interface Foe { key: number; pos: number; hp: number; max: number; slow: number; boss: boolean }
export interface Defense {
  wave: number; lives: number; kills: number; foes: Foe[]; towers: (Tower | null)[];
  queue: number; spawnIn: number; rest: number; next: number; shots: number[];
}

export const TICK = 0.1; // saniye
export const WAVES = 5;
export const LIVES = 5;
export const MAX_LEVEL = 3;
export const SLOTS = [0.15, 0.31, 0.47, 0.63, 0.79];
const RANGE = 0.14;
const waveSize = (wave: number) => 3 + wave * 2;

export const newDefense = (): Defense => ({
  wave: 1, lives: LIVES, kills: 0, foes: [], towers: SLOTS.map(() => null),
  queue: waveSize(1), spawnIn: 3, rest: 0, next: 0, shots: [],
});

export const isWon = (d: Defense) => d.lives > 0 && d.wave === WAVES && d.queue === 0 && d.foes.length === 0;
export const isLost = (d: Defense) => d.lives <= 0;
export const wavesCleared = (d: Defense) => (isWon(d) ? WAVES : d.wave - 1);

/** Kurulacak ya da yükseltilecek yuva; hepsi en üst seviyedeyse -1. */
export function buildSlot(d: Defense): number {
  const empty = d.towers.findIndex((t) => t === null);
  if (empty >= 0) return empty;
  let best = -1;
  d.towers.forEach((t, i) => { if (t && t.level < MAX_LEVEL && (best < 0 || t.level < d.towers[best]!.level)) best = i; });
  return best;
}

/** Doğru cevabın ödülü: boş yuvaya seçilen türde kule; yuvalar doluysa en zayıf kuleyi yükseltir. */
export function build(d: Defense, kind: TowerKind): Defense {
  const i = buildSlot(d);
  if (i < 0 || isLost(d)) return d;
  const towers = [...d.towers];
  const old = towers[i];
  towers[i] = old ? { ...old, level: old.level + 1 } : { kind, level: 1, cool: 0 };
  return { ...d, towers };
}

export function step(d: Defense): Defense {
  if (isLost(d) || isWon(d)) return d;
  let { wave, queue, spawnIn, rest, next, lives, kills } = d;
  let foes = d.foes.map((f) => ({ ...f, slow: Math.max(0, f.slow - TICK), pos: f.pos + (0.033 + wave * 0.003) * (f.boss ? 0.7 : 1) * (f.slow > 0 ? 0.5 : 1) * TICK }));

  if (queue === 0 && foes.length === 0 && wave < WAVES) {
    wave += 1; queue = waveSize(wave); rest = 4;
  }
  if (rest > 0) rest = Math.max(0, rest - TICK);
  else if (queue > 0) {
    spawnIn -= TICK;
    if (spawnIn <= 0) {
      const boss = wave === WAVES && queue === 1;
      const hp = (10 + wave * 7) * (boss ? 5 : 1);
      foes = [...foes, { key: next, pos: 0, hp, max: hp, slow: 0, boss }];
      next += 1; queue -= 1; spawnIn = 2.4;
    }
  }

  const shots: number[] = [];
  const towers = d.towers.map((t, i) => {
    if (!t) return t;
    const cool = Math.max(0, t.cool - TICK);
    if (cool > 0) return { ...t, cool };
    let target: Foe | undefined;
    for (const f of foes) if (f.hp > 0 && Math.abs(f.pos - SLOTS[i]) <= RANGE && (!target || f.pos > target.pos)) target = f;
    if (!target) return { ...t, cool };
    if (t.kind === 'ice') { target.slow = 1 + t.level * 0.5; target.hp -= t.level * 2; }
    else target.hp -= 1 + t.level * 3;
    shots.push(i);
    return { ...t, cool: 1 };
  });

  kills += foes.filter((f) => f.hp <= 0).length;
  lives -= foes.filter((f) => f.hp > 0 && f.pos >= 1).length;
  foes = foes.filter((f) => f.hp > 0 && f.pos < 1);
  return { wave, queue, spawnIn, rest, next, kills, lives: Math.max(0, lives), foes, towers, shots };
}
