'use client';

// app/(app)/lexo-games/cloze/page.tsx — "Cümleyi Tamamla": bölüm metninden cümle, eksik kelimeyi bul.
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useLocale } from '@/lib/i18n';
import { gamesT, lexoGamesApi } from '@/lib/lexoGames';
import { Mascot } from '@/components/Mascot';
import { GameFrame, ResultCard } from '@/components/lexo/GameFrame';
import { gameSourceT } from '@/lib/gameSourceStrings';
import { withSource } from '@/components/lexo/SourcePicker';
import { gameSourceParam } from '@/store/gameSource';

function ClozeGame() {
  const { locale } = useLocale();
  const g = gamesT(locale);
  const [session, setSession] = useState(0);
  const q = useQuery({ queryKey: ['lexo-game', 'cloze', session, gameSourceParam() ?? 'system'], queryFn: () => lexoGamesApi.cloze(6), staleTime: Infinity, gcTime: 0 });
  const rounds = q.data ?? [];
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const round = rounds[idx];
  const done = rounds.length > 0 && idx >= rounds.length;
  const answered = picked !== null;
  const ok = answered && picked === round?.answer;

  const choose = (o: string) => { if (answered || !round) return; setPicked(o); if (o === round.answer) setScore((s) => s + 1); };
  const next = () => { setPicked(null); setIdx((i) => i + 1); };
  const again = () => { setIdx(0); setPicked(null); setScore(0); setSession((s) => s + 1); };

  return (
    <GameFrame g={g} emoji="✏️" title={g.clozeName} loading={q.isLoading} error={q.isError} empty={!q.isLoading && rounds.length === 0} emptyText={gameSourceParam() ? gameSourceT(locale).needExample : undefined}>
      {!done && round ? (
        <>
          <div className="rounded-3xl bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800 shadow-sm p-5 text-center space-y-3">
            <p className="text-xs font-bold tracking-wider text-gray-400">{g.round.toUpperCase()} {idx + 1}/{rounds.length}</p>
            <Mascot who="lexa" pose={!answered ? 'dusunuyor' : ok ? 'mutlu' : 'saskin'} size={84} className={`mx-auto ${ok ? 'lx-bounce' : answered ? 'lx-shake' : 'lx-float'}`} />
            <p className="text-lg leading-relaxed font-semibold text-gray-900 dark:text-white">
              {answered ? round.full : round.sentence}
            </p>
            <p className="text-xs text-gray-400">{g.pickWord}</p>
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            {round.options.map((o) => {
              const right = o === round.answer;
              let cls = 'bg-white dark:bg-slate-900 border-gray-200 dark:border-slate-700 hover:border-emerald-400';
              if (answered && right) cls = 'bg-green-50 dark:bg-green-500/10 border-green-500';
              else if (answered && picked === o) cls = 'bg-red-50 dark:bg-red-500/10 border-red-400';
              return <button key={o} onClick={() => choose(o)} disabled={answered} className={`rounded-2xl border px-3 py-3 text-base font-bold text-gray-800 dark:text-slate-100 transition ${cls}`}>{o}</button>;
            })}
          </div>
          {answered && (
            <div className="lx-pop space-y-2">
              <p className="text-xs text-center text-gray-500 dark:text-slate-400">{round.answer}: {round.definition}</p>
              <p className={`text-sm font-semibold text-center ${ok ? 'text-green-600' : 'text-red-500'}`}>{ok ? g.correct : g.wrong}</p>
              <button onClick={next} className="w-full rounded-2xl py-3 text-sm font-bold text-white" style={{ background: 'linear-gradient(120deg,#10B981,#047857)' }}>{idx + 1 >= rounds.length ? g.finish : g.next}</button>
            </div>
          )}
        </>
      ) : (
        <ResultCard g={g} emoji="📝" title={g.clozeDone} lines={[g.score.replace('{c}', String(score)).replace('{t}', String(rounds.length))]} gradient="linear-gradient(120deg,#10B981,#047857)" onAgain={again} game="cloze" score={score} total={rounds.length} />
      )}
    </GameFrame>
  );
}

export default withSource(ClozeGame);
