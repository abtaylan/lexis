'use client';

// app/(app)/word-lab/plans/[id]/page.tsx — bir Çalışma Planı: içindeki setler. Mobil: mobile/src/app/(app)/word-set-plan.tsx
import { useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useLocale } from '@/lib/i18n';
import { fmtWS, wordSetT } from '@/lib/wordSetStrings';
import { wordSetsApi } from '@/lib/wordSetsApi';
import { WSLabel, WSPage, WSProgress, WS_BTN, WS_BTN_DANGER, WS_BTN_GHOST, WS_CARD, WS_INPUT, langLabel } from '@/components/wordsets/WSUI';

export default function WordSetPlanPage() {
  const { locale } = useLocale();
  const s = wordSetT(locale);
  const router = useRouter();
  const qc = useQueryClient();
  const { id } = useParams<{ id: string }>();
  const q = useQuery({ queryKey: ['ws-list'], queryFn: wordSetsApi.list });
  const plan = q.data?.plans.find((p) => p.id === id);
  const sets = (q.data?.sets ?? []).filter((x) => x.plan_id === id);
  const loose = (q.data?.sets ?? []).filter((x) => !x.plan_id);
  const [name, setName] = useState('');
  const [editing, setEditing] = useState(false);
  const [moving, setMoving] = useState(false);
  const refresh = () => qc.invalidateQueries({ queryKey: ['ws-list'] });
  const rename = useMutation({ mutationFn: () => wordSetsApi.renamePlan(id, name.trim()), onSuccess: () => { setEditing(false); refresh(); } });
  const remove = useMutation({ mutationFn: () => wordSetsApi.removePlan(id), onSuccess: () => { refresh(); router.replace('/word-lab/sets'); } });
  const move = useMutation({ mutationFn: (setId: string) => wordSetsApi.patch(setId, { plan_id: id }), onSuccess: refresh });

  return (
    <WSPage title={plan?.name ?? s.plans} sub={plan ? fmtWS(s.usage, { s: plan.set_count, c: plan.count }) : undefined} loading={q.isLoading} error={q.isError} onRetry={() => q.refetch()}>
      <div className="space-y-2">
        <div className="flex flex-wrap gap-2">
          <Link href={`/word-lab/sets/new?plan=${id}`} className={WS_BTN}>+ {s.newSet}</Link>
          {loose.length > 0 ? <button className={WS_BTN_GHOST} onClick={() => setMoving((v) => !v)}>{s.moveToPlan}</button> : null}
          <button className={WS_BTN_GHOST} onClick={() => { setName(plan?.name ?? ''); setEditing((v) => !v); }}>{s.rename}</button>
          <button className={WS_BTN_DANGER} onClick={() => { if (window.confirm(`${s.delConfirm}\n${plan?.name ?? ''}`)) remove.mutate(); }}>{s.del}</button>
        </div>
        {editing ? (
          <div className={`${WS_CARD} space-y-2 p-4`}>
            <input className={WS_INPUT} value={name} onChange={(e) => setName(e.target.value)} placeholder={s.planName} />
            <button className={WS_BTN} disabled={!name.trim() || rename.isPending} onClick={() => rename.mutate()}>{s.save}</button>
          </div>
        ) : null}
        {moving ? (
          <div className={`${WS_CARD} space-y-2 p-4`}>
            <WSLabel>{s.moveToPlan}</WSLabel>
            {loose.map((x) => <button key={x.id} className={`${WS_BTN_GHOST} mr-2`} onClick={() => move.mutate(x.id)}>{x.name}</button>)}
          </div>
        ) : null}
        <WSLabel>{s.planSets}</WSLabel>
        {sets.length === 0 ? <p className="text-sm text-gray-500 dark:text-slate-400">{s.noSets}</p> : null}
        {sets.map((x) => (
          <Link key={x.id} href={`/word-lab/sets/${x.id}`} className={`${WS_CARD} block p-4 hover:border-[#378ADD]`}>
            <span className="block text-base font-extrabold text-gray-900 dark:text-white">{x.name}</span>
            <span className="block text-xs text-gray-500 dark:text-slate-400">{langLabel(x.source_lang)} → {langLabel(x.target_lang)} · {fmtWS(s.cardsN, { n: x.count })} · {fmtWS(s.known, { k: x.known, n: x.count })}</span>
            <WSProgress value={x.known} total={x.count} />
          </Link>
        ))}
      </div>
    </WSPage>
  );
}
