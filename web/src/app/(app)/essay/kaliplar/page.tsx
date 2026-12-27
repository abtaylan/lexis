'use client';

// app/(app)/essay/kaliplar/page.tsx — Kalıp Kütüphanesi (tasarım D4).
// Mobil karşılığı: mobile/src/app/(app)/essay-phrases.tsx
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { essayApi } from '@/lib/api';
import { CATEGORIES, categoryColor, type EssayCategory, type EssayFormality } from '@/lib/essayTypes';
import { CARD, CAT_KEY, Chip, Heading, Loading, LoadError, Note, useEssayT } from '@/components/essay/common';

export default function EssayPhrasesPage() {
  const t = useEssayT();
  const [cat, setCat] = useState<EssayCategory>('opening');
  const [formality, setFormality] = useState<EssayFormality | null>(null);
  const q = useQuery({ queryKey: ['essay-phrases'], queryFn: essayApi.phrases });
  const list = (q.data ?? []).filter((p) => p.category === cat && (!formality || p.formality === formality));
  const k = categoryColor(cat);

  return (
    <div className="mx-auto max-w-4xl p-4 sm:p-6">
      <Heading title={t.phraseLib} />
      <div className="flex flex-wrap gap-1.5">
        {CATEGORIES.map((x) => (
          <Chip key={x} label={t[CAT_KEY[x]]} active={cat === x} bg={categoryColor(x).bg} ink={categoryColor(x).ink} onClick={() => setCat(x)} />
        ))}
      </div>
      <div className="mt-2 flex flex-wrap gap-1.5">
        {([[null, t.all], ['formal', t.formal], ['neutral', t.neutral], ['business', t.business]] as const).map(([v, label]) => (
          <Chip key={label} label={label} active={formality === v} bg="#E4E9FF" ink="#1E2F8A" onClick={() => setFormality(v)} />
        ))}
      </div>
      {q.isLoading ? (
        <Loading />
      ) : q.isError ? (
        <LoadError onRetry={() => q.refetch()} />
      ) : !list.length ? (
        <Note text={q.data?.length ? '—' : t.soon} />
      ) : (
        <div className="mt-4 grid gap-2 sm:grid-cols-2">
          {list.map((p) => (
            <div key={p.id} className={`${CARD} border-l-[6px]`} style={{ borderLeftColor: k.line }}>
              <p className="font-extrabold text-gray-900 dark:text-white">{p.text}</p>
              <p className="text-sm text-gray-500 dark:text-slate-400">{p.meaning_tr}</p>
              <p className="mt-1 text-sm italic text-gray-800 dark:text-slate-200">{p.example}</p>
              {p.tip_tr && <p className="mt-1 text-xs text-gray-400">💡 {p.tip_tr}</p>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
