'use client';

// components/wordlab/WLPage.tsx — Kelime Atölyesi sayfalarının ortak çerçevesi (9 Aralık 2026).
// Mobil karşılığı: mobile/src/components/wordlab/WLShell.tsx. Geri çubuğu (app)/layout.tsx'ten gelir (üstte ayrı geri linki YOK).
import { Loader2 } from 'lucide-react';
import { useLocale } from '@/lib/i18n';
import { wordLabT } from '@/lib/wordLabStrings';

export const WL_CARD = 'rounded-2xl bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800 shadow-sm';
export const WL_BTN = 'rounded-2xl px-5 py-2.5 text-sm font-extrabold bg-[#378ADD] text-white hover:bg-[#2b74be] disabled:opacity-50 transition-colors';
export const WL_BTN_GHOST = 'rounded-2xl px-5 py-2.5 text-sm font-extrabold border-2 border-gray-200 dark:border-slate-700 text-gray-800 dark:text-white hover:border-[#378ADD]';

export function WLPage({ title, sub, loading, error, onRetry, empty, children }: {
  title: string; sub: string; loading?: boolean; error?: boolean; onRetry?: () => void; empty?: boolean; children?: React.ReactNode;
}) {
  const { locale } = useLocale();
  const s = wordLabT(locale);
  return (
    <div className="mx-auto max-w-2xl p-4 sm:p-6">
      <p className="text-[11px] font-extrabold uppercase tracking-wide text-[#378ADD]">{s.group}</p>
      <h1 className="mt-0.5 text-2xl font-extrabold text-gray-900 dark:text-white">{title}</h1>
      <p className="mb-5 mt-1 text-sm text-gray-500 dark:text-slate-400">{sub}</p>
      {loading ? (
        <div className="flex justify-center py-16"><Loader2 className="animate-spin text-[#378ADD]" /></div>
      ) : error ? (
        <div className="py-10 text-center">
          <p className="mb-3 text-gray-500">{s.err}</p>
          <button className={WL_BTN} onClick={onRetry}>{s.retry}</button>
        </div>
      ) : empty ? (
        <div className="py-10 text-center">
          <p className="font-bold text-gray-900 dark:text-white">{s.empty}</p>
          <p className="text-sm text-gray-500">{s.emptyHint}</p>
        </div>
      ) : children}
    </div>
  );
}
