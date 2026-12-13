// web/src/lib/kidTourProgress.ts — Dünya Turu ilerlemesi: yıldız (1–3), XP, tamamlanan konu/sandık. Cihazda (localStorage) + sunucu senkronu
// (mobil kidTourProgress.ts ile AYNI kurallar: 0 hata 3★, 1 hata 2★, 2+ hata 1★; ilk bitişte +10 XP, sandıkta +20, doğru cevapta +3).
// Modül düzeyinde tek durum + useSyncExternalStore: sunucu/ilk render boş döner, hydration uyuşmazlığı olmaz.
import { useCallback, useEffect, useMemo, useSyncExternalStore } from 'react';
import { kidTourApi } from '@/lib/kidTourApi';

const KEY = 'lexis_kid_tour_v1';

interface Stored { done: string[]; chests: string[]; xp: number; stars: Record<string, number> }
const EMPTY: Stored = { done: [], chests: [], xp: 0, stars: {} };

let state: Stored = EMPTY;
let loaded = false;
let pulled = false;
let syncTimer: ReturnType<typeof setTimeout> | null = null;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

function parse(raw: string | null): Stored {
  if (!raw) return EMPTY;
  try {
    const p = JSON.parse(raw);
    const stars: Record<string, number> = {};
    if (p.stars && typeof p.stars === 'object') for (const [k, v] of Object.entries(p.stars)) if (typeof v === 'number') stars[k] = Math.max(1, Math.min(3, Math.round(v)));
    return {
      done: Array.isArray(p.done) ? p.done.filter((x: unknown) => typeof x === 'string') : [],
      chests: Array.isArray(p.chests) ? p.chests.filter((x: unknown) => typeof x === 'string') : [],
      xp: typeof p.xp === 'number' ? p.xp : 0,
      stars,
    };
  } catch {
    return EMPTY;
  }
}

function pushSoon() {
  if (syncTimer) clearTimeout(syncTimer);
  syncTimer = setTimeout(() => {
    syncTimer = null;
    kidTourApi.put({ done: state.done, chests: state.chests, stars: state.stars, xp: state.xp }).catch(() => {});
  }, 3000);
}

function write(next: Stored) {
  state = next;
  try { window.localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* gizli sekme */ }
  emit();
  pushSoon();
}

function pullOnce() {
  if (pulled) return;
  pulled = true;
  kidTourApi.get().then((r) => {
    const stars = { ...state.stars };
    for (const [k, v] of Object.entries(r.stars ?? {})) stars[k] = Math.max(stars[k] ?? 0, Math.min(3, Math.max(1, v)));
    write({
      done: Array.from(new Set([...state.done, ...(r.done ?? [])])),
      chests: Array.from(new Set([...state.chests, ...(r.chests ?? [])])),
      xp: Math.max(state.xp, r.xp ?? 0),
      stars,
    });
  }).catch(() => { pulled = false; });
}

function load() {
  if (loaded || typeof window === 'undefined') return;
  loaded = true;
  try {
    const disk = parse(window.localStorage.getItem(KEY));
    const stars = { ...disk.stars };
    for (const [k, v] of Object.entries(state.stars)) stars[k] = Math.max(stars[k] ?? 0, v);
    state = { done: Array.from(new Set([...disk.done, ...state.done])), chests: Array.from(new Set([...disk.chests, ...state.chests])), xp: Math.max(disk.xp, state.xp), stars };
    emit();
  } catch { /* yok say */ }
  pullOnce();
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  return () => { listeners.delete(cb); };
}

export function useKidTourProgress() {
  useEffect(load, []);
  const data = useSyncExternalStore(subscribe, () => state, () => EMPTY);
  const done = useMemo(() => new Set(data.done), [data]);
  const chests = useMemo(() => new Set(data.chests), [data]);
  const addXp = useCallback((n: number) => { if (n > 0) write({ ...state, xp: state.xp + n }); }, []);
  const completeTopic = useCallback((key: string, stars = 3) => {
    const s = Math.max(1, Math.min(3, Math.round(stars)));
    if (state.done.includes(key)) {
      if ((state.stars[key] ?? 0) < s) write({ ...state, stars: { ...state.stars, [key]: s } });
      return;
    }
    write({ ...state, done: [...state.done, key], xp: state.xp + 10, stars: { ...state.stars, [key]: s } });
  }, []);
  const completeChest = useCallback((key: string, stars = 3) => {
    if (state.chests.includes(key)) return;
    write({ ...state, chests: [...state.chests, key], xp: state.xp + 20, stars: { ...state.stars, [key]: Math.max(1, Math.min(3, Math.round(stars))) } });
  }, []);
  return { done, chests, xp: data.xp, stars: data.stars, addXp, completeTopic, completeChest };
}
