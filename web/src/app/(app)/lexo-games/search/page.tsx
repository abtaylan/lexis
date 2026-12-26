'use client';

// app/(app)/lexo-games/search/page.tsx — "Kelime Avı": harf tablosunda saklanan kelimeleri bul
// (ilk ve son harfe dokun). Bulunan kelimenin anlamı gösterilir.
import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useLocale } from '@/lib/i18n';
import { buildGrid, gamesT, lexoGamesApi, lineCells } from '@/lib/lexoGames';
import { GameFrame, ResultCard } from '@/components/lexo/GameFrame';
import { withSource } from '@/components/lexo/SourcePicker';
import { gameSourceParam } from '@/store/gameSource';
import { upperL, playable } from '@/lib/gameText';

const key = (r: number, c: number) => `${r}-${c}`;

function SearchGame() {
  const { locale } = useLocale();
  const g = gamesT(locale);
  const [session, setSession] = useState(0);
  const q = useQuery({ queryKey: ['lexo-game', 'search', session, gameSourceParam() ?? 'system'], queryFn: () => lexoGamesApi.pool(20), staleTime: Infinity, gcTime: 0 });
  const data = useMemo(() => {
    const picks = (q.data ?? []).filter((w) => playable(w.word, 3, 8)).slice(0, 5);
    if (picks.length < 4) return null;
    const { grid, placed } = buildGrid(picks.map((p) => p.word), 9, picks[0].lang);
    const words = placed.map((pl) => ({ ...pl, definition: picks.find((p) => p.word === pl.word)!.definition }));
    return words.length >= 3 ? { grid, words, lang: picks[0].lang } : null;
  }, [q.data]);
  const [first, setFirst] = useState<[number, number] | null>(null);
  const [found, setFound] = useState<string[]>([]);
  const [bad, setBad] = useState(false);

  const foundCells = new Set(data?.words.filter((w) => found.includes(w.word)).flatMap((w) => w.cells.map(([r, c]) => key(r, c))));
  const done = !!data && found.length === data.words.length;

  const tap = (r: number, c: number) => {
    if (!data || done) return;
    if (!first) { setFirst([r, c]); return; }
    const line = lineCells(first, [r, c]);
    setFirst(null);
    if (line) {
      const s = line.map(([a, b]) => data.grid[a][b]).join('');
      const hit = data.words.find((w) => !found.includes(w.word) && (upperL(w.word, data.lang) === s || upperL(w.word, data.lang) === [...s].reverse().join('')));
      if (hit) { setFound((f) => [...f, hit.word]); return; }
    }
    setBad(true); setTimeout(() => setBad(false), 350);
  };
  const again = () => { setFound([]); setFirst(null); setSession((s) => s + 1); };

  return (
    <GameFrame g={g} emoji="🔎" title={g.searchName} loading={q.isLoading} error={q.isError} empty={!q.isLoading && !data}>
      {data && !done && (
        <>
          <p className="text-sm text-gray-500 dark:text-slate-400">{g.searchHint}</p>
          <div className={`grid grid-cols-9 gap-1 ${bad ? 'lx-shake' : ''}`}>
            {data.grid.map((row, r) => row.map((ch, c) => {
              const isFirst = first && first[0] === r && first[1] === c;
              const isFound = foundCells.has(key(r, c));
              return (
                <button key={key(r, c)} onClick={() => tap(r, c)}
                  className={`aspect-square rounded-lg text-sm font-extrabold transition ${isFound ? 'bg-green-500 text-white' : isFirst ? 'bg-sky-500 text-white scale-110' : 'bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-700 text-gray-800 dark:text-slate-100 hover:border-sky-400'}`}>
                  {ch}
                </button>
              );
            }))}
          </div>
          <div className="space-y-1.5">
            {data.words.map((w) => (
              <div key={w.word} className={`rounded-xl border px-3 py-2 text-sm ${found.includes(w.word) ? 'bg-green-50 dark:bg-green-500/10 border-green-400 lx-pop' : 'bg-white dark:bg-slate-900 border-gray-200 dark:border-slate-700'}`}>
                <span className={`font-extrabold uppercase tracking-wide ${found.includes(w.word) ? 'text-green-700 dark:text-green-400' : 'text-gray-900 dark:text-white'}`}>{upperL(w.word, data.lang)}</span>
                {found.includes(w.word) && <span className="text-gray-500 dark:text-slate-400"> — {w.definition}</span>}
              </div>
            ))}
          </div>
        </>
      )}
      {done && <ResultCard g={g} emoji="🔎" title={g.searchDone} lines={[`${found.length}/${data!.words.length}`]} gradient="linear-gradient(120deg,#0EA5E9,#0369A1)" onAgain={again} game="search" score={found.length} total={data!.words.length} />}
    </GameFrame>
  );
}

export default withSource(SearchGame);
