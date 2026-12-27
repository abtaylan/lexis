'use client';

// app/(app)/essay/sablonlar/page.tsx — Taslak seçimi (tasarım D2).
// Mobil karşılığı: mobile/src/app/(app)/essay-templates.tsx
import { useState } from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { essayApi } from '@/lib/api';
import { CATEGORY_COLORS, TRACK_CATEGORY, categoryColor } from '@/lib/essayTypes';
import { BTN_PRIMARY, CARD, Chip, Heading, Loading, LoadError, Note, useEssayT } from '@/components/essay/common';

export default function EssayTemplatesPage() {
  const t = useEssayT();
  const [track, setTrack] = useState<string | null>(null);
  const tracks = useQuery({ queryKey: ['essay-tracks'], queryFn: essayApi.tracks });
  const q = useQuery({ queryKey: ['essay-templates'], queryFn: essayApi.templates });
  const list = (q.data ?? []).filter((x) => !track || x.track_slug === track);

  return (
    <div className="mx-auto max-w-4xl p-4 sm:p-6">
      <Heading title={t.templates} />
      <div className="flex flex-wrap gap-2">
        <Chip label={t.all} active={!track} bg="#E4E9FF" ink="#1E2F8A" onClick={() => setTrack(null)} />
        {(tracks.data?.tracks ?? []).map((tr) => {
          const k = CATEGORY_COLORS[TRACK_CATEGORY[tr.slug] ?? 'transition'];
          return <Chip key={tr.slug} label={tr.name_tr} active={track === tr.slug} bg={k.bg} ink={k.ink} onClick={() => setTrack(tr.slug)} />;
        })}
      </div>
      {q.isLoading ? (
        <Loading />
      ) : q.isError ? (
        <LoadError onRetry={() => q.refetch()} />
      ) : !list.length ? (
        <Note text={t.soon} />
      ) : (
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {list.map((tpl) => (
            <div key={tpl.id} className={`${CARD} flex flex-col gap-2`}>
              <h2 className="font-extrabold text-gray-900 dark:text-white">{tpl.title_tr}</h2>
              <p className="text-[13px] text-gray-500 dark:text-slate-400">{tpl.description_tr}</p>
              {tpl.blocks.map((b) => {
                const k = categoryColor(b.color);
                return (
                  <div key={b.key} className="rounded-lg px-3 py-1.5 text-[13px] font-bold" style={{ backgroundColor: k.bg, color: k.ink }}>
                    {b.name_tr}
                  </div>
                );
              })}
              <Link href={`/essay/yaz?template=${tpl.slug}`} className={`${BTN_PRIMARY} mt-auto text-center`}>{t.startTemplate}</Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
