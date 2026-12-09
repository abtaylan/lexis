'use client';

// app/(app)/word-lab/teach/page.tsx — "Lexo'ya Öğret" (9 Aralık 2026). Mobil: mobile/src/app/(app)/word-lab-teach.tsx
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useLocale } from '@/lib/i18n';
import { wordLabT } from '@/lib/wordLabStrings';
import { wordLabApi, type TeachResult } from '@/lib/wordLabApi';
import { WLPage, WL_BTN, WL_CARD } from '@/components/wordlab/WLPage';

export default function TeachPage() {
  const { locale } = useLocale();
  const s = wordLabT(locale);
  const [answer, setAnswer] = useState('');
  const [res, setRes] = useState<TeachResult | null>(null);
  const [busy, setBusy] = useState(false);
  const [exclude, setExclude] = useState<string | undefined>();
  const q = useQuery({ queryKey: ['wl-teach', exclude], queryFn: () => wordLabApi.teachNext(exclude), staleTime: 0, gcTime: 0 });
  const cur = q.data;

  const send = async () => {
    if (!cur?.word_id || !answer.trim()) return;
    setBusy(true);
    try { setRes(await wordLabApi.teachCheck(cur.word_id, answer.trim())); } finally { setBusy(false); }
  };
  const next = () => { setExclude(cur?.word_id); setAnswer(''); setRes(null); };
  const verdict = res ? (res.verdict === 'great' ? s.teachGreat : res.verdict === 'close' ? s.teachClose : s.teachMiss) : '';

  return (
    <WLPage title={s.teachTitle} sub={s.teachSub} loading={q.isLoading} error={q.isError} onRetry={() => q.refetch()} empty={!!cur && !cur.available}>
      {cur?.available && (
        <div className="space-y-4">
          <div className="rounded-2xl bg-blue-50 p-5 text-center dark:bg-blue-500/10">
            <p className="text-xs text-gray-500 dark:text-slate-400">{s.teachAsk}</p>
            <p className="mt-1 text-3xl font-extrabold text-gray-900 dark:text-white">{cur.word}</p>
          </div>
          {!res ? (
            <>
              <input
                value={answer} onChange={(e) => setAnswer(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && send()}
                placeholder={s.teachPlaceholder}
                className="w-full rounded-2xl border border-gray-200 bg-white p-3 text-base dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
              <button className={`${WL_BTN} w-full`} disabled={busy || !answer.trim()} onClick={send}>{s.teachSend}</button>
            </>
          ) : (
            <div className="space-y-3">
              <p className={`text-center text-base font-extrabold ${res.verdict === 'miss' ? 'text-red-600' : 'text-green-600'}`}>{verdict}</p>
              <div className={`${WL_CARD} p-4`}>
                <p className="text-xs text-gray-500">{s.teachRealMeaning}</p>
                <p className="text-lg font-extrabold text-gray-900 dark:text-white">{res.meaning}</p>
                {res.example && <p className="mt-1 text-sm italic text-gray-500">{res.example}</p>}
              </div>
              <button className={`${WL_BTN} w-full`} onClick={next}>{s.teachNext}</button>
            </div>
          )}
        </div>
      )}
    </WLPage>
  );
}
