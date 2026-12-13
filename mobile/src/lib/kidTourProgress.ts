// mobile/src/lib/kidTourProgress.ts — Dünya Turu ilerlemesi (cihazda, AsyncStorage). Web karşılığı: web/src/lib/kidTourProgress.ts.
// Tamamlanan konu anahtarları, konu başına yıldız (1–3), tamamlanan tema sınavları ve XP saklanır.
// Modül düzeyinde tek durum + useSyncExternalStore.
import { useCallback, useEffect, useMemo, useSyncExternalStore } from 'react';
import { bulkStorage } from '@/utils/storage';
import { kidTourApi } from '@/api/kidTour';

const KEY = 'lexis_kid_tour_v1';

interface Stored {
  done: string[];
  chests: string[];
  xp: number;
  stars: Record<string, number>;
}
const EMPTY: Stored = { done: [], chests: [], xp: 0, stars: {} };

let state: Stored = EMPTY;
let loaded = false;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

function parse(raw: string | null): Stored {
  if (!raw) return EMPTY;
  try {
    const p = JSON.parse(raw);
    const stars: Record<string, number> = {};
    if (p.stars && typeof p.stars === 'object') {
      for (const [k, v] of Object.entries(p.stars)) if (typeof v === 'number') stars[k] = Math.max(1, Math.min(3, Math.round(v)));
    }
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

function load() {
  if (loaded) return;
  loaded = true;
  bulkStorage
    .getItem(KEY)
    .then((raw) => {
      // Yükleme bitmeden yapılan yazmaları ezme: birleştir.
      const disk = parse(raw);
      const stars = { ...disk.stars };
      for (const [k, v] of Object.entries(state.stars)) stars[k] = Math.max(stars[k] ?? 0, v);
      state = {
        done: Array.from(new Set([...disk.done, ...state.done])),
        chests: Array.from(new Set([...disk.chests, ...state.chests])),
        xp: Math.max(disk.xp, state.xp),
        stars,
      };
      emit();
      pullOnce();
    })
    .catch(() => {});
}

let syncTimer: ReturnType<typeof setTimeout> | null = null;
let pulled = false;
/** Sunucuya birleştirerek gönder (3 sn gecikmeli, art arda yazmalar tek istekte). Hata sessiz: cihaz verisi kaybolmaz. */
function pushSoon() {
  if (syncTimer) clearTimeout(syncTimer);
  syncTimer = setTimeout(() => {
    syncTimer = null;
    kidTourApi.put({ done: state.done, chests: state.chests, stars: state.stars, xp: state.xp }).catch(() => {});
  }, 3000);
}
/** Girişte bir kez: sunucudaki ilerlemeyi cihazla birleştir (başka cihazdan oynanan kayıt gelir). */
function pullOnce() {
  if (pulled) return;
  pulled = true;
  kidTourApi
    .get()
    .then((r) => {
      const stars = { ...state.stars };
      for (const [k, v] of Object.entries(r.stars ?? {})) stars[k] = Math.max(stars[k] ?? 0, Math.min(3, Math.max(1, v)));
      write({
        done: Array.from(new Set([...state.done, ...(r.done ?? [])])),
        chests: Array.from(new Set([...state.chests, ...(r.chests ?? [])])),
        xp: Math.max(state.xp, r.xp ?? 0),
        stars,
      });
    })
    .catch(() => {
      pulled = false;
    });
}

function write(next: Stored) {
  state = next;
  emit();
  bulkStorage.setItem(KEY, JSON.stringify(next)).catch(() => {});
  pushSoon();
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
}

export function useKidTourProgress() {
  useEffect(load, []);
  const data = useSyncExternalStore(subscribe, () => state, () => EMPTY);
  const done = useMemo(() => new Set(data.done), [data]);
  const chests = useMemo(() => new Set(data.chests), [data]);

  /** Her doğru cevapta anlık XP (konu bitişindeki +10 bonusa ek). */
  const addXp = useCallback((n: number) => {
    if (n <= 0) return;
    write({ ...state, xp: state.xp + n });
  }, []);
  /** Konuyu bitir: 1–3 yıldız yazar, ilk bitişte +10 XP bonus verir. */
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
