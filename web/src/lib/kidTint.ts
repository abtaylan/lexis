// web/src/lib/kidTint.ts — Çocuk modu bölüm rengi (mobil store/kidTint.ts karşılığı). Bir kart/bölüme girerken setKidTint(renk) çağrılır;
// KidShell arka planı bu renge göre boyar (mixHex(renk, gece, .62)). Ana sekme sayfalarına dönünce (resetKidTint) lacivert olur.
import { useSyncExternalStore } from 'react';

let tint: string | null = null;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

export function setKidTint(c: string | null) {
  if (tint === c) return;
  tint = c;
  emit();
}
export const resetKidTint = () => setKidTint(null);
export function useKidTint(): string | null {
  return useSyncExternalStore((cb) => { listeners.add(cb); return () => { listeners.delete(cb); }; }, () => tint, () => null);
}

export function mixHex(a: string, b: string, t: number): string {
  const p = (h: string, i: number) => parseInt(h.slice(1 + i * 2, 3 + i * 2), 16);
  const ch = (i: number) => Math.round(p(a, i) * (1 - t) + p(b, i) * t).toString(16).padStart(2, '0');
  return `#${ch(0)}${ch(1)}${ch(2)}`;
}
/** Arka plan: tint yoksa marka lacivert. mobil kidPalette ile aynı oran. */
export const kidBg = (c: string | null) => (c && /^#[0-9a-fA-F]{6}$/.test(c) ? mixHex(c, '#0A1240', 0.62) : '#14286E');
