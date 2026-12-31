'use client';

// components/wordsets/WSUI.tsx — "Kelime Setlerim" ortak arayüz parçaları (24 Aralık 2026).
// Mobil karşılığı: mobile/src/components/wordsets/ws.tsx. Geri çubuğu (app)/layout.tsx'ten gelir (üstte ayrı geri linki YOK).
// Çocuk modunda sayfalar KidShell'in koyu çocuk paletiyle açılır (dark: sınıfları); paylaşım/kod özellikleri çocuklara gösterilmez.
import { Loader2 } from 'lucide-react';
import { useLocale } from '@/lib/i18n';
import { wordLabT } from '@/lib/wordLabStrings';
import { wordSetT } from '@/lib/wordSetStrings';

export const WS_CARD = 'rounded-2xl bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800 shadow-sm';
export const WS_BTN = 'rounded-2xl px-5 py-2.5 text-sm font-extrabold bg-gradient-to-r from-[#4C6FFF] to-[#7B5CFA] text-white shadow-sm hover:opacity-90 disabled:opacity-50 transition-opacity';
export const WS_BTN_GHOST = 'rounded-2xl px-4 py-2 text-sm font-extrabold border-2 border-gray-200 dark:border-slate-700 text-gray-800 dark:text-white hover:border-[#378ADD] disabled:opacity-50';
export const WS_BTN_DANGER = 'rounded-2xl px-4 py-2 text-sm font-extrabold border-2 border-red-300 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10';
export const WS_INPUT = 'w-full rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-gray-900 dark:text-white placeholder:text-gray-400 focus:border-[#378ADD] focus:outline-none';

export const WS_LANGS: { code: string; label: string }[] = [
  { code: 'en', label: 'English' }, { code: 'tr', label: 'Türkçe' }, { code: 'ar', label: 'العربية' }, { code: 'ru', label: 'Русский' },
  { code: 'de', label: 'Deutsch' }, { code: 'fr', label: 'Français' }, { code: 'es', label: 'Español' }, { code: 'it', label: 'Italiano' },
  { code: 'ja', label: '日本語' }, { code: 'pt', label: 'Português' }, { code: 'nl', label: 'Nederlands' }, { code: 'ko', label: '한국어' }, { code: 'zh', label: '中文' },
];
export const langLabel = (code: string) => WS_LANGS.find((l) => l.code === code)?.label ?? code;

export function WSPage({ title, sub, loading, error, onRetry, stats, children }: {
  title: string; sub?: string; loading?: boolean; error?: boolean; onRetry?: () => void; stats?: [string | number, string][]; children?: React.ReactNode;
}) {
  const { locale } = useLocale();
  const s = wordSetT(locale);
  return (
    <div className="mx-auto max-w-4xl p-4 sm:p-6">
      <div className="relative mb-5 overflow-hidden rounded-3xl bg-gradient-to-br from-[#0B1330] via-[#16214d] to-[#2a2370] p-6 text-white shadow-lg">
        <p className="text-xs font-semibold uppercase tracking-widest text-white/50">Lexis · {wordLabT(locale).group}</p>
        <h1 className="mt-1 text-2xl font-extrabold sm:text-3xl">{title}</h1>
        {sub ? <p className="mt-2 max-w-2xl text-sm text-white/70">{sub}</p> : null}
        {stats && stats.length > 0 ? (
          <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {stats.map(([v, l]) => (
              <div key={l} className="rounded-xl bg-white/10 px-3 py-2.5 text-center"><p className="text-xl font-extrabold">{v}</p><p className="text-[10px] uppercase tracking-wide text-white/60">{l}</p></div>
            ))}
          </div>
        ) : null}
      </div>
      {loading ? (
        <div className="flex justify-center py-16"><Loader2 className="animate-spin text-[#378ADD]" /></div>
      ) : error ? (
        <div className="py-10 text-center">
          <p className="mb-3 text-gray-500">{s.err}</p>
          <button className={WS_BTN} onClick={onRetry}>{s.retry}</button>
        </div>
      ) : children}
    </div>
  );
}

export function WSLabel({ children }: { children: React.ReactNode }) {
  return <p className="mb-1.5 mt-5 text-xs font-extrabold uppercase tracking-wide text-gray-500 dark:text-slate-400">{children}</p>;
}

export function WSChip({ label, on, onClick }: { label: string; on?: boolean; onClick?: () => void }) {
  return (
    <button type="button" onClick={onClick}
      className={`mb-1.5 mr-1.5 rounded-full border px-3 py-1.5 text-[13px] font-bold ${on ? 'border-transparent bg-gradient-to-r from-[#4C6FFF] to-[#7B5CFA] text-white shadow-sm' : 'border-gray-200 bg-white text-gray-800 dark:border-slate-700 dark:bg-slate-900 dark:text-white'}`}>
      {label}
    </button>
  );
}

export function WSProgress({ value, total }: { value: number; total: number }) {
  const pct = total > 0 ? Math.min(100, Math.round((value / total) * 100)) : 0;
  return (
    <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-gray-100 dark:bg-slate-800">
      <div className="h-1.5 bg-emerald-500" style={{ width: `${pct}%` }} />
    </div>
  );
}

export function WSLangPicker({ value, onChange }: { value: string; onChange: (c: string) => void }) {
  return <div className="flex flex-wrap">{WS_LANGS.map((l) => <WSChip key={l.code} label={l.label} on={value === l.code} onClick={() => onChange(l.code)} />)}</div>;
}

// CSV/TSV/TXT dosyasını okuyup "terim<TAB>anlam<TAB>örnek" satırlarına çevirir (tırnaklı alanlar desteklenir).
function csvToText(raw: string): string {
  const text = raw.replace(/^\uFEFF/, '');
  const first = text.split(/\r?\n/, 1)[0] ?? '';
  const sep = first.includes('\t') ? '\t' : first.includes(';') && !first.includes(',') ? ';' : first.includes(',') ? ',' : null;
  if (!sep) return text;
  const rows: string[][] = [];
  let row: string[] = [], cell = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) {
      if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; }
      else if (c === '"') q = false;
      else cell += c;
    } else if (c === '"') q = true;
    else if (c === sep) { row.push(cell); cell = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++;
      row.push(cell); cell = '';
      if (row.some((x) => x.trim())) rows.push(row);
      row = [];
    } else cell += c;
  }
  row.push(cell);
  if (row.some((x) => x.trim())) rows.push(row);
  return rows.map((r) => r.map((x) => x.trim()).join('\t')).join('\n');
}

export function WSFileLoad({ label, onText }: { label: string; onText: (t: string) => void }) {
  return (
    <label className={`${WS_BTN_GHOST} inline-block cursor-pointer`}>
      {label}
      <input type="file" accept=".csv,.tsv,.txt,text/csv,text/plain" className="hidden"
        onChange={async (e) => {
          const f = e.target.files?.[0];
          e.target.value = '';
          if (f) onText(csvToText(await f.text()));
        }} />
    </label>
  );
}
