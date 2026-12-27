'use client';

// app/(app)/essay/page.tsx — Yazma Atölyesi ana sayfası (tasarım D1).
// Mobil karşılığı: mobile/src/app/(app)/essay-home.tsx
import { useState } from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { essayApi } from '@/lib/api';
import { fill } from '@/lib/essayStrings';
import { CATEGORY_COLORS, TRACK_CATEGORY } from '@/lib/essayTypes';
import { CARD, Heading, Loading, LoadError, Note, useEssayT } from '@/components/essay/common';

export default function EssayHomePage() {
  const t = useEssayT();
  const [openTrack, setOpenTrack] = useState<string | null>(null);
  const tracks = useQuery({ queryKey: ['essay-tracks'], queryFn: essayApi.tracks, refetchOnMount: 'always' });
  const available = !!tracks.data?.available;
  const lessons = useQuery({ queryKey: ['essay-lessons'], queryFn: () => essayApi.lessons(), enabled: available, refetchOnMount: 'always' });
  const next = lessons.data?.find((l) => l.slug === tracks.data?.continue_lesson_slug);

  return (
    <div className="mx-auto max-w-2xl p-4 sm:p-6">
      <Heading title={t.title} subtitle={t.subtitle} />
      {tracks.isLoading ? (
        <Loading />
      ) : tracks.isError ? (
        <LoadError onRetry={() => tracks.refetch()} />
      ) : !available ? (
        <Note text={t.soon} />
      ) : (
        <div className="flex flex-col gap-3">
          {next && (
            <Link href={`/essay/${next.slug}`} className="block rounded-2xl bg-[#3B5BDB] p-4 text-white">
              <span className="block text-xs font-extrabold">{t.continueLesson}</span>
              <span className="mt-1 block text-lg font-extrabold">{next.title_tr}</span>
              <span className="mt-3 block h-1.5 rounded-full bg-white/30">
                <span className="block h-1.5 rounded-full bg-white" style={{ width: `${(next.step / 4) * 100}%` }} />
              </span>
            </Link>
          )}
          <div className="grid gap-3 sm:grid-cols-2">
            {(tracks.data?.tracks ?? []).map((track) => {
              const k = CATEGORY_COLORS[TRACK_CATEGORY[track.slug] ?? 'transition'];
              return (
                <button
                  key={track.id}
                  type="button"
                  aria-expanded={openTrack === track.slug}
                  onClick={() => setOpenTrack(openTrack === track.slug ? null : track.slug)}
                  className="rounded-2xl border-2 p-4 text-left"
                  style={{ backgroundColor: k.bg, color: k.ink, borderColor: openTrack === track.slug ? k.ink : 'transparent' }}
                >
                  <span className="block font-extrabold">{track.name_tr}</span>
                  <span className="mt-1 block text-[13px]">
                    {track.lesson_count ? fill(t.lessonsN, { done: track.completed_count, n: track.lesson_count }) : t.noLessons}
                  </span>
                </button>
              );
            })}
          </div>
          {openTrack && lessons.isLoading && <Loading />}
          {(lessons.data ?? [])
            .filter((l) => l.track_slug === openTrack)
            .sort((a, b) => a.sort_order - b.sort_order)
            .map((l) => (
              <Link key={l.id} href={`/essay/${l.slug}`} className={`${CARD} block border-l-4`} style={{ borderLeftColor: CATEGORY_COLORS[TRACK_CATEGORY[l.track_slug] ?? 'transition'].line }}>
                <span className="block font-bold text-gray-900 dark:text-white">{l.completed ? '✓ ' : ''}{l.title_tr}</span>
                <span className="mt-0.5 block text-[13px] text-gray-500 dark:text-slate-400">{l.summary_tr}</span>
              </Link>
            ))}
          {([
            [t.templates, '/essay/sablonlar'],
            [t.phraseLib, '/essay/kaliplar'],
            [t.myDrafts, '/essay/taslaklar'],
          ] as const).map(([label, href]) => (
            <Link key={href} href={href} className={`${CARD} flex justify-between font-bold text-gray-900 dark:text-white`}>
              <span>{label}</span>
              <span className="text-gray-400">›</span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
