'use client';

// app/(app)/lexo-games/spell/page.tsx — "Yazım Ustası": anlamı oku, kelimeyi doğru yaz (ipucu harf açar).
import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useLocale } from '@/lib/i18n';
import { gamesT, lexoGamesApi } from '@/lib/lexoGames';
import { Mascot } from '@/components/Mascot';
import { GameFrame, ResultCard } from '@/components/lexo/GameFrame';
import { withSource } from '@/components/lexo/SourcePicker';
import { gameSourceParam } from '@/store/gameSource';
import { lowerL, upperL, playable } from '@/lib/gameText';

const ROUNDS = 5;

function SpellGame() {
  const { locale } = useLocale();
  const g = gamesT(locale);
  const [session, setSession] = useState(0);
  const q = useQuery({ queryKey: ['lexo-game', 'spell', session, gameSourceParam() ?? 'system'], queryFn: () => lexoGamesApi.pool(14), staleTime: Infinity, gcTime: 0 });
  const words = useMemo(() => (q.data ?? []).filter((w) => playable(w.word, 2, gameSourceParam() ? 24 : 12, !!gameSourceParam())).slice(0, ROUNDS), [q.data]);
  const [idx, setIdx] = useState(0);
  const [text, setText] = useState('');
  const [hints, setHints] = useState(0);
  const [wrong, setWrong] = useState(0);
  const [state, setState] = useState<'idle' | 'ok' | 'fail'>('idle');
  const [score, setScore] = useState(0);
  const [hintTotal, setHintTotal] = useState(0);
  const [shake, setShake] = useState(false);

  const cur = words[idx];
  const word = cur ? lowerL(cur.word, cur.lang) : '';
  const over = words.length > 0 && idx >= words.length;
  const pattern = word.split('').map((ch, i) => (ch === ' ' ? '·' : i < hints || state !== 'idle' ? upperL(ch, cur?.lang) : '_')).join(' ');

  const check = () => {
    if (!cur || state !== 'idle' || !text.trim()) return;
    if (lowerL(text.trim(), cur.lang) === word) { setState('ok'); setScore((s) => s + 1); return; }
    const w = wrong + 1; setWrong(w);
    setShake(true); setTimeout(() => setShake(false), 450);
    if (w >= 3) setState('fail');
  };
  const hint = () => { if (state === 'idle' && hints < word.length - 1) { setHints((h) => h + 1); setHintTotal((h) => h + 1); } };
  const next = () => { setIdx((i) => i + 1); setText(''); setHints(0); setWrong(0); setState('idle'); };
  const again = () => { setIdx(0); setText(''); setHints(0); setWrong(0); setState('idle'); setScore(0); setHintTotal(0); setSession((s) => s + 1); };

  return (
    <GameFrame g={g} emoji="⌨️" title={g.spellName} loading={q.isLoading} error={q.isError} empty={!q.isLoading && words.length < 3}>
      {!over && cur ? (
        <>
          <div className="rounded-3xl bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800 shadow-sm p-5 text-center space-y-2">
            <p className="text-xs font-bold tracking-wider text-gray-400">{g.round.toUpperCase()} {idx + 1}/{words.length}</p>
            <Mascot who="lexa" pose={state === 'ok' ? 'mutlu' : state === 'fail' || shake ? 'saskin' : 'dusunuyor'} size={84} className={`mx-auto ${state === 'ok' ? 'lx-bounce' : shake || state === 'fail' ? 'lx-shake' : 'lx-float'}`} />
            <p className="text-base font-semibold text-gray-900 dark:text-white">“{cur.definition}”</p>
            <p className="text-xs text-gray-400">{word.length} {g.lettersCount}{cur.type ? ` · ${cur.type}` : ''}</p>
            <p className="text-2xl font-extrabold tracking-[0.3em] uppercase text-lime-700 dark:text-lime-400">{pattern}</p>
          </div>
          {state === 'idle' ? (
            <div className="space-y-2.5">
              <input value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && check()}
                placeholder={g.typeIt} autoCapitalize="none" autoCorrect="off" spellCheck={false}
                className={`w-full rounded-2xl border px-4 py-3 text-lg font-bold bg-white dark:bg-slate-900 text-gray-900 dark:text-white outline-none focus:border-lime-500 ${shake ? 'lx-shake border-red-400' : 'border-gray-200 dark:border-slate-700'}`} />
              <div className="grid grid-cols-3 gap-2">
                <button onClick={hint} className="rounded-2xl border border-gray-200 dark:border-slate-700 py-3 text-sm font-bold text-gray-600 dark:text-slate-300">💡 {g.hintBtn}</button>
                <button onClick={check} className="col-span-2 rounded-2xl py-3 text-sm font-bold text-white" style={{ background: 'linear-gradient(120deg,#84CC16,#4D7C0F)' }}>{g.check}</button>
              </div>
              {wrong > 0 && <p className="text-xs text-center text-red-500">{g.tryAgain} ({wrong}/3)</p>}
            </div>
          ) : (
            <div className="lx-pop space-y-3">
              <p className={`text-sm font-semibold text-center ${state === 'ok' ? 'text-green-600' : 'text-red-500'}`}>{state === 'ok' ? g.correct : `${g.wordWas}: ${word}`}</p>
              <button onClick={next} className="w-full rounded-2xl py-3 text-sm font-bold text-white" style={{ background: 'linear-gradient(120deg,#84CC16,#4D7C0F)' }}>{idx + 1 >= words.length ? g.finish : g.next}</button>
            </div>
          )}
        </>
      ) : (
        <ResultCard g={g} emoji="🏅" title={g.spellDone} lines={[g.score.replace('{c}', String(score)).replace('{t}', String(words.length)), `💡 ${hintTotal} ${g.hintsUsed}`]} gradient="linear-gradient(120deg,#84CC16,#4D7C0F)" onAgain={again} game="spell" score={score} total={words.length} />
      )}
    </GameFrame>
  );
}

export default withSource(SpellGame);
