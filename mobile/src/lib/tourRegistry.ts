// src/lib/tourRegistry.ts — tanıtım turu (12 Aralık 2026) için hedef/kaydırıcı kaydı.
// DashboardMenu her menü grubunun View'unu `registerTourTarget('menu-<grup>')` ile kaydeder;
// dashboard, ScreenContainer'ın ScrollView ref'ini `registerTourScroller` ile kaydeder.
// OnboardingTour hedefi ölçer, gerekirse kaydırıp ekrana getirir.
import type { RefObject } from 'react';
import type { ScrollView, View } from 'react-native';

const targets = new Map<string, View>();
let scroller: RefObject<ScrollView | null> | null = null;

export function registerTourTarget(key: string, node: View | null) {
  if (node) targets.set(key, node);
  else targets.delete(key);
}

export function getTourTarget(key: string): View | undefined {
  return targets.get(key);
}

export function registerTourScroller(ref: RefObject<ScrollView | null> | null) {
  scroller = ref;
}

export function getTourScroller(): ScrollView | null {
  return scroller?.current ?? null;
}
