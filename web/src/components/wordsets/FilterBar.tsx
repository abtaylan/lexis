'use client';

// components/wordsets/FilterBar.tsx — liste sayfaları için ortak arama + filtre + sıralama çubuğu ve "Daha fazla göster" (31 Aralık 2026).
// Kelime Setlerim, Kalıplar (Collocations) ve Makale Çalışması "Önceki çalışmalarım" aynı çubuğu kullanır.
import { Search, X } from 'lucide-react';

export type FOption = { key: string; label: string };
export type FSelect = { label: string; value: string; onChange: (v: string) => void; options: FOption[] };

const SEL = 'rounded-xl border border-gray-200 bg-white px-3 py-2 text-xs font-bold text-gray-700 focus:border-[#378ADD] focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200';

export function FilterBar({ q, onQ, placeholder, chips, selects, shown, total, unit, onReset }: {
  q: string; onQ: (v: string) => void; placeholder: string;
  chips?: { value: string; onChange: (v: string) => void; options: (FOption & { count?: number })[] };
  selects?: FSelect[]; shown: number; total: number; unit: string; onReset?: () => void;
}) {
  const active = !!q.trim() || (chips && chips.value !== chips.options[0]?.key) || (selects ?? []).some((s) => s.value !== s.options[0]?.key);
  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-3 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative min-w-[200px] flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <input value={q} onChange={(e) => onQ(e.target.value)} placeholder={placeholder}
            className="w-full rounded-xl border border-gray-200 bg-white py-2 pl-9 pr-8 text-sm text-gray-900 placeholder:text-gray-400 focus:border-[#378ADD] focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white" />
          {q ? <button type="button" aria-label="Temizle" onClick={() => onQ('')} className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700"><X className="h-4 w-4" /></button> : null}
        </div>
        {(selects ?? []).map((s) => (
          <select key={s.label} aria-label={s.label} value={s.value} onChange={(e) => s.onChange(e.target.value)} className={SEL}>
            {s.options.map((o) => <option key={o.key} value={o.key}>{s.label}: {o.label}</option>)}
          </select>
        ))}
      </div>
      {chips ? (
        <div className="mt-2 flex flex-wrap gap-1.5">
          {chips.options.map((o) => (
            <button key={o.key} type="button" onClick={() => chips.onChange(o.key)}
              className={`rounded-full px-3 py-1.5 text-xs font-bold transition-colors ${chips.value === o.key ? 'bg-gradient-to-r from-[#4C6FFF] to-[#7B5CFA] text-white shadow-sm' : 'border border-gray-200 bg-white text-slate-600 hover:bg-gray-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'}`}>
              {o.label}{o.count !== undefined ? ` · ${o.count}` : ''}
            </button>
          ))}
        </div>
      ) : null}
      <div className="mt-2 flex items-center justify-between text-xs text-gray-500 dark:text-slate-400">
        <span><b className="text-gray-800 dark:text-white">{shown}</b> / {total} {unit} gösteriliyor</span>
        {active && onReset ? <button type="button" onClick={onReset} className="font-bold text-[#378ADD] hover:underline">Filtreleri temizle</button> : null}
      </div>
    </div>
  );
}

export function MoreButton({ shown, total, step, onMore, unit }: { shown: number; total: number; step: number; onMore: () => void; unit: string }) {
  if (shown >= total) return null;
  return (
    <div className="mt-4 text-center">
      <button type="button" onClick={onMore} className="rounded-2xl border-2 border-gray-200 px-5 py-2.5 text-sm font-extrabold text-gray-800 hover:border-[#378ADD] dark:border-slate-700 dark:text-white">
        Daha fazla göster (+{Math.min(step, total - shown)} {unit})
      </button>
    </div>
  );
}
