'use client';

// app/(app)/lexo-games/sort/page.tsx — "Sepet Atölyesi" (C5, 26 Aralık 2026): sepete sürükle ya da seviyeye göre sırala.
import { useEffect, useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useLocale } from '@/lib/i18n';
import { gamesT, lexoGamesApi, type SortMode, type SortWord } from '@/lib/lexoGames';
import { Mascot } from '@/components/Mascot';
import { GameFrame, ResultCard } from '@/components/lexo/GameFrame';
import { withSource } from '@/components/lexo/SourcePicker';
import { gameSourceParam } from '@/store/gameSource';
import { BASKETS, SORT_SECONDS, buildOrderRounds, orderScore } from '@/lib/sortGame';

/** Sürüklenebilir kart; bırakıldığı sepet `data-basket` ile bulunur. */
function DragCard({ text, onDrop }: { text: string; onDrop: (basket: string) => void }) {
  const [drag, setDrag] = useState<{ x: number; y: number; dx: number; dy: number } | null>(null);
  return (
    <div
      dir="auto"
      onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); setDrag({ x: e.clientX, y: e.clientY, dx: 0, dy: 0 }); }}
      onPointerMove={(e) => { if (drag) setDrag({ ...drag, dx: e.clientX - drag.x, dy: e.clientY - drag.y }); }}
      onPointerCancel={() => setDrag(null)}
      onPointerUp={(e) => {
        const target = document.elementsFromPoint(e.clientX, e.clientY).map((el) => el.closest<HTMLElement>('[data-basket]')).find(Boolean);
        setDrag(null);
        if (target?.dataset.basket) onDrop(target.dataset.basket);
      }}
      className="relative z-10 mx-auto w-fit cursor-grab touch-none select-none rounded-2xl border-2 border-amber-600 bg-amber-50 px-8 py-5 text-2xl font-extrabold text-gray-900 shadow"
      style={drag ? { transform: `translate(${drag.dx}px, ${drag.dy}px)` } : undefined}
    >
      {text}
    </div>
  );
}

