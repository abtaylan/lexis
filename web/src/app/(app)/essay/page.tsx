'use client';

// app/(app)/essay/page.tsx — Yazma Atölyesi ana sayfası (Hazırlık Yazma Yolu).
// Mobil karşılığı: mobile/src/app/(app)/essay-home.tsx
import { useState } from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { essayApi } from '@/lib/api';
import { fill } from '@/lib/essayStrings';
import { CATEGORY_COLORS, TRACK_CATEGORY, type EssayLessonSummary } from '@/lib/essayTypes';
import { STAGES, pathPosition, pathResume, pathT } from '@/lib/essayPath';
import { useLocale } from '@/lib/i18n';
import { CARD, Heading, Loading, LoadError, Note, useEssayT } from '@/components/essay/common';

export default function EssayHomePage() {
  const t = useEssayT();
  const { uiLocale } = useLocale();
  const p = pathT(uiLocale);
  const [open, setOpen] = useState<string | null>(null);
  const tracks = useQuery({ queryKey: ['essay-tracks'], queryFn: essayApi.tracks, refetchOnMount: 'always' });
  const available = !!tracks.data?.available;
  const lessons = useQuery({ queryKey: ['essay-lessons'], queryFn: () => essayApi.lessons(), enabled: available, refetchOnMount: 'always' });
  const all = lessons.data ?? [];
  const bySlug = new Map(all.map((l) => [l.slug, l]));
  const next = pathResume(all);
  const pos = next ? pathPosition(next.slug) : null;
  const openKey = open ?? (pos ? STAGES[pos.s - 1].key : STAGES[0].key);
  const others = (tracks.data?.tracks ?? []).filter((x) => x.slug !== 'exam');

  const row = (l: EssayLessonSummary, label: string, color: string) => (
    <Link key={l.id} href={`/essay/${l.slug}`} className="flex min-h-11 items-start gap-3 rounded-xl px-2 py-2 hover:bg-gray-50 dark:hover:bg-slate-800">
      <span
        className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 text-xs font-extrabold"
        style={l.completed ? { backgroundColor: color, borderColor: color, color: '#FFFFFF' } : { borderColor: color, color }}
      >
        {l.completed ? '✓' : label}
      </span>
      <span className="flex-1">
        <span className="block text-sm font-bold text-gray-900 dark:text-white">{l.title_tr}</span>
        <span className="block text-[13px] text-gray-500 dark:text-slate-400">{l.summary_tr}</span>
      </span>
    </Link>
  );

  return (
    <div className="mx-auto max-w-2xl p-4 sm:p-6">
      <Heading title={t.title} subtitle={p.how} />
      {tracks.isLoading || (available && lessons.isLoading) ? (
        <Loading />
      ) : tracks.isError || lessons.isError ? (
        <LoadError onRetry={() => { tracks.refetch(); lessons.refetch(); }} />
      ) : !available ? (
        <Note text={t.soon} />
      ) : (
        <div className="flex flex-col gap-3">
          {next && pos && (
            <Link href={`/essay/${next.slug}`} className="block rounded-2xl bg-[#3B5BDB] p-5 text-white">
              <span className="block text-xs font-extrabold opacity-80">{p.next} · {fill(p.at, pos)}</span>
              <span className="mt-1 block text-xl font-extrabold">{next.title_tr}</span>
              <span className="mt-1 block text-[13px] opacity-90">{next.summary_tr}</span>
              <span className="mt-4 inline-block rounded-xl bg-white px-4 py-2.5 text-sm font-extrabold text-[#1E2F8A]">{next.step > 1 ? p.cont : p.start} →</span>
            </Link>
          )}

          <h2 className="mt-3 text-sm font-extrabold text-gray-900 dark:text-white">{p.path}</h2>
          <ol className="flex flex-col gap-2">
            {STAGES.map((stage, i) => {
              const items = stage.slugs.map((s) => bySlug.get(s)).filter((l): l is EssayLessonSummary => !!l);
              const done = items.filter((l) => l.completed).length;
              const isOpen = openKey === stage.key;
              return (
                <li key={stage.key} className={CARD}>
                  <button type="button" aria-expanded={isOpen} onClick={() => setOpen(isOpen ? '' : stage.key)} className="flex w-full items-center gap-3 text-left">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-base font-extrabold text-white" style={{ backgroundColor: stage.color }}>{i + 1}</span>
                    <span className="flex-1">
                      <span className="block font-extrabold text-gray-900 dark:text-white">{p[stage.title]}</span>
                      <span className="block text-[13px] text-gray-500 dark:text-slate-400">{p[stage.desc]}</span>
                      <span className="mt-1.5 block h-1.5 rounded-full bg-gray-100 dark:bg-slate-800">
                        <span className="block h-1.5 rounded-full" style={{ width: `${items.length ? (done / items.length) * 100 : 0}%`, backgroundColor: stage.color }} />
                      </span>
                    </span>
                    <span className="text-xs font-bold text-gray-400">{done}/{items.length}</span>
                  </button>
                  {isOpen && <div className="mt-3 flex flex-col border-t border-gray-100 pt-2 dark:border-slate-800">{items.map((l, n) => row(l, String(n + 1), stage.color))}</div>}
                </li>
              );
            })}
          </ol>

          <h2 className="mt-3 text-sm font-extrabold text-gray-900 dark:text-white">{p.tools}</h2>
          <div className="grid grid-cols-3 gap-2">
            {([
              [t.templates, '/essay/sablonlar'],
              [t.phraseLib, '/essay/kaliplar'],
              [t.myDrafts, '/essay/taslaklar'],
            ] as const).map(([label, href]) => (
              <Link key={href} href={href} className={`${CARD} flex items-center justify-center text-center text-[13px] font-bold text-gray-900 dark:text-white`}>{label}</Link>
            ))}
          </div>

          <h2 className="mt-3 text-sm font-extrabold text-gray-900 dark:text-white">{p.others}</h2>
          {others.map((track) => {
            const k = CATEGORY_COLORS[TRACK_CATEGORY[track.slug] ?? 'transition'];
            const isOpen = openKey === track.slug;
            const items = all.filter((l) => l.track_slug === track.slug).sort((a, b) => a.sort_order - b.sort_order);
            return (
              <div key={track.id} className={CARD}>
                <button type="button" aria-expanded={isOpen} onClick={() => setOpen(isOpen ? '' : track.slug)} className="flex min-h-8 w-full items-center gap-3 text-left">
                  <span className="h-3 w-3 shrink-0 rounded-full" style={{ backgroundColor: k.line }} />
                  <span className="flex-1 font-bold text-gray-900 dark:text-white">{track.name_tr}</span>
                  <span className="text-xs font-bold text-gray-400">{track.completed_count}/{track.lesson_count}</span>
                </button>
                {isOpen && <div className="mt-2 flex flex-col">{items.map((l, n) => row(l, String(n + 1), k.line))}</div>}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
