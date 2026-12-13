// web/src/lib/kidTourProgress.ts — Dünya Turu ilerlemesi (cihazda, localStorage).
// Tamamlanan konu anahtarları ve tamamlanan tema sınavları saklanır. useSyncExternalStore:
// sunucu/ilk render boş döner, hydration uyuşmazlığı olmaz.
import { useCallback, useMemo, useSyncExternalStore } from 'react';

const KEY = 'lexis_kid_tour_v1';
const listeners = new Set<() => void>();

interface Stored {
  done: string[];
  chests: string[];
  xp: number;
}
const EMPTY: Stored = { done: [], chests: [], xp: 0 };

function readRaw(): string {
  if (typeof window === 'undefined') return '';
  try {
    return window.localStorage.getItem(KEY) ?? '';
  } catch {
    return '';
  }
}
function parse(raw: string): Stored {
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
function subscribe(cb: () => void) {
  listeners.add(cb);
  const on = (e: StorageEvent) => {
    if (e.key === KEY) cb();
  };
  window.addEventListener('storage', on);
  return () => {
    listeners.delete(cb);
    window.removeEventListener('storage', on);
  };
}
function write(next: Stored) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* özel mod vb.: ilerleme yalnızca bu oturumda kalmaz, sorun değil */
  }
  listeners.forEach((l) => l());
}

export function useKidTourProgress() {
  const raw = useSyncExternalStore(subscribe, readRaw, () => '');
  const data = useMemo(() => parse(raw), [raw]);
  const done = useMemo(() => new Set(data.done), [data]);
  const chests = useMemo(() => new Set(data.chests), [data]);

  const completeTopic = useCallback((key: string) => {
    const cur = parse(readRaw());
    if (cur.done.includes(key)) return;
    write({ ...cur, done: [...cur.done, key], xp: cur.xp + 10 });
  }, []);
  const completeChest = useCallback((key: string) => {
    const cur = parse(readRaw());
    if (cur.chests.includes(key)) return;
    write({ ...cur, chests: [...cur.chests, key], xp: cur.xp + 20 });
  }, []);

  return { done, chests, xp: data.xp, completeTopic, completeChest };
}
