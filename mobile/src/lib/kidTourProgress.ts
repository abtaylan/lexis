// mobile/src/lib/kidTourProgress.ts — Dünya Turu ilerlemesi (cihazda, AsyncStorage). Web karşılığı: web/src/lib/kidTourProgress.ts.
// Tamamlanan konu anahtarları ve tamamlanan tema sınavları saklanır. Modül düzeyinde tek durum + useSyncExternalStore.
import { useCallback, useEffect, useMemo, useSyncExternalStore } from 'react';
import { bulkStorage } from '@/utils/storage';

const KEY = 'lexis_kid_tour_v1';

interface Stored {
  done: string[];
  chests: string[];
  xp: number;
}
const EMPTY: Stored = { done: [], chests: [], xp: 0 };

let state: Stored = EMPTY;
let loaded = false;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

function parse(raw: string | null): Stored {
  if (!raw) return EMPTY;
  try {
    const p = JSON.parse(raw);
    return {
      done: Array.isArray(p.done) ? p.done.filter((x: unknown) => typeof x === 'string') : [],
      chests: Array.isArray(p.chests) ? p.chests.filter((x: unknown) => typeof x === 'string') : [],
      xp: typeof p.xp === 'number' ? p.xp : 0,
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
      state = {
        done: Array.from(new Set([...disk.done, ...state.done])),
        chests: Array.from(new Set([...disk.chests, ...state.chests])),
        xp: Math.max(disk.xp, state.xp),
      };
      emit();
    })
    .catch(() => {});
}

function write(next: Stored) {
  state = next;
  emit();
  bulkStorage.setItem(KEY, JSON.stringify(next)).catch(() => {});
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

  const completeTopic = useCallback((key: string) => {
    if (state.done.includes(key)) return;
    write({ ...state, done: [...state.done, key], xp: state.xp + 10 });
  }, []);
  const completeChest = useCallback((key: string) => {
    if (state.chests.includes(key)) return;
    write({ ...state, chests: [...state.chests, key], xp: state.xp + 20 });
  }, []);

  return { done, chests, xp: data.xp, completeTopic, completeChest };
}
