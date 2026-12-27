'use client';

// app/(app)/essay/taslaklar/page.tsx — Taslaklarım. Mobil karşılığı: mobile/src/app/(app)/essay-drafts.tsx
import { useState } from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { essayApi } from '@/lib/api';
import { fill } from '@/lib/essayStrings';
import { CARD, Heading, Loading, LoadError, Note, useEssayT } from '@/components/essay/common';

export default function EssayDraftsPage() {
  const t = useEssayT();
  const [failed, setFailed] = useState(false);
  const q = useQuery({ queryKey: ['essay-drafts'], queryFn: essayApi.drafts, refetchOnMount: 'always' });
  const templates = useQuery({ queryKey: ['essay-templates'], queryFn: essayApi.templates });

  const remove = (id: string) => {
    if (!window.confirm(t.delConfirm)) return;
    setFailed(false);
    essayApi.deleteDraft(id).then(() => q.refetch()).catch(() => setFailed(true));
  };

  return (
    <div className="mx-auto max-w-2xl p-4 sm:p-6">
      <Heading title={t.myDrafts} />
      {failed && <p role="alert" className="mb-2 text-sm text-red-600">{t.saveError}</p>}
      {q.isLoading ? (
        <Loading />
      ) : q.isError ? (
        <LoadError onRetry={() => q.refetch()} />
      ) : !q.data?.length ? (
        <Note text={t.noDrafts} />
      ) : (
        <div className="flex flex-col gap-2">
          {q.data.map((d) => {
            const target = templates.data?.find((x) => x.slug === d.template_slug)?.word_target;
            return (
              <div key={d.id} className={`${CARD} flex items-center gap-2`}>
                <Link href={`/essay/yaz?template=${d.template_slug ?? ''}&draft=${d.id}`} className="min-w-0 flex-1">
                  <span className="block truncate font-bold text-gray-900 dark:text-white">{d.title || t.untitled}</span>
                  <span className="block text-xs text-gray-400">
                    {new Date(d.updated_at).toLocaleDateString()}{target ? ` · ${fill(t.wordsN, { n: d.word_count, t: target })}` : ''}
                  </span>
                </Link>
                <button type="button" onClick={() => remove(d.id)} className="min-h-11 min-w-11 text-[13px] font-bold text-red-600">{t.del}</button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
