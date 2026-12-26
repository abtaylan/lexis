'use client';

// app/(app)/lexo-games/train/page.tsx — "Hızlı Tren": 30 saniyede kelime + anlam doğru mu yanlış mı?
import { useCallback, useEffect, useRef, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useLocale } from '@/lib/i18n';
import { gamesT, lexoGamesApi, type PoolWord } from '@/lib/lexoGames';
import { Mascot } from '@/components/Mascot';
import { GameFrame, ResultCard } from '@/components/lexo/GameFrame';
import { withSource } from '@/components/lexo/SourcePicker';
import { gameSourceParam } from '@/store/gameSource';

const DURATION = 30;
interface Card { word: string; shown: string; truth: boolean }

function makeCard(pool: PoolWord[]): Card {
  const w = pool[Math.floor(Math.random() * pool.length)];
  if (Math.random() < 0.5) return { word: w.word, shown: w.definition, truth: true };
  const others = pool.filter((x) => x.id !== w.id);
  return { word: w.word, shown: others[Math.floor(Math.random() * others.length)].definition, truth: false };
}

function TrainGame() {
  const { locale } = useLocale();
  const g = gamesT(locale);
  const [session, setSession] = useState(0);
  const q = useQuery({ queryKey: ['lexo-game', 'train', session, gameSourceParam() ?? 'system'], queryFn: () => lexoGamesApi.pool(30), staleTime: Infinity, gcTime: 0 });
  const pool = q.data ?? [];
  const [phase, setPhase] = useState<'ready' | 'play' | 'over'>('ready');
  const [left, setLeft] = useState(DURATION);
  const [card, setCard] = useState<Card | null>(null);
  const [right, setRight] = useState(0);
  const [wrong, setWrong] = useState(0);
  const [streak, setStreak] = useState(0);
  const [best, setBest] = useState(0);
  const [flash, setFlash] = useState<'ok' | 'bad' | null>(null);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  const start = () => { setRight(0); setWrong(0); setStreak(0); setBest(0); setLeft(DURATION); setCard(makeCard(pool)); setPhase('play'); };
  useEffect(() => {
    if (phase !== 'play') return;
    timer.current = setInterval(() => setLeft((l) => l - 1), 1000);
    return () => { if (timer.current) clearInterval(timer.current); };
  }, [phase]);
  useEffect(() => { if (phase === 'play' && left <= 0) setPhase('over'); }, [left, phase]);

  const answer = useCallback((said: boolean) => {
    if (phase !== 'play' || !card) return;
    const ok = said === card.truth;
    setFlash(ok ? 'ok' : 'bad');
    setTimeout(() => setFlash(null), 250);
    if (ok) { setRight((r) => r + 1); setStreak((s) => { const n = s + 1; setBest((b) => Math.max(b, n)); return n; }); }
    else { setWrong((w) => w + 1); setStreak(0); }
    setCard(makeCard(pool));
  }, [phase, card, pool]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'ArrowRight') answer(true); if (e.key === 'ArrowLeft') answer(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [answer]);

  const pct = ((DURATION - left) / DURATION) * 100;
  return (
    <GameFrame g={g} emoji="🚂" title={g.trainName} loading={q.isLoading} error={q.isError} empty={!q.isLoading && pool.length < 4}>
      {phase === 'ready' && (
        <div className="lx-pop rounded-3xl bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800 shadow-sm p-6 text-center space-y-3">
          <Mascot who="lexo" pose="merhaba" size={110} className="mx-auto lx-float" />
          <p className="text-lg font-extrabold text-gray-900 dark:text-white">{g.ready}</p>
          <p className="text-sm text-gray-500 dark:text-slate-400">{g.trainDesc}</p>
          <button onClick={start} className="w-full rounded-2xl py-3 text-sm font-bold text-white" style={{ background: 'linear-gradient(120deg,#3B82F6,#1D4ED8)' }}>{g.start} ▶</button>
        </div>
      )}
      {phase === 'play' && card && (
        <>
          <div className="relative h-8 rounded-full bg-gray-100 dark:bg-slate-800 overflow-hidden">
            <div className="h-full bg-blue-500/30" style={{ width: `${pct}%`, transition: 'width 1s linear' }} />
            <span className="absolute top-0.5 text-xl" style={{ left: `calc(${pct}% - 14px)`, transition: 'left 1s linear' }}>🚂</span>
          </div>
          <div className="flex justify-between text-sm font-bold text-gray-600 dark:text-slate-300">
            <span>⏱ {left}{g.seconds}</span><span>✅ {right}</span><span>🔥 {streak}</span>
          </div>
          <div className={`rounded-3xl border-2 p-6 text-center bg-white dark:bg-slate-900 transition ${flash === 'ok' ? 'border-green-500' : flash === 'bad' ? 'border-red-400 lx-shake' : 'border-gray-100 dark:border-slate-800'}`}>
            <p className="text-3xl font-extrabold text-gray-900 dark:text-white">{card.word}</p>
            <p className="mt-3 text-base text-gray-600 dark:text-slate-300">= {card.shown}</p>
            <p className="mt-3 text-xs text-gray-400">{g.isMeaning}</p>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <button onClick={() => answer(false)} className="rounded-2xl py-4 text-base font-extrabold text-white bg-red-500 hover:bg-red-600">✗ {g.no}</button>
            <button onClick={() => answer(true)} className="rounded-2xl py-4 text-base font-extrabold text-white bg-green-500 hover:bg-green-600">✓ {g.yes}</button>
          </div>
        </>
      )}
      {phase === 'over' && (
        <ResultCard g={g} emoji="🚉" title={g.trainDone} lines={[`✅ ${right}  ·  ❌ ${wrong}`, `${g.best}: ${best}`]} gradient="linear-gradient(120deg,#3B82F6,#1D4ED8)" onAgain={() => { setPhase('ready'); setSession((s) => s + 1); }} game="train" score={Math.min(right, 20)} total={20} />
      )}
    </GameFrame>
  );
}

export default withSource(TrainGame);
