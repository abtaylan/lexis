'use client';

// Sınav analizi için hafif SVG grafik bileşenleri (kütüphanesiz): çizgi grafiği, sparkline, radar, değişim rozeti.
import type { ReactNode } from 'react';

export const PALETTE = ['#378ADD', '#7B5CFA', '#10B981', '#F59E0B', '#EF4444', '#06B6D4'];

export function Delta({ value, suffix = '' }: { value: number | null; suffix?: string }): ReactNode {
  if (value === null || Number.isNaN(value)) return <span className="text-xs text-gray-400">–</span>;
  if (Math.abs(value) < 0.5) return <span className="text-xs font-semibold text-gray-400">= 0{suffix}</span>;
  const up = value > 0;
  return (
    <span className={`text-xs font-bold ${up ? 'text-emerald-600' : 'text-red-600'}`}>
      {up ? '▲' : '▼'} {Math.abs(Math.round(value * 10) / 10)}{suffix}
    </span>
  );
}

export interface Series { name: string; color: string; points: (number | null)[] }

export function LineChart({ series, labels, height = 190 }: { series: Series[]; labels: string[]; height?: number }) {
  const W = 640, padL = 30, padR = 10, padT = 10, padB = 24;
  const n = Math.max(labels.length, 1);
  const x = (i: number) => padL + (n === 1 ? (W - padL - padR) / 2 : (i / (n - 1)) * (W - padL - padR));
  const y = (v: number) => padT + (1 - v / 100) * (height - padT - padB);
  const ticks = [0, 25, 50, 75, 100];
  const every = Math.max(1, Math.ceil(n / 6));
  return (
    <svg viewBox={`0 0 ${W} ${height}`} className="w-full" role="img">
      {ticks.map((t) => (
        <g key={t}>
          <line x1={padL} x2={W - padR} y1={y(t)} y2={y(t)} className="stroke-gray-100 dark:stroke-slate-800" strokeWidth="1" />
          <text x={padL - 6} y={y(t) + 3} textAnchor="end" className="fill-gray-400" fontSize="10">{t}</text>
        </g>
      ))}
      {labels.map((l, i) => (i % every === 0 || i === n - 1) ? (
        <text key={i} x={x(i)} y={height - 6} textAnchor="middle" className="fill-gray-400" fontSize="10">{l}</text>
      ) : null)}
      {series.map((s) => {
        const pts = s.points.map((v, i) => (v === null ? null : { x: x(i), y: y(v), v, i }));
        const d = pts.filter(Boolean).map((p, k) => `${k ? 'L' : 'M'}${p!.x},${p!.y}`).join(' ');
        return (
          <g key={s.name}>
            <path d={d} fill="none" stroke={s.color} strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
            {pts.map((p) => p && (
              <circle key={p.i} cx={p.x} cy={p.y} r="3.5" fill="white" stroke={s.color} strokeWidth="2"><title>{`${s.name} · ${labels[p.i]}: ${p.v}`}</title></circle>
            ))}
          </g>
        );
      })}
    </svg>
  );
}

export function Legend({ series }: { series: Series[] }) {
  return (
    <div className="mt-1 flex flex-wrap gap-3 text-xs text-gray-500">
      {series.map((s) => <span key={s.name} className="flex items-center gap-1"><span className="inline-block h-2 w-2 rounded-full" style={{ background: s.color }} />{s.name}</span>)}
    </div>
  );
}

export function Sparkline({ values, color = '#378ADD', w = 120, h = 36 }: { values: number[]; color?: string; w?: number; h?: number }) {
  if (values.length === 0) return null;
  const lo = Math.min(...values, 0), hi = Math.max(...values, 100);
  const px = (i: number) => (values.length === 1 ? w / 2 : (i / (values.length - 1)) * (w - 6) + 3);
  const py = (v: number) => h - 4 - ((v - lo) / (hi - lo || 1)) * (h - 8);
  const d = values.map((v, i) => `${i ? 'L' : 'M'}${px(i)},${py(v)}`).join(' ');
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="h-9 w-full">
      <path d={d} fill="none" stroke={color} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
      <circle cx={px(values.length - 1)} cy={py(values[values.length - 1])} r="3" fill={color} />
    </svg>
  );
}

export function Radar({ items, size = 260 }: { items: { label: string; pct: number }[]; size?: number }) {
  const n = items.length;
  if (n < 3) return null;
  const c = size / 2, r = size / 2 - 46;
  const pt = (i: number, v: number) => {
    const a = (Math.PI * 2 * i) / n - Math.PI / 2;
    return [c + Math.cos(a) * r * (v / 100), c + Math.sin(a) * r * (v / 100)] as const;
  };
  const ring = (v: number) => items.map((_, i) => pt(i, v).join(',')).join(' ');
  const poly = items.map((it, i) => pt(i, it.pct).join(',')).join(' ');
  return (
    <svg viewBox={`0 0 ${size} ${size}`} className="mx-auto w-full max-w-[320px]">
      {[25, 50, 75, 100].map((v) => <polygon key={v} points={ring(v)} fill="none" className="stroke-gray-200 dark:stroke-slate-700" strokeWidth="1" />)}
      {items.map((_, i) => { const [ex, ey] = pt(i, 100); return <line key={i} x1={c} y1={c} x2={ex} y2={ey} className="stroke-gray-100 dark:stroke-slate-800" />; })}
      <polygon points={poly} fill="#378ADD33" stroke="#378ADD" strokeWidth="2" />
      {items.map((it, i) => {
        const [lx, ly] = pt(i, 122);
        return <text key={it.label} x={lx} y={ly} textAnchor="middle" fontSize="9" className="fill-gray-500">{it.label.length > 14 ? `${it.label.slice(0, 13)}…` : it.label}</text>;
      })}
    </svg>
  );
}
