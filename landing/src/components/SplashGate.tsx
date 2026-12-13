'use client';

// SplashGate.tsx — ilk girilen sayfaya göre açılış ekranını seçer:
// /cocuk (ve alt yolları) için çocuk açılışı, diğer her yer için lacivert açılış.

import { usePathname } from 'next/navigation';
import { AnimatedSplash } from './AnimatedSplash';
import { KidsSplash } from './KidsSplash';

export function SplashGate() {
  const path = usePathname() ?? '';
  return path === '/cocuk' || path.startsWith('/cocuk/') ? <KidsSplash /> : <AnimatedSplash />;
}
