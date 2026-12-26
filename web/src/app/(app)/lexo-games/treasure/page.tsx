'use client';

// app/(app)/lexo-games/treasure/page.tsx — "Hazine Avı" (3 Aralık 2026).
// Lexo kazı yapar: her turda bir kelimenin doğru tanımı seçilir; doğru = kazı
// derinleşir ve altın çıkar, yanlış = Lexo şaşırır. Tur sonunda sandık açılır.
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Loader2 } from 'lucide-react';
import { useLocale } from '@/lib/i18n';
import { gamesT, lexoGamesApi } from '@/lib/lexoGames';
import { Mascot } from '@/components/Mascot';
import { GameStyles } from '@/components/lexo/GameStyles';
import { RewardLine } from '@/components/lexo/GameFrame';
import { gameSourceT } from '@/lib/gameSourceStrings';
import { withSource, SourceBadge } from '@/components/lexo/SourcePicker';
import { gameSourceParam } from '@/store/gameSource';

const TOTAL = 6;

function TreasureHunt() {
  const { locale } = useLocale();
  const g = gamesT(locale);
  const [session, setSession] = useState(0);
  const q = useQuery({ queryKey: ['lexo-game-rounds', 'treasure', session, gameSourceParam() ?? 'system'], queryFn: () => lexoGamesApi.rounds(TOTAL), staleTime: Infinity, gcTime: 0 });
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [results, setResults] = useState<boolean[]>([]);
  const rounds = q.data ?? [];
  const round = rounds[idx];
  const done = rounds.length > 0 && idx >= rounds.length;
  const score = results.filter(Boolean).length;

  const choose = (opt: string) => {
    if (picked || !round) return;
    setPicked(opt);
    setResults((r) => [...r, opt === round.definition]);
  };
  const next = () => { setPicked(null); setIdx((i) => i + 1); };
  const again = () => { setIdx(0); setPicked(null); setResults([]); setSession((s) => s + 1); };

  const answered = picked !== null;
  const wasCorrect = answered && picked === round?.definition;
  const pose = !answered ? 'dusunuyor' : wasCorrect ? 'mutlu' : 'saskin';

  return (
    <div className="max-w-xl mx-auto space-y-5 pb-10">
      <GameStyles />
      <h1 className="text-xl font-extrabold text-gray-900 dark:text-white">💎 {g.treasureName}</h1>
      <SourceBadge />

      {q.isLoading && <div className="flex items-center gap-2 text-sm text-gray-400"><Loader2 className="animate-spin" size={16} /> {g.loading}</div>}
      {q.isError && <p className="text-sm text-red-500">{g.error}</p>}
      {!q.isLoading && !q.isError && rounds.length === 0 && (
        <div className="text-center py-10"><Mascot who="lexo" pose="uykulu" size={120} className="mx-auto" /><p className="text-sm text-gray-500 mt-3">{gameSourceParam() ? gameSourceT(locale).notEnough : g.empty}</p></div>
      )}

      {rounds.length > 0 && !done && round && (
        <>
          {/* Kazı ilerlemesi: her tur bir kat; doğruysa altın çıkar */}
          <div className="flex items-center gap-1.5">
            {rounds.map((_, i) => (
              <div key={i} className="flex-1 h-7 rounded-lg flex items-center justify-center text-sm border"
                style={{
                  background: i < results.length ? (results[i] ? '#FDE68A' : '#E5E7EB') : i === idx ? '#EDE9FE' : '#F3F4F6',
                  borderColor: i === idx ? '#7B5CD6' : 'transparent',
                }}>
                {i < results.length ? (results[i] ? '🪙' : '·') : ''}
              </div>
            ))}
          </div>

          <div className="rounded-3xl bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800 shadow-sm p-5 text-center">
            <p className="text-xs font-bold tracking-wider text-gray-400">{g.round.toUpperCase()} {idx + 1}/{rounds.length}</p>
            <div key={`${idx}-${pose}`} className={wasCorrect ? 'lx-bounce' : answered ? 'lx-shake' : 'lx-float'}>
              <Mascot who="lexo" pose={pose} size={110} className="mx-auto mt-2" />
            </div>
            <p className="mt-2 text-3xl font-extrabold text-gray-900 dark:text-white">{round.word}</p>
            <p className="text-sm text-gray-500 dark:text-slate-400 mt-1">{g.pickMeaning}</p>
          </div>

          <div className="space-y-2.5">
            {round.options.map((opt) => {
              const isRight = opt === round.definition;
              const isPicked = picked === opt;
              let cls = 'bg-white dark:bg-slate-900 border-gray-200 dark:border-slate-700 hover:border-violet-400';
              if (answered && isRight) cls = 'bg-green-50 dark:bg-green-500/10 border-green-500';
              else if (answered && isPicked) cls = 'bg-red-50 dark:bg-red-500/10 border-red-400';
              return (
                <button key={opt} onClick={() => choose(opt)} disabled={answered}
                  className={`w-full text-left rounded-2xl border px-4 py-3 text-sm font-medium text-gray-800 dark:text-slate-100 transition ${cls}`}>
                  {opt}
                </button>
              );
            })}
          </div>

          {answered && (
            <div className="lx-pop space-y-3">
              <p className={`text-sm font-semibold text-center ${wasCorrect ? 'text-green-600' : 'text-red-500'}`}>{wasCorrect ? g.correct : g.wrong}</p>
              <button onClick={next} className="w-full rounded-2xl py-3 text-sm font-bold text-white" style={{ background: 'linear-gradient(120deg,#7B5CD6,#534AB7)' }}>
                {idx + 1 >= rounds.length ? g.finish : g.next}
              </button>
            </div>
          )}
        </>
      )}

      {done && (
        <div className="lx-pop rounded-3xl bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800 shadow-sm p-6 text-center space-y-3">
          <div className="text-6xl lx-bounce">{score >= Math.ceil(rounds.length / 2) ? '🧰' : '📦'}</div>
          <div className="flex justify-center -space-x-3">
            <Mascot who="lexo" pose="mutlu" size={88} />
            <Mascot who="lexa" pose="mutlu" size={88} />
          </div>
          <h2 className="text-2xl font-extrabold text-gray-900 dark:text-white">{g.treasureDone}</h2>
          <p className="text-lg">{'🪙'.repeat(score)}</p>
          <p className="text-sm text-gray-500 dark:text-slate-400">{g.score.replace('{c}', String(score)).replace('{t}', String(rounds.length))}</p>
          <RewardLine g={g} game="treasure" score={score} total={rounds.length} />
          <button onClick={again} className="w-full rounded-2xl py-3 text-sm font-bold text-white" style={{ background: 'linear-gradient(120deg,#7B5CD6,#534AB7)' }}>{g.again}</button>
        </div>
      )}
    </div>
  );
}

export default withSource(TreasureHunt);
