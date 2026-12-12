'use client';

// SpotlightLayer.tsx — tüm yetişkin sayfası için iki ince etkileşim (13 Aralık 2026):
// 1) üstte marka renginde okuma ilerleme çubuğu, 2) `.spot` sınıflı kartlarda imleci izleyen ışık (CSS değişkenleri --sx/--sy).
// prefers-reduced-motion: ışık takibi kapanır, ilerleme çubuğu sabit uzunluk güncellemesiyle kalır (animasyonsuz).
import { useEffect, useRef } from 'react';

export function SpotlightLayer() {
  const bar = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const onScroll = () => {
      const h = document.documentElement.scrollHeight - window.innerHeight;
      const p = h > 0 ? Math.min(1, window.scrollY / h) : 0;
      if (bar.current) bar.current.style.transform = `scaleX(${p})`;
    };
    const onMove = (e: PointerEvent) => {
      const el = (e.target as HTMLElement | null)?.closest?.('.spot') as HTMLElement | null;
      if (!el) return;
      const r = el.getBoundingClientRect();
      el.style.setProperty('--sx', `${e.clientX - r.left}px`);
      el.style.setProperty('--sy', `${e.clientY - r.top}px`);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    if (!reduced) document.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('pointermove', onMove);
    };
  }, []);

  return (
    <div aria-hidden className="pointer-events-none fixed inset-x-0 top-0 z-50 h-[3px]">
      <div ref={bar} className="h-full origin-left bg-gradient-to-r from-[#4C6FFF] to-[#7B5CFA]" style={{ transform: 'scaleX(0)' }} />
    </div>
  );
}
