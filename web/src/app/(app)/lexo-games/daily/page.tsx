'use client';

// app/(app)/lexo-games/daily/page.tsx — "Günlük Macera": herkese aynı 5 soru (3 anlam + 2 cümle),
// sunucu doğrular; günde bir kez XP + seri; 7 günlük seride rozet.
import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useLocale } from '@/lib/i18n';
import { gamesT, lexoGamesApi, type DailyResult } from '@/lib/lexoGames';
import { Mascot } from '@/components/Mascot';
import { GameFrame } from '@/components/lexo/GameFrame';

export default function DailyAdventure() {
  const { locale } = useLocale();
  const g = gamesT(locale);
  const qc = useQueryClient();
  const q = useQuery({ queryKey: ['lexo-game-daily'], queryFn: () => lexoGamesApi.daily(), staleTime: 0 });
  const [idx, setIdx] = useState(0);
  const [answers, setAnswers] = useState<{ id: string; answer: string }[]>([]);
  const [result, setResult] = useState<DailyResult | null>(null);
  const submit = useMutation({
    mutationFn: (a: { id: string; answer: string }[]) => lexoGamesApi.submitDaily(a),
    onSuccess: (r) => { setResult(r); qc.invalidateQueries({ queryKey: ['lexo-game-status'] }); },
  });

  const data = q.data;
  const qs = data?.questions ?? [];
  const cur = qs[idx];
  const alreadyDone = !!data?.done && !result;

  const choose = (opt: string) => {
    if (!cur) return;
    const next = [...answers, { id: cur.id, answer: opt }];
    setAnswers(next);
    if (idx + 1 >= qs.length) submit.mutate(next);
    else setIdx((i) => i + 1);
  };

  const summary = result
    ? { score: result.score, total: result.total, xp: result.xp_gained, streak: result.streak }
    : data?.result ? { score: data.result.score, total: data.result.total, xp: data.result.xp, streak: data.streak } : null;

  return (
    <GameFrame g={g} emoji="🔥" title={g.dailyName} loading={q.isLoading} error={q.isError} empty={!q.isLoading && !data?.done && qs.length === 0}>
      {!summary && cur && (
        <>
          <div className="flex gap-1.5">
            {qs.map((_, i) => <div key={i} className="flex-1 h-2 rounded-full" style={{ background: i < idx ? '#F59E0B' : i === idx ? '#FCD34D' : '#E5E7EB' }} />)}
          </div>
          <div className="rounded-3xl bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800 shadow-sm p-5 text-center space-y-2">
            <p className="text-xs font-bold tracking-wider text-gray-400">{g.question.toUpperCase()} {idx + 1}/{qs.length}</p>
            <Mascot who={cur.kind === 'meaning' ? 'lexo' : 'lexa'} pose="dusunuyor" size={84} className="mx-auto lx-float" />
            {cur.kind === 'meaning' ? (
              <>
                <p className="text-3xl font-extrabold text-gray-900 dark:text-white">{cur.word}</p>
                <p className="text-sm text-gray-500 dark:text-slate-400">{g.meaningQ}</p>
              </>
            ) : (
              <>
                <p className="text-lg leading-relaxed font-semibold text-gray-900 dark:text-white">{cur.sentence}</p>
                <p className="text-xs text-gray-400">{g.sentenceQ}</p>
              </>
            )}
          </div>
          <div className={cur.kind === 'cloze' ? 'grid grid-cols-2 gap-2.5' : 'space-y-2.5'}>
            {cur.options.map((o) => (
              <button key={o} onClick={() => choose(o)} disabled={submit.isPending}
                className="w-full text-left rounded-2xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-3 text-sm font-semibold text-gray-800 dark:text-slate-100 hover:border-amber-400 transition">
                {o}
              </button>
            ))}
          </div>
        </>
      )}

      {summary && (
        <div className="lx-pop rounded-3xl bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800 shadow-sm p-6 text-center space-y-3">
          <div className="text-6xl lx-bounce">{summary.score === summary.total ? '🏆' : '🔥'}</div>
          <div className="flex justify-center -space-x-3">
            <Mascot who="lexo" pose="mutlu" size={88} />
            <Mascot who="lexa" pose="mutlu" size={88} />
          </div>
          <h2 className="text-2xl font-extrabold text-gray-900 dark:text-white">{g.dailyDone}</h2>
          <p className="text-sm text-gray-500 dark:text-slate-400">{g.todayScore}: {summary.score}/{summary.total}</p>
          <p className="text-lg font-extrabold text-orange-500">🔥 {g.streakDays.replace('{n}', String(summary.streak))}</p>
          {summary.xp > 0 && <p className="text-sm font-extrabold text-amber-500">⭐ {g.xpGained.replace('{n}', String(summary.xp))}</p>}
          {result?.new_badge && <p className="text-sm font-bold text-violet-600">🏅 {g.newBadge}</p>}
          {result && (
            <div className="text-left space-y-1.5 pt-2">
              {Object.entries(result.results).map(([id, ok]) => (
                <p key={id} className="text-xs text-gray-600 dark:text-slate-300">{ok ? '✅' : '❌'} {result.correct[id]}</p>
              ))}
            </div>
          )}
          <p className="text-xs text-gray-400">{g.comeBack}</p>
          {alreadyDone && <p className="text-xs text-gray-400">{g.todayDone}</p>}
        </div>
      )}
    </GameFrame>
  );
}
