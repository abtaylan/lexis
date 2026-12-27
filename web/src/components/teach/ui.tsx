'use client';

// components/teach/ui.tsx — Lexis Teach ekranlarının ortak parçaları (27 Aralık 2026).
import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { useLocale } from '@/lib/i18n';
import { teachT } from '@/lib/teachStrings';
import { getErrorMessage } from '@/lib/errors';

export function useTeachT() {
  const { locale } = useLocale();
  return { t: teachT(locale), locale };
}

export function useLoad<T>(fn: () => Promise<T>, fallback: string) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState('');
  const reload = useCallback(() => {
    fn()
      .then((d) => { setData(d); setError(''); })
      .catch((e: unknown) => setError(getErrorMessage(e, fallback)));
  }, [fn, fallback]);
  useEffect(() => { reload(); }, [reload]);
  return { data, error, reload };
}

export const fmtDate = (iso: string | null | undefined, locale: string) =>
  iso ? new Date(iso).toLocaleDateString(locale, { day: 'numeric', month: 'short', year: 'numeric' }) : '—';

export const fieldClass =
  'w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#3B5BDB] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100';
export const primaryBtn =
  'inline-flex items-center justify-center rounded-xl bg-[#3B5BDB] px-4 py-2 text-sm font-semibold text-white hover:bg-[#2f4ac0] disabled:opacity-50';
export const ghostBtn =
  'inline-flex items-center justify-center rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800';

export function Panel({ title, action, children }: { title?: string; action?: ReactNode; children: ReactNode }) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
      {(title || action) && (
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-bold text-slate-800 dark:text-slate-100">{title}</h2>
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

export function Kpi({ label, value, bg, color }: { label: string; value: ReactNode; bg: string; color: string }) {
  return (
    <div className="rounded-2xl p-4" style={{ background: bg }}>
      <p className="text-xs font-semibold text-slate-600">{label}</p>
      <p className="mt-1 text-3xl font-extrabold" style={{ color }}>{value}</p>
    </div>
  );
}

export const Note = ({ children }: { children: ReactNode }) => <p className="py-6 text-center text-sm text-slate-400">{children}</p>;
export const ErrorNote = ({ children }: { children: ReactNode }) =>
  children ? <p className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-600 dark:bg-red-500/10 dark:text-red-400">{children}</p> : null;

export function Progress({ value, color = '#3B5BDB' }: { value: number; color?: string }) {
  return (
    <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
      <div className="h-full rounded-full" style={{ width: `${Math.min(100, Math.max(0, value))}%`, background: color }} />
    </div>
  );
}
