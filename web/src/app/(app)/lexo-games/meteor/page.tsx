'use client';

// app/(app)/lexo-games/meteor/page.tsx — "Kelime Meteoru" (C2, 26 Aralık 2026): düşen anlamı kelimesini yazarak yok et.
import { useEffect, useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useLocale } from '@/lib/i18n';
import { gamesT, lexoGamesApi, shuffle } from '@/lib/lexoGames';
import { Mascot } from '@/components/Mascot';
import { GameFrame, ResultCard } from '@/components/lexo/GameFrame';
import { withSource } from '@/components/lexo/SourcePicker';
import { gameSourceParam } from '@/store/gameSource';
import { playable } from '@/lib/gameText';
import { METEOR_TICK, newMeteorState, shootMeteor, stepMeteors, type MeteorState } from '@/lib/meteor';

const FIELD_H = 380;

function MeteorGame() {
  const { locale } = useLocale();
  const g = gamesT(locale);
  const [session, setSession] = useState(0);
  const q = useQuery({ queryKey: ['lexo-game', 'meteor', session, gameSourceParam() ?? 'system'], queryFn: () => lexoGamesApi.pool(40), staleTime: Infinity, gcTime: 0 });
  const pool = useMemo(() => shuffle((q.data ?? []).filter((w) => playable(w.word, 2, gameSourceParam() ? 24 : 14, true))), [q.data]);
  const [playing, setPlaying] = useState(false);
  const [state, setState] = useState<MeteorState>(() => newMeteorState(0));
  const [now, setNow] = useState(0);
  const [text, setText] = useState('');
  const over = playing && state.lives <= 0;
  const running = playing && !over;

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      const t = Date.now();
      setNow(t);
      setState((s) => stepMeteors(s, pool, t));
    }, METEOR_TICK);
    return () => clearInterval(id);
  }, [running, pool]);

  const start = () => { const t = Date.now(); setNow(t); setState(newMeteorState(t)); setText(''); setPlaying(true); };
  const type = (v: string) => {
    const hit = shootMeteor(state, v, Date.now());
    if (hit) { setState(hit); setText(''); } else setText(v);
  };
  const again = () => { setPlaying(false); setSession((s) => s + 1); };

  return (
    <GameFrame g={g} emoji="☄️" title={g.meteorName} loading={q.isLoading} error={q.isError} empty={!q.isLoading && pool.length < 4}>
      {!playing ? (
        <div className="lx-pop rounded-3xl bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800 shadow-sm p-6 text-center space-y-3">
          <Mascot who="lexo" pose="bekliyor" size={110} className="mx-auto lx-float" />
          <p className="text-lg font-extrabold text-gray-900 dark:text-white">{g.ready}</p>
          <p className="text-sm text-gray-500 dark:text-slate-400">{g.meteorDesc}</p>
          <button onClick={start} className="w-full rounded-2xl py-3 text-sm font-bold text-white" style={{ background: 'linear-gradient(120deg,#6366F1,#4338CA)' }}>{g.start} ▶</button>
        </div>
      ) : running ? (
        <>
          <div className="flex justify-between text-sm font-bold text-gray-600 dark:text-slate-300">
            <span>☄️ {state.destroyed}</span><span>{'❤️'.repeat(state.lives)}</span>
          </div>
          <input value={text} onChange={(e) => type(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' && !e.nativeEvent.isComposing) setText(''); }}
            autoFocus placeholder={g.typeIt} aria-label={g.typeIt} autoCapitalize="none" autoCorrect="off" autoComplete="off" spellCheck={false} dir="auto"
            className="w-full rounded-2xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-3 text-lg font-bold text-gray-900 dark:text-white" />
          <div className="relative overflow-hidden rounded-2xl bg-indigo-950" style={{ height: FIELD_H }}>
            {state.meteors.map((mt) => (
              <div key={mt.key} dir="auto" className="absolute w-[46%] rounded-2xl border-2 border-orange-400 bg-orange-50 p-2 text-center text-xs font-bold text-gray-900 line-clamp-3"
                style={{ left: `${mt.lane}%`, top: Math.min(1, (now - mt.born) / mt.dur) * (FIELD_H - 64) }}>
                ☄️ {mt.word.definition}
              </div>
            ))}
          </div>
        </>
      ) : (
        <ResultCard g={g} emoji="🚀" title={g.meteorDone} lines={[`${g.gameOver} ☄️ ${state.destroyed}`]} gradient="linear-gradient(120deg,#6366F1,#4338CA)" onAgain={again} game="meteor" score={Math.min(state.destroyed, 20)} total={20} />
      )}
    </GameFrame>
  );
}

export default withSource(MeteorGame);
