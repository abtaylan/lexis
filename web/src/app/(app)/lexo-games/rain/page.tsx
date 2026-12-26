'use client';

// app/(app)/lexo-games/rain/page.tsx — "Kelime Yağmuru": düşen kelimeler arasından anlama uyanı yakala.
import { useMemo, useRef, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useLocale } from '@/lib/i18n';
import { gamesT, lexoGamesApi, shuffle } from '@/lib/lexoGames';
import { Mascot } from '@/components/Mascot';
import { GameFrame, ResultCard } from '@/components/lexo/GameFrame';
import { withSource } from '@/components/lexo/SourcePicker';
import { gameSourceParam } from '@/store/gameSource';

const LIVES = 3;
const COLS = [4, 28, 52, 76];

function RainGame() {
  const { locale } = useLocale();
  const g = gamesT(locale);
  const [session, setSession] = useState(0);
  const q = useQuery({ queryKey: ['lexo-game', 'rain', session, gameSourceParam() ?? 'system'], queryFn: () => lexoGamesApi.pool(30), staleTime: Infinity, gcTime: 0 });
  const pool = useMemo(() => q.data ?? [], [q.data]);
  const [phase, setPhase] = useState<'ready' | 'play' | 'over'>('ready');
  const [round, setRound] = useState(0);
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(LIVES);
  const [flash, setFlash] = useState<'ok' | 'bad' | null>(null);
  const handled = useRef(-1);

  const cur = useMemo(() => {
    if (pool.length < 4) return null;
    const target = pool[round % pool.length];
    const others = shuffle(pool.filter((x) => x.id !== target.id)).slice(0, 3);
    const cols = shuffle(COLS);
    const items = shuffle([target, ...others]).map((w, i) => ({ id: w.id, word: w.word, left: cols[i], dur: 7 + Math.random() * 3, delay: Math.random() * 1.2 }));
    return { target, items };
  }, [pool, round]);

  const lose = () => {
    if (handled.current === round) return;
    handled.current = round;
    setFlash('bad'); setTimeout(() => setFlash(null), 300);
    setLives((l) => { const n = l - 1; if (n <= 0) setPhase('over'); return n; });
    setRound((r) => r + 1);
  };
  const tap = (id: string) => {
    if (!cur || phase !== 'play' || handled.current === round) return;
    if (id === cur.target.id) {
      handled.current = round;
      setScore((s) => s + 1); setFlash('ok'); setTimeout(() => setFlash(null), 300);
      setRound((r) => r + 1);
    } else lose();
  };
  const start = () => { setScore(0); setLives(LIVES); setRound(0); handled.current = -1; setPhase('play'); };

  return (
    <GameFrame g={g} emoji="🌧️" title={g.rainName} loading={q.isLoading} error={q.isError} empty={!q.isLoading && pool.length < 4}>
      {phase === 'ready' && (
        <div className="lx-pop rounded-3xl bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800 shadow-sm p-6 text-center space-y-3">
          <Mascot who="lexo" pose="bekliyor" size={110} className="mx-auto lx-float" />
          <p className="text-lg font-extrabold text-gray-900 dark:text-white">{g.ready}</p>
          <p className="text-sm text-gray-500 dark:text-slate-400">{g.rainDesc}</p>
          <button onClick={start} className="w-full rounded-2xl py-3 text-sm font-bold text-white" style={{ background: 'linear-gradient(120deg,#06B6D4,#0E7490)' }}>{g.start} ▶</button>
        </div>
      )}
      {phase === 'play' && cur && (
        <>
          <div className="flex justify-between text-sm font-bold text-gray-600 dark:text-slate-300">
            <span>✅ {score}</span><span>{'❤️'.repeat(lives)}</span>
          </div>
          <div className={`rounded-2xl p-3 text-center text-sm font-semibold text-white ${flash === 'bad' ? 'lx-shake' : ''}`} style={{ background: flash === 'ok' ? '#16A34A' : '#0E7490' }}>
            {g.catchWord}: “{cur.target.definition}”
          </div>
          <div key={round} className="relative h-[360px] overflow-hidden rounded-2xl border border-cyan-200 dark:border-cyan-900 bg-gradient-to-b from-cyan-50 to-white dark:from-cyan-950/40 dark:to-slate-900">
            {cur.items.map((it) => (
              <button key={it.id} onClick={() => tap(it.id)}
                onAnimationEnd={() => { if (it.id === cur.target.id) lose(); }}
                className="lx-fall absolute top-0 rounded-full bg-white dark:bg-slate-800 border-2 border-cyan-400 px-3 py-1.5 text-sm font-bold text-gray-900 dark:text-white shadow"
                style={{ left: `${it.left}%`, animationDuration: `${it.dur}s`, animationDelay: `${it.delay}s` }}>
                {it.word}
              </button>
            ))}
          </div>
        </>
      )}
      {phase === 'over' && (
        <ResultCard g={g} emoji="🌈" title={g.rainDone} lines={[`${g.gameOver} ✅ ${score}`]} gradient="linear-gradient(120deg,#06B6D4,#0E7490)" onAgain={() => { setPhase('ready'); setSession((s) => s + 1); }} game="rain" score={Math.min(score, 15)} total={15} />
      )}
    </GameFrame>
  );
}

export default withSource(RainGame);
