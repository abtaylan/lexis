'use client';

// WorldBackdrop.tsx — ülke sınırlarından (isimsiz) oluşan, yavaşça kayan arka plan deseni (13 Aralık 2026).
// CTA ve Footer'da hero'daki dünyanın yankısı olarak kullanılır. Düz (equirectangular) projeksiyon, iki kopya yan yana
// kayar. prefers-reduced-motion: kayma durur.
import { useMemo } from 'react';
import { WORLD_BORDERS } from '@/lib/worldBorders';

export function WorldBackdrop({ className = '', opacity = 0.16 }: { className?: string; opacity?: number }) {
  const d = useMemo(() => {
    let s = '';
    for (const line of WORLD_BORDERS) {
      for (let i = 0; i < line.length; i += 2) {
        s += (i === 0 ? 'M' : 'L') + (line[i] + 180).toFixed(1) + ' ' + (90 - line[i + 1]).toFixed(1);
      }
    }
    return s;
  }, []);

  return (
    <div aria-hidden className={`pointer-events-none overflow-hidden ${className}`} style={{ opacity }}>
      <div className="world-drift flex h-full w-[200%]">
        {[0, 1].map((k) => (
          <svg key={k} viewBox="0 0 360 180" preserveAspectRatio="xMidYMid slice" className="h-full w-1/2 shrink-0">
            <path d={d} fill="none" stroke="#a5beff" strokeWidth="0.35" vectorEffect="non-scaling-stroke" />
          </svg>
        ))}
      </div>
    </div>
  );
}
