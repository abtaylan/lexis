// mobile/src/lib/kidWardrobe.ts — Karakter giydirme: parça kataloğu (XP ile açılır) + giyilenler (cihaz + DB senkronu).
// Parçalar emoji ile çizilir (dil bağımsız ad); slot adları kidWardrobeStrings.ts'te 13 dilde.
import { useCallback, useEffect, useSyncExternalStore } from 'react';
import { bulkStorage } from '@/utils/storage';
import { kidTourApi, type Outfits } from '@/api/kidTour';

export type Slot = 'hat' | 'glasses' | 'neck' | 'top' | 'shoes' | 'extra' | 'pet' | 'bg';
export interface Item { id: string; slot: Slot; emoji: string; xp: number }
export const SLOTS: Slot[] = ['hat', 'glasses', 'neck', 'top', 'shoes', 'extra', 'pet', 'bg'];
const I = (slot: Slot, list: [string, string, number][]): Item[] => list.map(([id, emoji, xp]) => ({ id, slot, emoji, xp }));
export const ITEMS: Item[] = [
  ...I('hat', [['cap', '🧢', 0], ['sunhat', '👒', 60], ['cowboy', '🤠', 100], ['grad', '🎓', 150], ['top', '🎩', 250], ['santa', '🎅', 350], ['crown', '👑', 400], ['helmet', '🪖', 500]]),
  ...I('glasses', [['shades', '🕶️', 30], ['glasses', '👓', 80], ['goggles', '🥽', 200]]),
  ...I('neck', [['bow', '🎀', 20], ['scarf', '🧣', 90], ['ribbon', '🎗️', 120], ['beads', '📿', 150], ['medal', '🏅', 220]]),
  ...I('top', [['tshirt', '👕', 40], ['jacket', '🧥', 120], ['dress', '👗', 160], ['kimono', '🥋', 260], ['vest', '🦺', 330]]),
  ...I('shoes', [['sneaker', '👟', 25], ['boot', '👢', 110], ['hiking', '🥾', 200], ['skate', '⛸️', 380]]),
  ...I('extra', [['ball', '⚽', 40], ['bag', '🎒', 60], ['paint', '🎨', 100], ['books', '📚', 130], ['skateboard', '🛹', 180], ['kite', '🪁', 220], ['wand', '🪄', 300], ['guitar', '🎸', 350], ['telescope', '🔭', 400], ['rocket', '🚀', 500], ['trophy', '🏆', 600]]),
  ...I('pet', [['dog', '🐶', 70], ['cat', '🐱', 70], ['bird', '🐦', 140], ['turtle', '🐢', 210], ['butterfly', '🦋', 300], ['unicorn', '🦄', 800]]),
  ...I('bg', [['cloud', '☁️', 30], ['sparkle', '✨', 50], ['star', '🌟', 100], ['rainbow', '🌈', 150], ['balloon', '🎈', 200], ['blossom', '🌸', 250], ['fire', '🔥', 450]]),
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
  bulkStorage.setItem(KEY, JSON.stringify(next)).catch(() => {});
  if (timer) clearTimeout(timer);
  timer = setTimeout(() => kidTourApi.put({ outfit: state }).catch(() => {}), 1500);
}

function load() {
  if (loaded) return;
  loaded = true;
  bulkStorage.getItem(KEY).then((raw) => {
    try { if (raw) { state = { ...JSON.parse(raw), ...state }; emit(); } } catch { /* yok say */ }
    kidTourApi.get().then((r) => { if (r.outfit && Object.keys(r.outfit).length && !Object.keys(state).length) { state = r.outfit; emit(); } }).catch(() => {});
  }).catch(() => {});
}

export function useWardrobe() {
  useEffect(load, []);
  const outfits = useSyncExternalStore((cb) => { listeners.add(cb); return () => { listeners.delete(cb); }; }, () => state, () => ({} as Outfits));
  /** Aynı parçaya tekrar basınca çıkarır. */
  const toggle = useCallback((who: string, item: Item) => {
    const cur = { ...(state[who] ?? {}) };
    if (cur[item.slot] === item.id) delete cur[item.slot]; else cur[item.slot] = item.id;
    save({ ...state, [who]: cur });
  }, []);
  return { outfits, toggle };
}
