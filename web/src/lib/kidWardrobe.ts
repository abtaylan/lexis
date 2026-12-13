// web/src/lib/kidWardrobe.ts — Karakter giydirme: parça kataloğu (XP ile açılır) + giyilenler (cihaz + DB senkronu).
// Parçalar emoji ile çizilir (dil bağımsız ad); slot adları kidWardrobeStrings.ts'te 13 dilde.
import { useCallback, useEffect, useSyncExternalStore } from 'react';
import { kidTourApi, type Outfits } from '@/lib/kidTourApi';

export type Slot = 'hat' | 'glasses' | 'neck' | 'top' | 'shoes' | 'extra' | 'pet' | 'bg';
export interface Item { id: string; slot: Slot; emoji: string; xp: number }
export const SLOTS: Slot[] = ['hat', 'glasses', 'neck', 'top', 'shoes', 'extra', 'pet', 'bg'];
const I = (slot: Slot, list: [string, string, number][]): Item[] => list.map(([id, emoji, xp]) => ({ id, slot, emoji, xp }));
export const ITEMS: Item[] = [
  ...I('hat', [['cap', '🧢', 0], ['beanie', '🧶', 25], ['pirate', '🏴‍☠️', 40], ['sunhat', '👒', 60], ['flowers', '💐', 70], ['headphones', '🎧', 90], ['cowboy', '🤠', 100], ['catears', '🐱', 110], ['party', '🥳', 120], ['grad', '🎓', 150], ['top', '🎩', 250], ['wizard', '🧙', 300], ['santa', '🎅', 350], ['crown', '👑', 400], ['helmet', '🪖', 500]]),
  ...I('glasses', [['shades', '🕶️', 30], ['glasses', '👓', 60], ['heart', '💖', 90], ['star', '🌟', 120], ['monocle', '🧐', 160], ['goggles', '🥽', 200]]),
  ...I('neck', [['bow', '🎀', 20], ['bandana', '🚩', 50], ['scarf', '🧣', 90], ['tie', '👔', 100], ['ribbon', '🎗️', 120], ['beads', '📿', 150], ['lei', '🌺', 180], ['medal', '🏅', 220]]),
  ...I('top', [['tshirt', '👕', 40], ['striped', '🦓', 70], ['hoodie', '🧥', 100], ['jacket', '🥼', 120], ['overalls', '👖', 140], ['dress', '👗', 160], ['sweater', '🧶', 190], ['raincoat', '☔', 220], ['kimono', '🥋', 260], ['tux', '🤵', 300], ['vest', '🦺', 330], ['cape', '🦸', 450]]),
  ...I('shoes', [['sandal', '🩴', 15], ['sneaker', '👟', 25], ['slipper', '🩰', 50], ['boot', '👢', 110], ['rain', '🌧️', 130], ['hiking', '🥾', 200], ['roller', '🛼', 280], ['skate', '⛸️', 380]]),
  ...I('extra', [['icecream', '🍦', 30], ['ball', '⚽', 40], ['bag', '🎒', 60], ['umbrella', '🌂', 70], ['teddy', '🧸', 90], ['paint', '🎨', 100], ['books', '📚', 130], ['mic', '🎤', 150], ['camera', '📷', 160], ['skateboard', '🛹', 180], ['kite', '🪁', 220], ['trumpet', '🎺', 250], ['wand', '🪄', 300], ['guitar', '🎸', 350], ['telescope', '🔭', 400], ['rocket', '🚀', 500], ['trophy', '🏆', 600]]),
  ...I('pet', [['chick', '🐥', 40], ['dog', '🐶', 70], ['cat', '🐱', 70], ['rabbit', '🐰', 90], ['fish', '🐠', 100], ['bird', '🐦', 140], ['fox', '🦊', 180], ['turtle', '🐢', 210], ['panda', '🐼', 250], ['butterfly', '🦋', 300], ['dino', '🦖', 500], ['unicorn', '🦄', 800], ['dragon', '🐉', 1000]]),
  ...I('bg', [['cloud', '☁️', 30], ['sparkle', '✨', 50], ['clover', '🍀', 70], ['star', '🌟', 100], ['moon', '🌙', 120], ['rainbow', '🌈', 150], ['sunflower', '🌻', 170], ['balloon', '🎈', 200], ['snow', '❄️', 220], ['blossom', '🌸', 250], ['bolt', '⚡', 300], ['planet', '🪐', 380], ['fire', '🔥', 450]]),
];
export const itemById = (id?: string) => ITEMS.find((i) => i.id === id);

const KEY = 'lexis_kid_outfit_v1';
let state: Outfits = {};
let loaded = false;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());
let timer: ReturnType<typeof setTimeout> | null = null;

function save(next: Outfits) {
  state = next;
  emit();
  try { window.localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* gizli sekme */ }
  if (timer) clearTimeout(timer);
  timer = setTimeout(() => kidTourApi.put({ outfit: state }).catch(() => {}), 1500);
}

function load() {
  if (loaded || typeof window === 'undefined') return;
  loaded = true;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (raw) { state = { ...JSON.parse(raw), ...state }; emit(); }
  } catch { /* yok say */ }
  kidTourApi.get().then((r) => { if (r.outfit && Object.keys(r.outfit).length && !Object.keys(state).length) { state = r.outfit; emit(); } }).catch(() => {});
}

/** Satın alınan parçalar: outfit['_own'] = { <itemId>: '1' } (iki karakter ortak). Fiyatı 0 olanlar ve giyilenler (eski sürümden) hep sahiplidir. */
export function ownedSet(o: Outfits): Set<string> {
  const s = new Set<string>(Object.keys(o._own ?? {}));
  ITEMS.forEach((i) => { if (i.xp === 0) s.add(i.id); });
  Object.entries(o).forEach(([k, v]) => { if (k !== '_own') Object.values(v ?? {}).forEach((id) => s.add(id)); });
  return s;
}
/** Harcanan toplam XP (sahip olunan parçaların fiyatı). Bakiye = kazanılan XP − harcanan. */
export function spentXp(o: Outfits): number {
  const s = ownedSet(o);
  return ITEMS.reduce((n, i) => n + (s.has(i.id) ? i.xp : 0), 0);
}

export function useWardrobe() {
  useEffect(load, []);
  const outfits = useSyncExternalStore((cb) => { listeners.add(cb); return () => { listeners.delete(cb); }; }, () => state, () => ({} as Outfits));
  /** Aynı parçaya tekrar basınca çıkarır. */
  const toggle = useCallback((who: string, item: Item) => {
    const own: Record<string, string> = { ...(state._own ?? {}) };
    ownedSet(state).forEach((id) => { own[id] = '1'; }); // eski sürümde giyilenler kalıcı sahiplik olur
    const cur = { ...(state[who] ?? {}) };
    if (cur[item.slot] === item.id) delete cur[item.slot]; else cur[item.slot] = item.id;
    save({ ...state, _own: own, [who]: cur });
  }, []);
  /** XP harcayarak parça satın alır (bakiye yetmezse false). */
  const buy = useCallback((item: Item, earnedXp: number) => {
    const owned = ownedSet(state);
    if (owned.has(item.id)) return true;
    if (earnedXp - spentXp(state) < item.xp) return false;
    save({ ...state, _own: { ...(state._own ?? {}), [item.id]: '1' } });
    return true;
  }, []);
  return { outfits, toggle, buy };
}
