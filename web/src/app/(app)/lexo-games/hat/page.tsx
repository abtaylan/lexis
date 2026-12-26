'use client';

// app/(app)/lexo-games/hat/page.tsx — "Sihirli Şapka": harfleri tahmin et, kelimeyi şapkadan çıkar.
import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useLocale } from '@/lib/i18n';
import { gamesT, lexoGamesApi } from '@/lib/lexoGames';
import { Mascot } from '@/components/Mascot';
import { GameFrame, ResultCard } from '@/components/lexo/GameFrame';
import { withSource } from '@/components/lexo/SourcePicker';
import { gameSourceParam } from '@/store/gameSource';
import { lowerL, upperL, playable, keyboardFor } from '@/lib/gameText';

const ROUNDS = 4;
const LIVES = 6;

function HatGame() {
  const { locale } = useLocale();
  const g = gamesT(locale);
  const [session, setSession] = useState(0);
  const q = useQuery({ queryKey: ['lexo-game', 'hat', session, gameSourceParam() ?? 'system'], queryFn: () => lexoGamesApi.pool(20), staleTime: Infinity, gcTime: 0 });
  const words = useMemo(() => (q.data ?? []).filter((w) => playable(w.word, 3, 10)).slice(0, ROUNDS), [q.data]);
  const keys = useMemo(() => keyboardFor((q.data ?? []).filter((w) => playable(w.word, 3, 10)).map((w) => w.word), q.data?.[0]?.lang), [q.data]);
  const [idx, setIdx] = useState(0);
  const [guessed, setGuessed] = useState<string[]>([]);
  const [solved, setSolved] = useState(0);

  const cur = words[idx];
  const word = cur ? lowerL(cur.word, cur.lang) : '';
  const misses = guessed.filter((l) => !word.includes(l)).length;
  const complete = !!cur && word.split('').every((l) => guessed.includes(l));
  const dead = misses >= LIVES;
  const over = words.length > 0 && idx >= words.length;

  const guess = (l: string) => { if (!cur || complete || dead || guessed.includes(l)) return; setGuessed((x) => [...x, l]); };
  const next = () => { if (complete) setSolved((n) => n + 1); setIdx((i) => i + 1); setGuessed([]); };
  const again = () => { setIdx(0); setGuessed([]); setSolved(0); setSession((s) => s + 1); };

  return (
    <GameFrame g={g} emoji="🎩" title={g.hatName} loading={q.isLoading} error={q.isError} empty={!q.isLoading && words.length < 2}>
      {!over && cur ? (
        <>
          <div className="rounded-3xl bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800 shadow-sm p-5 text-center space-y-3">
            <p className="text-xs font-bold tracking-wider text-gray-400">{g.round.toUpperCase()} {idx + 1}/{words.length}</p>
            <Mascot who="lexa" pose={complete ? 'mutlu' : dead ? 'saskin' : 'dusunuyor'} size={90} className={`mx-auto ${complete ? 'lx-bounce' : dead ? 'lx-shake' : 'lx-float'}`} />
            <p className="text-sm text-gray-500 dark:text-slate-400">💡 {g.hatHint}: <span className="font-semibold text-gray-800 dark:text-slate-100">{cur.definition}</span></p>
            <div className="flex flex-wrap justify-center gap-1.5">
              {word.split('').map((l, i) => (
                <span key={i} className="w-9 h-11 rounded-lg flex items-center justify-center text-xl font-extrabold uppercase border-b-4 border-pink-400 bg-pink-50 dark:bg-pink-500/10 text-gray-900 dark:text-white">
                  {guessed.includes(l) || dead ? upperL(l, cur.lang) : ''}
                </span>
              ))}
            </div>
            <p className="text-lg tracking-widest">{'⭐'.repeat(LIVES - misses)}{'·'.repeat(misses)}</p>
          </div>
          <div className="flex flex-wrap justify-center gap-1.5">
            {keys.map((l) => {
              const used = guessed.includes(l);
              const hit = used && word.includes(l);
              return (
                <button key={l} onClick={() => guess(l)} disabled={used || complete || dead}
                  className={`w-9 h-10 rounded-lg text-sm font-bold uppercase transition ${used ? (hit ? 'bg-green-500 text-white' : 'bg-gray-200 dark:bg-slate-700 text-gray-400') : 'bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-700 text-gray-800 dark:text-slate-100 hover:border-pink-400'}`}>
                  {upperL(l, cur.lang)}
                </button>
              );
            })}
          </div>
          {(complete || dead) && (
            <div className="lx-pop space-y-3">
              <p className={`text-sm font-semibold text-center ${complete ? 'text-green-600' : 'text-red-500'}`}>{complete ? g.correct : `${g.wordWas}: ${word}`}</p>
              <button onClick={next} className="w-full rounded-2xl py-3 text-sm font-bold text-white" style={{ background: 'linear-gradient(120deg,#EC4899,#BE185D)' }}>{idx + 1 >= words.length ? g.finish : g.next}</button>
            </div>
          )}
        </>
      ) : (
        <ResultCard g={g} emoji="🎩" title={g.hatDone} lines={[g.score.replace('{c}', String(solved)).replace('{t}', String(words.length))]} gradient="linear-gradient(120deg,#EC4899,#BE185D)" onAgain={again} game="hat" score={solved} total={words.length} />
      )}
    </GameFrame>
  );
}

export default withSource(HatGame);
