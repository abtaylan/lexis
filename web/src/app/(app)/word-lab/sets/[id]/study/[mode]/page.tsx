'use client';

// app/(app)/word-lab/sets/[id]/study/[mode]/page.tsx — set çalışma modları: cards | test | type. Mobil: mobile/src/app/(app)/word-set-study.tsx
// Bir tur en fazla ROUND kart: önce az bilinenler (box küçük). Sonuçlar sunucuya Leitner kutusu olarak yazılır.
import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useLocale } from '@/lib/i18n';
import { fmtWS, wordSetT } from '@/lib/wordSetStrings';
import { wordSetsApi, type WSItem } from '@/lib/wordSetsApi';
import { WSPage, WS_BTN, WS_BTN_GHOST, WS_CARD, WS_INPUT } from '@/components/wordsets/WSUI';

const ROUND = 20;
const shuffle = <T,>(a: T[]): T[] => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const norm = (t: string) => t.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^\p{L}\p{N}\s]/gu, '').replace(/\s+/g, ' ').trim();
const accepts = (answer: string, meaning: string) => {
  const a = norm(answer);
  return (!!a && meaning.split(/[/,;]/).some((m) => norm(m) === a)) || a === norm(meaning);
};

export default function WordSetStudy() {
  const { locale } = useLocale();
  const s = wordSetT(locale);
  const qc = useQueryClient();
  const { id, mode } = useParams<{ id: string; mode: 'cards' | 'test' | 'type' }>();
  const q = useQuery({ queryKey: ['ws', id], queryFn: () => wordSetsApi.get(id) });
  const [round, setRound] = useState(0);
  const [i, setI] = useState(0);
  const [flip, setFlip] = useState(false);
  const [picked, setPicked] = useState<string | null>(null);
  const [typed, setTyped] = useState('');
  const [checked, setChecked] = useState<boolean | null>(null);
  const [results, setResults] = useState<{ item_id: string; correct: boolean }[]>([]);
  const [saved, setSaved] = useState(false);

  const deck: WSItem[] = useMemo(() => {
    const all = q.data?.items ?? [];
    return shuffle(all).sort((a, b) => a.box - b.box).slice(0, ROUND);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q.data?.id, round, q.isSuccess]);
  const cur = deck[i];
  const done = deck.length > 0 && i >= deck.length;
  const tooFew = mode === 'test' && !!q.data && q.data.items.length < 4;
  const options = useMemo(() => {
    if (mode !== 'test' || !cur) return [];
    const others = shuffle((q.data?.items ?? []).filter((x) => x.id !== cur.id && x.meaning !== cur.meaning)).slice(0, 3).map((x) => x.meaning);
    return shuffle([cur.meaning, ...others]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cur?.id, mode, q.data?.items]);

  const answer = (correct: boolean) => { if (cur) setResults((r) => [...r, { item_id: cur.id, correct }]); };
  const next = () => { setFlip(false); setPicked(null); setTyped(''); setChecked(null); setI((v) => v + 1); };
  useEffect(() => {
    if (!done || saved || results.length === 0) return;
    setSaved(true);
    wordSetsApi.progress(id, results)
      .then(() => { qc.invalidateQueries({ queryKey: ['ws', id] }); qc.invalidateQueries({ queryKey: ['ws-list'] }); })
      .catch(() => undefined);
  }, [done, saved, results, id, qc]);
  const restart = () => { setRound((r) => r + 1); setI(0); setResults([]); setSaved(false); setFlip(false); setPicked(null); setTyped(''); setChecked(null); };
  const score = results.filter((r) => r.correct).length;
  const title = mode === 'test' ? s.modeTest : mode === 'type' ? s.modeType : s.modeCards;

  return (
    <WSPage title={title} sub={q.data ? `${q.data.name}${deck.length ? ` · ${Math.min(i + 1, deck.length)}/${deck.length}` : ''}` : undefined} loading={q.isLoading} error={q.isError} onRetry={() => q.refetch()}>
      {q.data && deck.length === 0 ? <p className="text-gray-500 dark:text-slate-400">{s.emptySet}</p> : null}
      {tooFew ? <p className="text-gray-500 dark:text-slate-400">{s.testNeed}</p> : null}
      {done ? (
        <div className="flex flex-col items-center gap-3 py-10 text-center">
          <p className="text-5xl">🎉</p>
          <p className="text-2xl font-extrabold text-gray-900 dark:text-white">{s.done}</p>
          <p className="text-gray-500 dark:text-slate-400">{fmtWS(s.score, { c: score, n: results.length })}</p>
          <button className={WS_BTN} onClick={restart}>{s.again}</button>
          <Link href={`/word-lab/sets/${id}`} className={WS_BTN_GHOST}>{s.study}</Link>
        </div>
      ) : cur && !tooFew ? (
        <div className="space-y-3">
          {mode === 'cards' ? (
            <>
              <button type="button" onClick={() => setFlip((v) => !v)} className={`${WS_CARD} flex min-h-[200px] w-full flex-col items-center justify-center gap-2 border-[#378ADD] p-6`}>
                <span className="text-3xl font-extrabold text-gray-900 dark:text-white">{flip ? cur.meaning : cur.term}</span>
                {flip && cur.example ? <span className="text-sm italic text-gray-500 dark:text-slate-400">{cur.example}</span> : null}
                {!flip ? <span className="text-xs text-gray-500 dark:text-slate-400">{s.flipHint}</span> : null}
              </button>
              {flip ? (
                <div className="grid grid-cols-2 gap-2">
                  <button className={WS_BTN_GHOST} onClick={() => { answer(false); next(); }}>{s.iDont}</button>
                  <button className={WS_BTN} onClick={() => { answer(true); next(); }}>{s.iKnow}</button>
                </div>
              ) : null}
            </>
          ) : null}
          {mode === 'test' ? (
            <>
              <div className={`${WS_CARD} border-[#378ADD] p-6 text-center text-2xl font-extrabold text-gray-900 dark:text-white`}>{cur.term}</div>
              {options.map((o) => {
                const isRight = o === cur.meaning;
                const cls = picked === null ? 'bg-white dark:bg-slate-900 text-gray-900 dark:text-white' : isRight ? 'bg-emerald-500 text-white' : picked === o ? 'bg-red-500 text-white' : 'bg-white dark:bg-slate-900 text-gray-900 dark:text-white';
                return (
                  <button key={o} disabled={picked !== null} onClick={() => { setPicked(o); answer(isRight); }}
                    className={`w-full rounded-2xl border border-gray-200 p-3 text-left font-bold dark:border-slate-700 ${cls}`}>{o}</button>
                );
              })}
              {picked !== null ? <button className={WS_BTN} onClick={next}>{i + 1 >= deck.length ? s.done : '→'}</button> : null}
            </>
          ) : null}
          {mode === 'type' ? (
            <>
              <div className={`${WS_CARD} border-[#378ADD] p-6 text-center text-2xl font-extrabold text-gray-900 dark:text-white`}>{cur.term}</div>
              <input className={WS_INPUT} value={typed} onChange={(e) => setTyped(e.target.value)} placeholder={s.typeAnswer}
                onKeyDown={(e) => { if (e.key === 'Enter' && checked === null && typed.trim()) { const ok = accepts(typed, cur.meaning); setChecked(ok); answer(ok); } }} />
              {checked === null ? (
                <button className={WS_BTN} disabled={!typed.trim()} onClick={() => { const ok = accepts(typed, cur.meaning); setChecked(ok); answer(ok); }}>{s.check}</button>
              ) : (
                <>
                  <p className={`font-extrabold ${checked ? 'text-emerald-600' : 'text-red-500'}`}>{checked ? '✓' : `✕  ${s.correctIs}: ${cur.meaning}`}</p>
                  <button className={WS_BTN} onClick={next}>{i + 1 >= deck.length ? s.done : '→'}</button>
                </>
              )}
            </>
          ) : null}
        </div>
      ) : null}
    </WSPage>
  );
}
