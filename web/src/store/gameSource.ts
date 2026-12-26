'use client';

// store/gameSource.ts — A1: Lexo oyunlarının kelime kaynağı (Sistem / Setlerim / Zayıf kelimeler). Mobil: mobile/src/store/gameSource.ts.
import { useSyncExternalStore } from 'react';

export type GameSource = { kind: 'system' } | { kind: 'weak' } | { kind: 'set'; id: string; name: string };

const KEY = 'lexis_game_source';
const SYSTEM: GameSource = { kind: 'system' };
let current: GameSource = SYSTEM;
let loaded = false;
const listeners = new Set<() => void>();

function read(): GameSource {
  if (!loaded && typeof window !== 'undefined') {
    loaded = true;
    try {
      const raw = window.localStorage.getItem(KEY);
      if (raw) current = JSON.parse(raw) as GameSource;
    } catch { /* depolama kapalı: Sistem */ }
  }
  return current;
}

export function setGameSource(next: GameSource): void {
  loaded = true;
  current = next;
  try { window.localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* yalnız bellek */ }
  listeners.forEach((l) => l());
}

/** API parametresi: Sistem için undefined. */
export function gameSourceParam(): string | undefined {
  const s = read();
  if (s.kind === 'set') return `set:${s.id}`;
  return s.kind === 'weak' ? 'weak' : undefined;
}

export function useGameSource(): GameSource {
  return useSyncExternalStore((l) => { listeners.add(l); return () => listeners.delete(l); }, read, () => SYSTEM);
}
