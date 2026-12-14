'use client';
// Harf Çemberi sahnesi: karanlık çalışma odası, masada karakter, çevresinde harf karoları (15 Aralık 2026).
import type { HarfLetter } from '@/lib/api';

export const TILE_COLORS: Record<HarfLetter['status'], { bg: string; fg: string }> = {
  pending: { bg: '#F5EBD2', fg: '#3B2A14' },
  pass: { bg: '#F97316', fg: '#FFFFFF' },
  correct: { bg: '#22C55E', fg: '#FFFFFF' },
  wrong: { bg: '#EF4444', fg: '#FFFFFF' },
};

export function HarfWheel({
  letters, current, onPick, timer,
}: { letters: HarfLetter[]; current: number | null; onPick?: (i: number) => void; timer?: React.ReactNode }) {
  const n = Math.max(letters.length, 1);
  const R = 112;
  return (
    <div className="relative mx-auto w-full max-w-[22rem] overflow-hidden rounded-3xl bg-[#14161c] shadow-lg">
      <svg viewBox="0 0 300 320" className="block h-auto w-full">
        <defs>
          <radialGradient id="hc-glow" cx="50%" cy="45%" r="55%">
            <stop offset="0%" stopColor="#3a3320" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#14161c" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="300" height="320" fill="#14161c" />
        <rect width="300" height="320" fill="url(#hc-glow)" />
        {/* masa */}
        <rect x="0" y="206" width="300" height="114" fill="#6b4423" />
        <rect x="0" y="206" width="300" height="8" fill="#8a5a2f" />
        {/* karakter */}
        <g transform="translate(150 170)">
          <rect x="-26" y="14" width="52" height="40" rx="8" fill="#2a9d8f" />
          <rect x="-20" y="-26" width="40" height="40" rx="8" fill="#f1c9a0" />
          <rect x="-22" y="-32" width="44" height="14" rx="6" fill="#5b3a1e" />
          <circle cx="-8" cy="-6" r="2.6" fill="#2b2118" />
          <circle cx="8" cy="-6" r="2.6" fill="#2b2118" />
          <rect x="-5" y="4" width="10" height="3" rx="1.5" fill="#b4785a" />
        </g>
        {/* kitaplar, mum, kupa */}
        <rect x="76" y="196" width="30" height="8" rx="2" fill="#c7b58a" />
        <rect x="80" y="188" width="26" height="8" rx="2" fill="#8c3b3b" />
        <rect x="196" y="190" width="12" height="16" rx="3" fill="#e8e1d0" />
        <path d="M202 182 q-4 -6 0 -12 q4 6 0 12z" fill="#fbbf24" />
        <rect x="216" y="194" width="14" height="12" rx="3" fill="#f3efe6" />
        {/* harf karoları */}
        {letters.map((l, i) => {
          const a = (i / n) * Math.PI * 2 - Math.PI / 2;
          const x = 150 + R * Math.cos(a);
          const y = 140 + R * Math.sin(a) * 1.0;
          const rot = (a * 180) / Math.PI + 90;
          const cur = current === i;
          const c = TILE_COLORS[l.status];
          const open = l.status === 'pending' || l.status === 'pass';
          const s = cur ? 27 : 22;
          return (
            <g
              key={l.letter + i}
              transform={`translate(${x} ${y}) rotate(${rot})`}
              onClick={open && onPick ? () => onPick(i) : undefined}
              style={{ cursor: open && onPick ? 'pointer' : 'default' }}
            >
              <rect x={-s / 2} y={-s / 2} width={s} height={s} rx="4" fill={c.bg} stroke={cur ? '#4C6FFF' : '#00000033'} strokeWidth={cur ? 3 : 1} />
              <text x="0" y={cur ? 6 : 5} textAnchor="middle" fontSize={cur ? 16 : 13} fontWeight="800" fill={c.fg}>{l.letter}</text>
            </g>
          );
        })}
      </svg>
      {timer && <div className="absolute inset-x-0 bottom-3 flex justify-center">{timer}</div>}
    </div>
  );
}
