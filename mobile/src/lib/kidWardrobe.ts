// mobile/src/lib/kidWardrobe.ts — Karakter giydirme: parça kataloğu (XP ile açılır) + giyilenler (cihaz + DB senkronu).
// Parçalar emoji ile çizilir (dil bağımsız ad); slot adları kidWardrobeStrings.ts'te 13 dilde.
import { useCallback, useEffect, useSyncExternalStore } from 'react';
import { bulkStorage } from '@/utils/storage';
import { kidTourApi, type Outfits } from '@/api/kidTour';

export type Slot = 'hat' | 'glasses' | 'neck' | 'extra';
export interface Item { id: string; slot: Slot; emoji: string; xp: number }
export const SLOTS: Slot[] = ['hat', 'glasses', 'neck', 'extra'];
export const ITEMS: Item[] = [
  { id: 'cap', slot: 'hat', emoji: '🧢', xp: 0 },
  { id: 'cowboy', slot: 'hat', emoji: '🤠', xp: 100 },
  { id: 'grad', slot: 'hat', emoji: '🎓', xp: 150 },
  { id: 'top', slot: 'hat', emoji: '🎩', xp: 250 },
  { id: 'crown', slot: 'hat', emoji: '👑', xp: 400 },
  { id: 'shades', slot: 'glasses', emoji: '🕶️', xp: 30 },
  { id: 'glasses', slot: 'glasses', emoji: '👓', xp: 80 },
  { id: 'goggles', slot: 'glasses', emoji: '🥽', xp: 200 },
  { id: 'bow', slot: 'neck', emoji: '🎀', xp: 20 },
  { id: 'scarf', slot: 'neck', emoji: '🧣', xp: 90 },
  { id: 'medal', slot: 'neck', emoji: '🏅', xp: 220 },
  { id: 'bag', slot: 'extra', emoji: '🎒', xp: 60 },
  { id: 'wand', slot: 'extra', emoji: '🪄', xp: 300 },
  { id: 'rocket', slot: 'extra', emoji: '🚀', xp: 500 },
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
