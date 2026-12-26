'use client';

// app/(app)/lexo-games/defense/page.tsx — "Kule Savunma" (E4, 26 Aralık 2026). Mobil: mobile/src/app/(app)/lexo-defense.tsx
import { useEffect, useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useLocale } from '@/lib/i18n';
import { defenseFill, defenseT } from '@/lib/defenseStrings';
import { gamesT, lexoGamesApi, shuffle, type PoolWord } from '@/lib/lexoGames';
import { GameFrame, ResultCard } from '@/components/lexo/GameFrame';
import { Mascot } from '@/components/Mascot';
import { withSource } from '@/components/lexo/SourcePicker';
import { gameSourceParam } from '@/store/gameSource';
import { LIVES, SLOTS, TICK, WAVES, build, buildSlot, isLost, isWon, newDefense, step, wavesCleared, type Defense, type TowerKind } from '@/lib/towerDefense';

const GRADIENT = 'linear-gradient(120deg,#166534,#14532D)';
const ICON: Record<TowerKind, string> = { archer: '🏹', ice: '❄️' };
const BOX = 'rounded-2xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-4';

function question(words: PoolWord[], n: number) {
  const word = words[n % words.length];
  const others = shuffle(words.map((w) => w.definition).filter((d) => d !== word.definition)).slice(0, 3);
  return { word, options: shuffle([word.definition, ...others]) };
}

function DefenseGame() {
  const { locale } = useLocale();
  const g = gamesT(locale);
  const t = defenseT(locale);
  const [session, setSession] = useState(0);
  const q = useQuery({ queryKey: ['lexo-game', 'defense', session, gameSourceParam() ?? 'system'], queryFn: () => lexoGamesApi.pool(30), staleTime: Infinity, gcTime: 0 });
  const words = useMemo(() => shuffle(q.data ?? []), [q.data]);
  const [game, setGame] = useState<Defense | null>(null);
  const [kind, setKind] = useState<TowerKind>('archer');
  const [asked, setAsked] = useState(0);
  const [missed, setMissed] = useState<PoolWord | null>(null);
  const over = game !== null && (isWon(game) || isLost(game));
  const running = game !== null && !over;
  const current = useMemo(() => (words.length >= 4 ? question(words, asked) : null), [words, asked]);

  useEffect(() => {
    if (!running) return;
    // Sekme arka plandayken oyun durur.
    const id = setInterval(() => { if (!document.hidden) setGame((d) => (d ? step(d) : d)); }, TICK * 1000);
    return () => clearInterval(id);
  }, [running]);
  // Yanlışta doğru anlam kısa süre gösterilir, sonra yeni soru gelir.
  useEffect(() => {
    if (!missed) return;
    const id = setTimeout(() => { setMissed(null); setAsked((n) => n + 1); }, 2000);
    return () => clearTimeout(id);
  }, [missed]);

  const start = () => { setGame(newDefense()); setAsked(0); setMissed(null); };
  const answer = (option: string) => {
    if (!current || missed) return;
    if (option !== current.word.definition) { setMissed(current.word); return; }
    setGame((d) => (d ? build(d, kind) : d));
    setAsked((n) => n + 1);
  };
  const again = () => { setGame(null); setSession((s) => s + 1); };

  return (
    <GameFrame g={g} emoji="🏰" title={g.defenseName} loading={q.isLoading} error={q.isError} empty={!q.isLoading && words.length < 4}>
      {!game ? (
        <div className={`${BOX} flex flex-col items-center gap-2 text-center`}>
          <span className="text-6xl">🏰</span>
          <p className="text-sm text-gray-500 dark:text-slate-400">{g.defenseDesc}</p>
          <button type="button" onClick={start} className="w-full rounded-2xl py-3 font-extrabold text-white" style={{ background: GRADIENT }}>{g.start} ▶</button>
        </div>
      ) : over ? (
        <ResultCard g={g} emoji={isWon(game) ? '🏆' : '🏚️'} title={isWon(game) ? t.won : t.lost} lines={[defenseFill(t.summary, { n: game.kills })]} gradient={GRADIENT} onAgain={again} game="defense" score={wavesCleared(game)} total={WAVES} />
      ) : (
        <div className="space-y-3">
          <div className="flex justify-between font-extrabold text-gray-900 dark:text-slate-100">
            <span>{defenseFill(t.wave, { n: game.wave, total: WAVES })}</span>
            <span>{'❤️'.repeat(game.lives)}{'🖤'.repeat(LIVES - game.lives)}</span>
          </div>
          {/* Saha her dilde soldan sağa akar. */}
          <div dir="ltr" className="relative h-36 overflow-hidden rounded-2xl" style={{ backgroundColor: '#14532D' }}>
            <div className="absolute inset-x-0 h-8" style={{ top: 82, backgroundColor: '#A16207' }} />
            {SLOTS.map((slot, i) => {
              const tower = game.towers[i];
              return (
                <div key={slot} className={`absolute flex h-16 w-11 flex-col items-center justify-center rounded-lg border ${game.shots.includes(i) ? 'border-2 border-yellow-300' : 'border-white/30'} ${tower ? '' : 'border-dashed'}`} style={{ left: `${slot * 86}%`, top: 12 }}>
                  {tower ? <><span className="text-2xl">{ICON[tower.kind]}</span><span className="text-[10px] text-yellow-300">{'★'.repeat(tower.level)}</span></> : null}
                </div>
              );
            })}
            {game.foes.map((f) => (
              <div key={f.key} className="absolute flex flex-col items-center" style={{ left: `${f.pos * 86}%`, top: f.boss ? 76 : 84 }}>
                <span className={f.boss ? 'text-3xl' : 'text-xl'}>{f.boss ? '👹' : f.slow > 0 ? '🥶' : '👾'}</span>
                <span className="block h-1 w-7" style={{ backgroundColor: '#450A0A' }}>
                  <span className="block h-full bg-red-400" style={{ width: `${Math.max(0, (100 * f.hp) / f.max)}%` }} />
                </span>
              </div>
            ))}
            <div className="absolute right-0 flex flex-col items-center" style={{ top: 56 }}>
              <Mascot who="lexa" pose="mutlu" size={32} />
              <span className="text-3xl">🏰</span>
            </div>
          </div>
          <div className="flex gap-2">
            {(['archer', 'ice'] as TowerKind[]).map((k) => (
              <button key={k} type="button" aria-pressed={kind === k} onClick={() => setKind(k)}
                className={`flex-1 rounded-full border py-2 font-extrabold ${kind === k ? 'border-green-800 bg-green-800 text-white' : 'border-gray-200 dark:border-slate-700 text-gray-900 dark:text-slate-100'}`}>
                {ICON[k]} {t[k]}
              </button>
            ))}
          </div>
          {current ? (
            <div className="space-y-2">
              <p className="text-center text-xs text-gray-500">{buildSlot(game) < 0 ? t.full : t.ask}</p>
              <p dir="auto" className="text-center text-2xl font-extrabold text-gray-900 dark:text-slate-100">{current.word.word}</p>
              {missed ? (
                <p role="status" className="text-center font-extrabold text-rose-600">{defenseFill(t.wrong, { word: missed.word, meaning: missed.definition })}</p>
              ) : current.options.map((option) => (
                <button key={option} type="button" dir="auto" onClick={() => answer(option)}
                  className="w-full rounded-2xl border-2 border-gray-200 dark:border-slate-700 p-3 font-bold text-gray-900 dark:text-slate-100">
                  {option}
                </button>
              ))}
            </div>
          ) : null}
        </div>
      )}
    </GameFrame>
  );
}

export default withSource(DefenseGame);
