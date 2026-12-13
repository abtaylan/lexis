// mobile/src/store/kidTint.ts — Çocuk modu renk teması: girilen menü kartının rengi alt ekranların paletini belirler
// (ör. şarkı kartı pembeyse Clip ekranı pembe tonlarında açılır). Ana (kök) çocuk ekranları focus'ta setKidTint(null) çağırır.
import { useCallback, useSyncExternalStore } from 'react';
import { useFocusEffect } from 'expo-router';

let tint: string | null = null;
const listeners = new Set<() => void>();

export function setKidTint(color: string | null) {
  if (tint === color) return;
  tint = color;
  listeners.forEach((l) => l());
}
export function useKidTint(): string | null {
  return useSyncExternalStore((cb) => { listeners.add(cb); return () => { listeners.delete(cb); }; }, () => tint, () => null);
}

/** Kök çocuk ekranları (Dünya Turu, Çizgi Film, Oyun Parkı, Şarkılar, Ben) odaklanınca rengi sıfırlar. */
export function useResetKidTint() {
  useFocusEffect(useCallback(() => { setKidTint(null); }, []));
}
