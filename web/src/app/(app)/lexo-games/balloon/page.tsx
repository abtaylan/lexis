'use client';

// app/(app)/lexo-games/balloon/page.tsx — "Balon Patlat": doğru anlamı taşıyan balonu patlat.
import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useLocale } from '@/lib/i18n';
import { gamesT, lexoGamesApi, shuffle } from '@/lib/lexoGames';
import { Mascot } from '@/components/Mascot';
import { GameFrame, ResultCard } from '@/components/lexo/GameFrame';
import { withSource } from '@/components/lexo/SourcePicker';
import { gameSourceParam } from '@/store/gameSource';

const TOTAL = 8;
const COLORS = ['#F43F5E', '#3B82F6', '#F59E0B', '#10B981'];

function BalloonGame() {
  const { locale } = useLocale();
  const g = gamesT(locale);
  const [session, setSession] = useState(0);
  const q = useQuery({ queryKey: ['lexo-game', 'balloon', session, gameSourceParam() ?? 'system'], queryFn: () => lexoGamesApi.pool(TOTAL + 8), staleTime: Infinity, gcTime: 0 });
  const [idx, setIdx] = useState(0);
  const [burst, setBurst] = useState<string[]>([]);
  const [won, setWon] = useState(false);
  const [firstTry, setFirstTry] = useState(0);

  const rounds = useMemo(() => {
    const pool = q.data ?? [];
    if (pool.length < 4) return [];
    return pool.slice(0, TOTAL).map((w) => {
      const others = shuffle(pool.filter((x) => x.id !== w.id)).slice(0, 3).map((x) => x.definition);
      return { id: w.id, word: w.word, definition: w.definition, options: shuffle([...others, w.definition]) };
    });
  }, [q.data]);
  const round = rounds[idx];
  const done = rounds.length > 0 && idx >= rounds.length;
  const lost = burst.length >= 2 && !won;

  const pop = (opt: string) => {
    if (!round || won || lost || burst.includes(opt)) return;
    if (opt === round.definition) { setWon(true); if (burst.length === 0) setFirstTry((n) => n + 1); }
    else setBurst((b) => [...b, opt]);
  };
  const next = () => { setIdx((i) => i + 1); setBurst([]); setWon(false); };
  const again = () => { setIdx(0); setBurst([]); setWon(false); setFirstTry(0); setSession((s) => s + 1); };

  return (
    <GameFrame g={g} emoji="🎈" title={g.balloonName} loading={q.isLoading} error={q.isError} empty={!q.isLoading && rounds.length === 0}>
      {!done && round ? (
        <>
          <div className="rounded-3xl bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800 shadow-sm p-4 text-center">
            <p className="text-xs font-bold tracking-wider text-gray-400">{g.round.toUpperCase()} {idx + 1}/{rounds.length}</p>
            <Mascot who="lexa" pose={won ? 'mutlu' : lost ? 'saskin' : 'dusunuyor'} size={84} className={`mx-auto ${won ? 'lx-bounce' : lost ? 'lx-shake' : 'lx-float'}`} />
            <p className="text-3xl font-extrabold text-gray-900 dark:text-white">{round.word}</p>
            <p className="text-sm text-gray-500 dark:text-slate-400 mt-1">{g.balloonHint}</p>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {round.options.map((opt, i) => {
              const isRight = opt === round.definition;
              const isBurst = burst.includes(opt);
              const reveal = (won || lost) && isRight;
              return (
                <button key={opt} onClick={() => pop(opt)} disabled={isBurst || won || lost}
                  className={`lx-rise rounded-[2.2rem] min-h-[104px] px-3 py-4 text-sm font-semibold text-white shadow-md transition ${isBurst ? 'lx-burst' : won && isRight ? 'lx-pop' : 'lx-float hover:scale-[1.03]'}`}
                  style={{ background: reveal ? '#16A34A' : COLORS[i % 4], animationDelay: `${i * 0.12}s` }}>
                  {won && isRight ? `🎉 ${opt}` : opt}
                </button>
              );
            })}
          </div>
          {(won || lost) && (
            <div className="lx-pop space-y-3">
              <p className={`text-sm font-semibold text-center ${won ? 'text-green-600' : 'text-red-500'}`}>{won ? g.correct : g.wrong}</p>
              <button onClick={next} className="w-full rounded-2xl py-3 text-sm font-bold text-white" style={{ background: 'linear-gradient(120deg,#F43F5E,#E11D48)' }}>{idx + 1 >= rounds.length ? g.finish : g.next}</button>
            </div>
          )}
        </>
      ) : (
        <ResultCard g={g} emoji="🎈" title={g.balloonDone} lines={[g.score.replace('{c}', String(firstTry)).replace('{t}', String(rounds.length))]} gradient="linear-gradient(120deg,#F43F5E,#E11D48)" onAgain={again} game="balloon" score={firstTry} total={rounds.length} />
      )}
    </GameFrame>
  );
}

export default withSource(BalloonGame);
