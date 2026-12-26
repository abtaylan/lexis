// src/store/gameSource.ts — A1: Lexo oyunlarının kelime kaynağı (Sistem / Setlerim / Zayıf kelimeler). Web: web/src/store/gameSource.ts.
import { useSyncExternalStore } from 'react';
import { bulkStorage } from '@/utils/storage';

export type GameSource = { kind: 'system' } | { kind: 'weak' } | { kind: 'set'; id: string; name: string };

const KEY = 'lexis_game_source';
let current: GameSource = { kind: 'system' };
let touched = false;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

bulkStorage.getItem(KEY).then((raw) => {
  if (!raw || touched) return;
  try { current = JSON.parse(raw) as GameSource; emit(); } catch { /* bozuk kayıt: Sistem */ }
}).catch(() => {});

export function setGameSource(next: GameSource): void {
  touched = true;
  current = next;
  emit();
  void Promise.resolve(bulkStorage.setItem(KEY, JSON.stringify(next))).catch(() => {});
}

/** API parametresi: Sistem için undefined (mevcut istek/önbellek anahtarı değişmez). */
export function gameSourceParam(): string | undefined {
  if (current.kind === 'set') return `set:${current.id}`;
  return current.kind === 'weak' ? 'weak' : undefined;
}

export function useGameSource(): GameSource {
  return useSyncExternalStore((l) => { listeners.add(l); return () => listeners.delete(l); }, () => current, () => current);
}
