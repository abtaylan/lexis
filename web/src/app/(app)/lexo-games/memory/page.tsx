'use client';

// app/(app)/lexo-games/memory/page.tsx — "Hafıza Kartları": kelime kartını anlam kartıyla eşleştir.
import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useLocale } from '@/lib/i18n';
import { gamesT, lexoGamesApi, shuffle } from '@/lib/lexoGames';
import { GameFrame, ResultCard } from '@/components/lexo/GameFrame';
import { withSource } from '@/components/lexo/SourcePicker';
import { gameSourceParam } from '@/store/gameSource';

interface Card { key: string; pair: string; kind: 'w' | 'd'; text: string }
const MAX_PAIRS = 6;

function MemoryGame() {
  const { locale } = useLocale();
  const g = gamesT(locale);
  const [session, setSession] = useState(0);
  const q = useQuery({ queryKey: ['lexo-game', 'memory', session, gameSourceParam() ?? 'system'], queryFn: () => lexoGamesApi.pool(MAX_PAIRS), staleTime: Infinity, gcTime: 0 });
  const PAIRS = Math.max(4, Math.min(MAX_PAIRS, q.data?.length ?? MAX_PAIRS)); // küçük setlerde daha az çift
  const [cards, setCards] = useState<Card[]>([]);
  const [open, setOpen] = useState<string[]>([]);
  const [matched, setMatched] = useState<string[]>([]);
  const [moves, setMoves] = useState(0);
  const [lock, setLock] = useState(false);

  useEffect(() => {
    if (!q.data || q.data.length < PAIRS) return;
    const list = q.data.slice(0, PAIRS);
    setCards(shuffle(list.flatMap((w) => [
      { key: `${w.id}-w`, pair: w.id, kind: 'w' as const, text: w.word },
      { key: `${w.id}-d`, pair: w.id, kind: 'd' as const, text: w.definition },
    ])));
    setOpen([]); setMatched([]); setMoves(0); setLock(false);
  }, [q.data]);

  const flip = (c: Card) => {
    if (lock || open.includes(c.key) || matched.includes(c.pair)) return;
    const next = [...open, c.key];
    setOpen(next);
    if (next.length === 2) {
      setMoves((m) => m + 1);
      const [a, b] = next.map((k) => cards.find((x) => x.key === k)!);
      if (a.pair === b.pair) { setMatched((m) => [...m, a.pair]); setOpen([]); }
      else { setLock(true); setTimeout(() => { setOpen([]); setLock(false); }, 900); }
    }
  };
  const done = cards.length > 0 && matched.length === PAIRS;
  const stars = moves <= PAIRS + 2 ? 3 : moves <= PAIRS * 2 ? 2 : 1;

  return (
    <GameFrame g={g} emoji="🃏" title={g.memoryName} loading={q.isLoading} error={q.isError} empty={!q.isLoading && (q.data?.length ?? 0) < PAIRS}>
      {!done ? (
        <>
          <div className="flex items-center justify-between text-sm text-gray-500 dark:text-slate-400">
            <span>{g.memoryHint}</span><span className="font-bold">{g.moves}: {moves}</span>
          </div>
          <div className="grid grid-cols-3 gap-2.5">
            {cards.map((c) => {
              const faceUp = open.includes(c.key) || matched.includes(c.pair);
              const isMatched = matched.includes(c.pair);
              return (
                <button key={c.key} onClick={() => flip(c)}
                  className={`min-h-[92px] rounded-2xl border-2 p-2 flex items-center justify-center text-center transition ${faceUp
                    ? isMatched ? 'bg-green-50 dark:bg-green-500/10 border-green-500' : 'bg-amber-50 dark:bg-amber-500/10 border-amber-400 lx-pop'
                    : 'border-transparent text-white'}`}
                  style={faceUp ? undefined : { background: 'linear-gradient(135deg,#F59E0B,#D97706)' }}>
                  {faceUp
                    ? <span className={c.kind === 'w' ? 'text-base font-extrabold text-gray-900 dark:text-white' : 'text-[11px] leading-tight text-gray-700 dark:text-slate-200'}>{c.text}</span>
                    : <span className="text-3xl">❓</span>}
                </button>
              );
            })}
          </div>
        </>
      ) : (
        <ResultCard g={g} emoji={'⭐'.repeat(stars)} title={g.memoryDone} lines={[`${g.moves}: ${moves}`]} gradient="linear-gradient(120deg,#F59E0B,#D97706)" onAgain={() => setSession((s) => s + 1)} game="memory" score={stars} total={3} />
      )}
    </GameFrame>
  );
}

export default withSource(MemoryGame);
