'use client';

// components/essay/common.tsx — Yazma Atölyesi sayfalarının ortak parçaları.
// Mobil karşılığı: mobile/src/components/essay/common.tsx
import type { ReactNode } from 'react';
import { Loader2 } from 'lucide-react';
import { useLocale } from '@/lib/i18n';
import { essayT } from '@/lib/essayStrings';
import { categoryColor, type EssayPhrase } from '@/lib/essayTypes';
import { findPhrases } from '@/lib/essayCheck';

export const CAT_KEY = { opening: 'catOpening', transition: 'catTransition', counter: 'catCounter', recommend: 'catRecommend', conclusion: 'catConclusion' } as const;
export const CARD = 'rounded-2xl border border-gray-100 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900';
export const BTN = 'min-h-11 rounded-xl px-4 py-2.5 text-sm font-bold transition-opacity hover:opacity-90 disabled:opacity-50';
export const BTN_PRIMARY = `${BTN} bg-[#4C6FFF] text-white`;
export const BTN_SOFT = `${BTN} bg-[#E4E9FF] text-[#1E2F8A]`;

export function useEssayT() {
  const { uiLocale } = useLocale();
  return essayT(uiLocale);
}

export function Heading({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <header className="mb-4">
      <h1 className="text-xl font-extrabold text-gray-900 dark:text-white">{title}</h1>
      {subtitle ? <p className="mt-1 text-sm leading-relaxed text-gray-500 dark:text-slate-400">{subtitle}</p> : null}
    </header>
  );
}

export function Loading() {
  return (
    <div className="flex justify-center py-16 text-gray-400">
      <Loader2 className="h-6 w-6 animate-spin" />
    </div>
  );
}

export function Note({ text }: { text: string }) {
  return <p className={`${CARD} mt-3 text-sm text-gray-500 dark:text-slate-400`}>{text}</p>;
}

export function LoadError({ onRetry }: { onRetry: () => void }) {
  const t = useEssayT();
  return (
    <div className="mt-4 flex flex-col gap-2">
      <Note text={t.error} />
      <button type="button" className={BTN_SOFT} onClick={onRetry}>{t.retry}</button>
    </div>
  );
}

export function Chip({ label, active, onClick, bg, ink }: { label: string; active?: boolean; onClick: () => void; bg: string; ink: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={!!active}
      className="min-h-11 rounded-full border-2 px-3.5 text-[13px] font-bold"
      style={{ backgroundColor: bg, color: ink, borderColor: active ? ink : 'transparent' }}
    >
      {label}
    </button>
  );
}

/** Metindeki kalıpları kendi renginde vurgular. */
export function PhraseText({ text, phrases, className = '' }: { text: string; phrases: EssayPhrase[]; className?: string }) {
  const parts: ReactNode[] = [];
  let last = 0;
  findPhrases(text, phrases).forEach((m, i) => {
    if (m.start > last) parts.push(text.slice(last, m.start));
    const k = categoryColor(m.category);
    parts.push(
      <mark key={i} className="rounded px-0.5 font-bold" style={{ backgroundColor: k.bg, color: k.ink }}>
        {text.slice(m.start, m.end)}
      </mark>,
    );
    last = m.end;
  });
  parts.push(text.slice(last));
  return <p className={`whitespace-pre-wrap text-[15px] leading-relaxed ${className}`}>{parts}</p>;
}

function inline(s: string) {
  return s.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g).map((p, i) => {
    if (p.startsWith('**')) return <strong key={i}>{p.slice(2, -2)}</strong>;
    if (p.length > 2 && p.startsWith('*') && p.endsWith('*')) return <em key={i}>{p.slice(1, -1)}</em>;
    return p;
  });
}

/** Ders metinleri için küçük markdown: paragraf, liste, kalın, italik. */
export function MiniMarkdown({ source }: { source: string }) {
  return (
    <div className="flex flex-col gap-1.5 text-[15px] leading-relaxed text-gray-800 dark:text-slate-200">
      {source.split('\n').filter((l) => l.trim()).map((line, i) => {
        const li = line.match(/^\s*(-|\d+\.)\s+(.*)$/);
        return li ? (
          <div key={i} className="flex gap-2">
            <span>{li[1] === '-' ? '•' : li[1]}</span>
            <span className="flex-1">{inline(li[2])}</span>
          </div>
        ) : (
          <p key={i}>{inline(line)}</p>
        );
      })}
    </div>
  );
}
