'use client';

// app/(app)/essay/page.tsx — Yazma Atölyesi ana sayfası (Hazırlık Yazma Yolu).
// Mobil karşılığı: mobile/src/app/(app)/essay-home.tsx
import { useState } from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { essayApi } from '@/lib/api';
import { fill } from '@/lib/essayStrings';
import { CATEGORY_COLORS, TRACK_CATEGORY, type EssayLessonSummary } from '@/lib/essayTypes';
import { STAGES, extraT, pathPosition, pathResume, pathT } from '@/lib/essayPath';
import { useLocale } from '@/lib/i18n';
import { CARD, Loading, LoadError, Note, useEssayT } from '@/components/essay/common';

export default function EssayHomePage() {
  const t = useEssayT();
  const { uiLocale } = useLocale();
  const p = pathT(uiLocale);
  const x = extraT(uiLocale);
  const [trackSel, setTrack] = useState('exam');
  const [stageSel, setStage] = useState<string | null>(null);
  const tracks = useQuery({ queryKey: ['essay-tracks'], queryFn: essayApi.tracks, refetchOnMount: 'always' });
  const available = !!tracks.data?.available;
  const lessons = useQuery({ queryKey: ['essay-lessons'], queryFn: () => essayApi.lessons(), enabled: available, refetchOnMount: 'always' });
  const all = lessons.data ?? [];
  const bySlug = new Map(all.map((l) => [l.slug, l]));
  const next = pathResume(all);
  const pos = next ? pathPosition(next.slug) : null;
  const stageKey = stageSel ?? (pos ? STAGES[pos.s - 1].key : STAGES[0].key);
  const stageIndex = Math.max(0, STAGES.findIndex((s) => s.key === stageKey));
  const stage = STAGES[stageIndex];
  const trackList = tracks.data?.tracks ?? [];
  const isPath = trackSel === 'exam';
  const color = isPath ? stage.color : CATEGORY_COLORS[TRACK_CATEGORY[trackSel] ?? 'transition'].line;
  const items = isPath
    ? stage.slugs.map((s) => bySlug.get(s)).filter((l): l is EssayLessonSummary => !!l)
    : all.filter((l) => l.track_slug === trackSel).sort((a, b) => a.sort_order - b.sort_order);
  const done = items.filter((l) => l.completed).length;
  const doing = items.filter((l) => !l.completed && l.step > 1).length;
  const pathItems = STAGES.flatMap((s) => s.slugs).map((s) => bySlug.get(s)).filter((l): l is EssayLessonSummary => !!l);
  const pill = (on: boolean) => `rounded-full px-4 py-2 text-sm font-bold transition-all ${on ? 'bg-[#378ADD] text-white shadow-sm' : 'bg-gray-100 text-gray-600 dark:bg-slate-800 dark:text-slate-300'}`;

  if (tracks.isLoading || (available && lessons.isLoading)) return <div className="mx-auto max-w-4xl p-4 sm:p-6"><Loading /></div>;
  if (tracks.isError || lessons.isError) return <div className="mx-auto max-w-4xl p-4 sm:p-6"><LoadError onRetry={() => { tracks.refetch(); lessons.refetch(); }} /></div>;
  if (!available) return <div className="mx-auto max-w-4xl p-4 sm:p-6"><Note text={t.soon} /></div>;

  return (
    <div className="mx-auto max-w-4xl p-4 sm:p-6">
      <div className="rounded-3xl bg-gradient-to-br from-[#0B1330] via-[#16214d] to-[#2a2370] p-6 text-white shadow-lg">
        <p className="text-xs font-semibold uppercase tracking-widest text-white/50">{p.path}</p>
        <h1 className="mt-1 text-2xl font-extrabold sm:text-3xl">{t.title}</h1>
        <p className="mt-2 max-w-2xl text-sm text-white/70">{p.how}</p>
        <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {[[`${pathItems.length}`, x.lessons], [`${STAGES.length}`, x.stages], [`${pathItems.filter((l) => l.completed).length}`, x.done], ['B1–C1', x.level]].map(([v, l]) => (
            <div key={l} className="rounded-xl bg-white/10 px-3 py-2.5 text-center"><p className="text-xl font-extrabold">{v}</p><p className="text-[10px] uppercase tracking-wide text-white/60">{l}</p></div>
          ))}
        </div>
        {next && pos && (
          <Link href={`/essay/${next.slug}`} className="mt-3 flex items-center justify-between gap-3 rounded-xl bg-white px-4 py-3 text-[#1E2F8A]">
            <span>
              <span className="block text-[11px] font-extrabold uppercase opacity-70">{p.next} · {fill(p.at, pos)}</span>
              <span className="block text-base font-extrabold">{next.title_tr}</span>
            </span>
            <span className="shrink-0 rounded-xl bg-gradient-to-r from-[#4C6FFF] to-[#7B5CFA] px-4 py-2 text-xs font-bold text-white">{next.step > 1 ? p.cont : p.start} →</span>
          </Link>
        )}
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {trackList.map((tr) => (
          <button key={tr.id} type="button" aria-pressed={trackSel === tr.slug} onClick={() => setTrack(tr.slug)} className={pill(trackSel === tr.slug)}>
            {tr.slug === 'exam' ? p.path : tr.name_tr}
          </button>
        ))}
      </div>

      {isPath && (
        <div className="mt-4 grid grid-cols-5 gap-1.5 rounded-2xl bg-gray-100 p-1.5 dark:bg-slate-800">
          {STAGES.map((s, i) => (
            <button key={s.key} type="button" aria-pressed={s.key === stage.key} onClick={() => setStage(s.key)}
              className={`flex flex-col items-center gap-1 rounded-xl px-1 py-2 text-xs font-bold transition-all ${s.key === stage.key ? 'bg-white text-[#378ADD] shadow-sm dark:bg-slate-900' : 'text-gray-500'}`}>
              <span className="flex h-6 w-6 items-center justify-center rounded-full text-[11px] text-white" style={{ background: s.color }}>{i + 1}</span>
              <span className="text-center leading-tight">{p[s.title]}</span>
            </button>
          ))}
        </div>
      )}
      {isPath && <p className="mt-2 text-center text-[13px] text-gray-500 dark:text-slate-400">{p[stage.desc]}</p>}

      <div className="mt-4 grid grid-cols-3 gap-3">
        {([[<>{items.length}</>, x.lessons, ''], [<>{doing}</>, x.doing, ''], [<>{done}<span className="text-sm font-semibold text-gray-400">/{items.length}</span></>, x.done, 'text-emerald-600']] as const).map(([v, l, c]) => (
          <div key={l} className="rounded-2xl border border-gray-100 bg-white p-3 text-center shadow-sm dark:border-slate-800 dark:bg-slate-900"><p className={`text-xl font-extrabold ${c}`}>{v}</p><p className="text-[11px] text-gray-400">{l}</p></div>
        ))}
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((l, n) => {
          const hues = ['#378ADD', '#7B5CFA', '#10B981', '#F59E0B', '#EF4444', '#06B6D4', '#EC4899', '#84CC16', '#0EA5E9'];
          const badge = l.completed ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300' : 'bg-blue-50 text-[#378ADD] dark:bg-blue-500/10';
          return (
            <div key={l.id} className="flex flex-col rounded-2xl border border-gray-100 bg-white p-4 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-start justify-between">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl text-xl font-extrabold text-white" style={{ background: l.completed ? color : hues[n % hues.length] }}>{l.completed ? '✓' : n + 1}</span>
                <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${badge}`}>{l.completed ? x.done : l.step > 1 ? x.doing : x.fresh}</span>
              </div>
              <p className="mt-3 font-bold text-gray-900 dark:text-white">{l.title_tr}</p>
              <p className="flex-1 text-xs text-gray-400">{l.summary_tr} · {l.level.toUpperCase()}</p>
              <div className="mt-3 flex gap-2">
                <Link href={`/essay/${l.slug}?part=practice`} className="flex-1 rounded-xl bg-blue-50 py-2.5 text-center text-xs font-bold text-[#378ADD] hover:bg-blue-100 dark:bg-blue-500/10">{x.practice}</Link>
                <Link href={`/essay/${l.slug}`} className="flex-1 rounded-xl bg-gradient-to-r from-[#4C6FFF] to-[#7B5CFA] py-2.5 text-center text-xs font-bold text-white">{x.open}</Link>
              </div>
            </div>
          );
        })}
      </div>

      <h2 className="mt-8 text-sm font-extrabold text-gray-900 dark:text-white">{p.tools}</h2>
      <div className="mt-2 grid grid-cols-3 gap-3">
        {([[t.templates, '/essay/sablonlar'], [t.phraseLib, '/essay/kaliplar'], [t.myDrafts, '/essay/taslaklar']] as const).map(([label, href]) => (
          <Link key={href} href={href} className={`${CARD} flex items-center justify-center text-center text-[13px] font-bold text-gray-900 dark:text-white`}>{label}</Link>
        ))}
      </div>
    </div>
  );
}