function SortGame() {
  const { locale } = useLocale();
  const g = gamesT(locale);
  const [session, setSession] = useState(0);
  const [mode, setMode] = useState<SortMode>('type');
  const custom = !!gameSourceParam();
  const active: SortMode = custom && mode !== 'type' ? 'type' : mode;
  const q = useQuery({ queryKey: ['lexo-game', 'sort', active, session, gameSourceParam() ?? 'system'], queryFn: () => lexoGamesApi.sort(active), staleTime: Infinity, gcTime: 0 });
  const words = useMemo(() => q.data ?? [], [q.data]);
  const rounds = useMemo(() => (active === 'order' ? buildOrderRounds(words) : []), [words, active]);
  const [phase, setPhase] = useState<'ready' | 'play' | 'over'>('ready');
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [left, setLeft] = useState(SORT_SECONDS);
  const [miss, setMiss] = useState<{ word: string; category: string } | null>(null);
  const [picked, setPicked] = useState<SortWord[]>([]);

  useEffect(() => {
    if (phase !== 'play' || active === 'order') return;
    const end = Date.now() + SORT_SECONDS * 1000;
    const id = setInterval(() => {
      const s = Math.max(0, Math.ceil((end - Date.now()) / 1000));
      setLeft(s);
      if (s === 0) setPhase('over');
    }, 250);
    return () => clearInterval(id);
  }, [phase, active]);

  const cur = words.length ? words[idx % words.length] : null;
  const baskets = BASKETS[active === 'level' ? 'level' : 'type'];
  const label = (b: string) => (b === 'noun' ? g.catNoun : b === 'verb' ? g.catVerb : b === 'adjective' ? g.catAdj : `${b}1–${b}2`);
  const start = () => { setIdx(0); setScore(0); setLeft(SORT_SECONDS); setMiss(null); setPicked([]); setPhase('play'); };
  const drop = (basket: string) => {
    if (!cur || phase !== 'play') return;
    if (basket === cur.category) { setScore((s) => s + 1); setMiss(null); } else setMiss({ word: cur.word, category: cur.category });
    setIdx((i) => i + 1);
  };
  const round = rounds[idx] ?? [];
  const full = round.length > 0 && picked.length === round.length;
  const pick = (w: SortWord) => { if (!picked.some((p) => p.id === w.id)) setPicked((p) => [...p, w]); };
  const nextRound = () => {
    setScore((s) => s + orderScore(picked));
    setPicked([]);
    if (idx + 1 >= rounds.length) setPhase('over'); else setIdx((i) => i + 1);
  };
  const again = () => { setPhase('ready'); setSession((s) => s + 1); };
  const modes: [SortMode, string][] = [['type', g.sortByType], ['level', g.sortByLevel], ['order', g.sortOrder]];
  const done = active === 'order' ? { score, total: rounds.reduce((n, r) => n + r.length, 0) } : { score: Math.min(score, 20), total: 20 };

  const primary = 'w-full rounded-2xl py-3 text-sm font-bold text-white';
  const brown = { background: 'linear-gradient(120deg,#D97706,#92400E)' };

  return (
    <GameFrame g={g} emoji="🧺" title={g.sortName} loading={q.isLoading} error={q.isError} empty={!q.isLoading && words.length < 6}>
      {phase === 'ready' && (
        <div className="lx-pop rounded-3xl bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800 shadow-sm p-6 text-center space-y-3">
          <Mascot who="lexa" pose="mutlu" size={100} className="mx-auto lx-float" />
          <p className="text-sm text-gray-500 dark:text-slate-400">{g.sortDesc}</p>
          {modes.map(([id, text]) => (
            <button key={id} type="button" disabled={custom && id !== 'type'} aria-pressed={active === id} onClick={() => setMode(id)}
              className={`w-full rounded-2xl border-2 py-2.5 text-sm font-bold text-gray-900 dark:text-white disabled:opacity-40 ${active === id ? 'border-amber-600' : 'border-gray-200 dark:border-slate-700'}`}>
              {text}
            </button>
          ))}
          <p className="text-xs text-gray-400">{g.sortTheme} — {g.soon}</p>
          {custom && <p className="text-xs text-gray-400">{g.sortSystemOnly}</p>}
          <button onClick={start} className={primary} style={brown}>{g.start} ▶</button>
        </div>
      )}

      {phase === 'play' && active !== 'order' && cur && (
        <>
          <div className="flex justify-between text-sm font-bold text-gray-600 dark:text-slate-300">
            <span>✅ {score}</span><span>⏱ {left} {g.seconds}</span>
          </div>
          <p className="text-center text-xs text-gray-500">{g.sortHint}</p>
          <DragCard key={idx} text={cur.word} onDrop={drop} />
          <p className="min-h-5 text-center text-xs text-red-600">{miss ? `❌ ${miss.word} → ${label(miss.category)}` : ''}</p>
          <div className="flex gap-3 pt-6">
            {baskets.map((b) => (
              <button key={b} type="button" data-basket={b} onClick={() => drop(b)}
                className="flex min-h-28 flex-1 flex-col items-center justify-center rounded-2xl border-2 border-dashed border-amber-600 bg-white dark:bg-slate-900 font-extrabold text-gray-900 dark:text-white">
                <span className="text-3xl" aria-hidden>🧺</span>{label(b)}
              </button>
            ))}
          </div>
        </>
      )}

      {phase === 'play' && active === 'order' && (
        <div className="space-y-2">
          <p className="text-center text-xs text-gray-500">{g.round} {idx + 1}/{rounds.length} · {g.orderHint}</p>
          {round.map((w) => {
            const n = picked.findIndex((p) => p.id === w.id);
            const ok = full && picked.map((p) => p.category).sort()[n] === w.category;
            return (
              <button key={w.id} type="button" dir="auto" onClick={() => pick(w)}
                className={`flex w-full justify-between rounded-2xl border-2 bg-white dark:bg-slate-900 p-4 text-lg font-bold text-gray-900 dark:text-white ${full ? (ok ? 'border-green-500' : 'border-red-500') : n >= 0 ? 'border-amber-600' : 'border-gray-200 dark:border-slate-700'}`}>
                <span>{w.word}</span><span className="text-sm text-gray-400">{n >= 0 ? n + 1 : ''}{full ? ` · ${w.category}` : ''}</span>
              </button>
            );
          })}
          {full
            ? <button type="button" className={primary} style={brown} onClick={nextRound}>{idx + 1 >= rounds.length ? g.finish : g.next}</button>
            : <button type="button" className={`${primary} bg-gray-500`} onClick={() => setPicked([])}>{g.reset}</button>}
        </div>
      )}

      {phase === 'over' && (
        <ResultCard g={g} emoji="🧺" title={g.sortDone} lines={[`${g.gameOver} ✅ ${score}`]} gradient="linear-gradient(120deg,#D97706,#92400E)" onAgain={again} game="sort" score={done.score} total={done.total} />
      )}
    </GameFrame>
  );
}

export default withSource(SortGame);
