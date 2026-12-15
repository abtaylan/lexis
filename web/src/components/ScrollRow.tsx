'use client';

// ScrollRow.tsx — yatay kayan satır: kaydırma çubuğu yok, sol/sağ ok düğmeleri (uçlarda pasif). Sticker mağazasında kullanılır.
import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export function ScrollRow({ children, className = '', gap = 'gap-3' }: { children: React.ReactNode; className?: string; gap?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [edge, setEdge] = useState({ left: false, right: false });

  const measure = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    setEdge({ left: el.scrollLeft > 4, right: el.scrollLeft + el.clientWidth < el.scrollWidth - 4 });
  }, []);

  useEffect(() => {
    measure();
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [measure, children]);

  const go = (dir: 1 | -1) => {
    const el = ref.current;
    if (el) el.scrollBy({ left: dir * el.clientWidth * 0.75, behavior: 'smooth' });
  };
  const btn = 'absolute top-1/2 z-10 hidden h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-gray-200 bg-white text-gray-700 shadow-md transition hover:bg-gray-50 sm:flex dark:border-slate-600 dark:bg-slate-800 dark:text-white';

  return (
    <div className={`relative ${className}`}>
      {edge.left && <button type="button" aria-label="‹" onClick={() => go(-1)} className={`${btn} -left-3`}><ChevronLeft size={18} /></button>}
      <div ref={ref} onScroll={measure} className={`flex snap-x ${gap} overflow-x-auto scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden`}>
        {children}
      </div>
      {edge.right && <button type="button" aria-label="›" onClick={() => go(1)} className={`${btn} -right-3`}><ChevronRight size={18} /></button>}
    </div>
  );
}
