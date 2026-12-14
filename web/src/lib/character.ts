// Karakterim (14 Aralık 2026) — katalog + varsayılanlar. backend/app/services/character_catalog.py ile AYNI kimlikler / XP eşikleri.
// Seçenekler dil bağımsız (emoji/renk örneği) gösterilir; slot başlıkları lib/characterStrings.ts'te 13 dilde.
export type CharacterConfig = {
  skin: string; hairStyle: string; hairColor: string; topStyle: string; topColor: string;
  hat: string; glasses: string; ears: string; deskItem: string;
};
export type Slot = keyof CharacterConfig;
export const SLOTS: Slot[] = ['skin', 'hairStyle', 'hairColor', 'topStyle', 'topColor', 'hat', 'glasses', 'ears', 'deskItem'];

export const SKIN = [0xffd9b8, 0xf1c27d, 0xd9a066, 0xb97a4b, 0x8d5a3b];
export const HAIR = [0x2b1d14, 0x5a3825, 0xc79a5b, 0x1a1a1a, 0x8a3b2b, 0xe8d6a3, 0x6b4a9a, 0x2f6fb5];
export const TOP = [0x4c6fff, 0x16a34a, 0xe11d48, 0xf59e0b, 0x7c3aed, 0x0ea5e9, 0xec4899, 0x14b8a6, 0x64748b, 0xf97316];

type Opt = { id: string; label: string; minXp: number };
const o = (id: string, label: string, minXp = 0): Opt => ({ id, label, minXp });
const sw = (list: number[]): Opt[] => list.map((c, i) => o(String(i), '#' + c.toString(16).padStart(6, '0')));

// label: renk ise '#rrggbb', değilse emoji
export const OPTIONS: Record<Slot, Opt[]> = {
  skin: sw(SKIN),
  hairStyle: [o('short', '✂️'), o('long', '💇‍♀️'), o('bun', '🍙'), o('twin', '🎀'), o('curly', '🌀'), o('bald', '🥚')],
  hairColor: sw(HAIR),
  topStyle: [o('tee', '👕'), o('hoodie', '🧥'), o('sweater', '🧶', 150), o('jacket', '🥼', 600), o('vest', '🦺', 1000)],
  topColor: sw(TOP),
  hat: [o('none', '∅'), o('cap', '🧢'), o('beanie', '🧶', 200), o('sunhat', '👒', 500), o('crown', '👑', 3000)],
  glasses: [o('none', '∅'), o('round', '👓'), o('square', '🔲', 100), o('shades', '🕶️', 400)],
  ears: [o('none', '∅'), o('headphones', '🎧', 300), o('catears', '🐱', 1000)],
  deskItem: [o('none', '∅'), o('plant', '🌿'), o('mug', '☕'), o('cactus', '🌵', 250), o('globe', '🌍', 800)],
};

export const DEFAULT_CONFIG: CharacterConfig = {
  skin: '0', hairStyle: 'short', hairColor: '0', topStyle: 'tee', topColor: '0', hat: 'none', glasses: 'none', ears: 'none', deskItem: 'plant',
};

function hashOf(name: string) {
  let h = 7;
  for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) >>> 0;
  return h;
}

/** Karakter ayarı yapmamış kullanıcılar için takma addan türeyen (yalnızca ÜCRETSİZ parçalı) görünüm. */
export function configFromName(name: string): CharacterConfig {
  const h = hashOf(name);
  const free = (slot: Slot, n: number) => {
    const pool = OPTIONS[slot].filter((x) => x.minXp === 0);
    return pool[(n >>> 0) % pool.length].id; // >>> 0: negatif indeks (işaretli >> sonucu) engellenir
  };
  return {
    skin: free('skin', h >> 3), hairStyle: free('hairStyle', h >> 8), hairColor: free('hairColor', h >> 5), topStyle: free('topStyle', h >> 12),
    topColor: free('topColor', h), hat: free('hat', h >> 11), glasses: free('glasses', h >> 14), ears: 'none', deskItem: free('deskItem', h >> 6),
  };
}

/** Sunucudan/odadan gelen (eksik/bozuk olabilir) yapılandırmayı güvenle birleştirir. */
export function resolveConfig(name: string, raw: unknown): CharacterConfig {
  const base = { ...configFromName(name) } as Record<string, string>;
  const has = raw && typeof raw === 'object' && Object.keys(raw as object).length > 0;
  if (!has) return base as CharacterConfig;
  const out = { ...DEFAULT_CONFIG } as Record<string, string>;
  for (const s of SLOTS) {
    const v = String((raw as Record<string, unknown>)[s] ?? '');
    if (OPTIONS[s].some((x) => x.id === v)) out[s] = v;
  }
  return out as CharacterConfig;
}
