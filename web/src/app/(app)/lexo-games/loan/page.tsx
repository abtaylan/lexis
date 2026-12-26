'use client';

// app/(app)/lexo-games/loan/page.tsx — "Ödünç Kelime Dedektifi" (D4, 26 Aralık 2026). Mobil: mobile/src/app/(app)/lexo-loan.tsx
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useLocale } from '@/lib/i18n';
import { loanT } from '@/lib/loanStrings';
import { langName } from '@/lib/whichLang';
import { gamesT, lexoGamesApi } from '@/lib/lexoGames';
import { GameFrame, ResultCard } from '@/components/lexo/GameFrame';

const GRADIENT = 'linear-gradient(120deg,#CA8A04,#854D0E)';

export default function LoanGame() {
  const { locale } = useLocale();
  const g = gamesT(locale);
  const t = loanT(locale);
  const [session, setSession] = useState(0);
  const [index, setIndex] = useState(0);
  const [origin, setOrigin] = useState<string | null>(null);
  const [answer, setAnswer] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);
  const q = useQuery({ queryKey: ['lexo-game', 'loan', locale, session], queryFn: () => lexoGamesApi.loan(locale), staleTime: Infinity, gcTime: 0 });
  const rounds = q.data?.rounds ?? [];
  const r = rounds[index];
  const chooseOrigin = (value: string) => {
    if (!r || origin) return;
    setOrigin(value);
    if (value === r.origin) setScore((s) => s + 1);
  };
  const chooseAnswer = (value: string) => {
    if (!r || !origin || answer) return;
    setAnswer(value);
    if (value === r.answer) setScore((s) => s + 1);
  };
  const next = () => {
    if (index + 1 >= rounds.length) { setDone(true); return; }
    setIndex(index + 1); setOrigin(null); setAnswer(null);
  };
  const again = () => { setSession((s) => s + 1); setIndex(0); setOrigin(null); setAnswer(null); setScore(0); setDone(false); };
  const originName = (code: string) => t[code as 'ar'] ?? code;

  const choices = (list: string[], label: (v: string) => string, chosen: string | null, right: string, choose: (v: string) => void) => (
    <div className="grid grid-cols-2 gap-2">
      {list.map((v) => {
        const tone = !chosen ? 'border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-gray-900 dark:text-slate-100'
          : v === right ? 'border-green-600 bg-green-600 text-white' : v === chosen ? 'border-red-600 bg-red-600 text-white' : 'border-gray-200 dark:border-slate-700 text-gray-400';
        return <button key={v} type="button" dir="auto" disabled={!!chosen} onClick={() => choose(v)} className={`min-h-13 rounded-2xl border p-3 font-bold break-words ${tone}`}>{label(v)}</button>;
      })}
    </div>
  );

  return (
    <GameFrame g={g} emoji="🕵️" title={g.loanName} noSource loading={q.isLoading} error={q.isError} empty={!q.isLoading && !q.isError && rounds.length === 0} emptyText={g.empty}>
      {done ? (
        <ResultCard g={g} emoji="🔍" title={g.loanDone} lines={[`${score}/${rounds.length * 2}`]} gradient={GRADIENT} onAgain={again} game="loan" score={score} total={rounds.length * 2} />
      ) : r ? (
        <div className="space-y-4">
          {index === 0 && !origin && <p className="text-sm text-gray-500 dark:text-slate-400">{t.intro}</p>}
          <div className="rounded-3xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-5 text-center space-y-1">
            <p className="text-xs text-gray-400">{index + 1}/{rounds.length} · ⭐ {score}</p>
            <p lang="tr" className="text-3xl font-extrabold text-gray-900 dark:text-white">{r.word}</p>
            {locale !== 'tr' && r.meaning && <p dir="auto" className="text-sm text-gray-500">{r.meaning}</p>}
            {origin && <p className="font-extrabold text-yellow-700">{t.original.replace('{x}', `${originName(r.origin)} · ${r.source}`)}</p>}
          </div>
          <p className="font-extrabold text-gray-900 dark:text-slate-100">{t.qOrigin}</p>
          {choices(r.origins, originName, origin, r.origin, chooseOrigin)}
          {origin && (
            <>
              <p className="font-extrabold text-gray-900 dark:text-slate-100">{t.qTarget.replace('{lang}', langName(q.data?.lang ?? 'en', locale))}</p>
              {choices(r.options, (v) => v, answer, r.answer, chooseAnswer)}
            </>
          )}
          {answer && <button type="button" className="w-full rounded-2xl py-3 font-extrabold text-white" style={{ background: GRADIENT }} onClick={next}>{index + 1 >= rounds.length ? t.finish : t.next}</button>}
        </div>
      ) : null}
    </GameFrame>
  );
}
