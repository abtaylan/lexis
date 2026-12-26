'use client';

// app/(app)/lexo-games/tabu/page.tsx — "Anlat Bakalım" (B5, 26 Aralık 2026): tek cihazda takımlı Tabu. Mobil: mobile/src/app/(app)/lexo-tabu.tsx
import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useLocale } from '@/lib/i18n';
import { tabuT } from '@/lib/tabuStrings';
import { gamesT, lexoGamesApi } from '@/lib/lexoGames';
import { GameFrame, ResultCard } from '@/components/lexo/GameFrame';

const GRADIENT = 'linear-gradient(120deg,#DB2777,#9D174D)';
const PASS_LIMIT = 3;
const BOX = 'rounded-2xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-5 text-center';
const BTN = 'w-full rounded-2xl px-4 py-3.5 font-extrabold text-white disabled:opacity-40';
type Phase = 'setup' | 'ready' | 'play' | 'turnEnd' | 'done';

function Chips<T extends string | number>({ label, value, options, onChange }: { label: string; value: T; options: [T, string][]; onChange: (v: T) => void }) {
  return (
    <div className="space-y-1.5">
      <p className="text-xs font-extrabold text-gray-400 dark:text-slate-500">{label}</p>
      <div className="flex flex-wrap gap-2">
        {options.map(([v, text]) => (
          <button key={String(v)} type="button" aria-pressed={v === value} onClick={() => onChange(v)}
            className={`rounded-full border px-3.5 py-2 text-sm font-bold ${v === value ? 'border-pink-700 bg-pink-700 text-white' : 'border-gray-200 dark:border-slate-700 text-gray-800 dark:text-slate-100'}`}>
            {text}
          </button>
        ))}
      </div>
    </div>
  );
}

export default function TabuGame() {
  const { locale } = useLocale();
  const g = gamesT(locale);
  const t = tabuT(locale);
  const [phase, setPhase] = useState<Phase>('setup');
  const [teams, setTeams] = useState(2);
  const [seconds, setSeconds] = useState(60);
  const [turns, setTurns] = useState(2);
  const [level, setLevel] = useState('beginner');
  const [session, setSession] = useState(0);
  const [turn, setTurn] = useState(0);
  const [card, setCard] = useState(0);
  const [scores, setScores] = useState<number[]>([]);
  const [turnScore, setTurnScore] = useState(0);
  const [passes, setPasses] = useState(0);
  const [left, setLeft] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [shown, setShown] = useState(false);
  const q = useQuery({ queryKey: ['lexo-game', 'tabu', level, session], queryFn: () => lexoGamesApi.tabu(level), enabled: phase !== 'setup', staleTime: Infinity, gcTime: 0 });
  const cards = q.data?.cards ?? [];
  const cur = cards.length ? cards[card % cards.length] : undefined;
  const team = turn % teams;

  useEffect(() => {
    if (phase !== 'play') return;
    const id = setTimeout(() => {
      if (left <= 1) { setLeft(0); setPhase('turnEnd'); }
      else setLeft(left - 1);
    }, 1000);
    return () => clearTimeout(id);
  }, [phase, left]);

  const begin = () => { setTurn(0); setCard(0); setCorrect(0); setScores(Array(teams).fill(0)); setSession((s) => s + 1); setPhase('ready'); };
  const startTurn = () => { setTurnScore(0); setPasses(0); setShown(false); setLeft(seconds); setPhase('play'); };
  const answer = (delta: number) => {
    setTurnScore((s) => s + delta);
    setScores((all) => all.map((v, i) => (i === team ? v + delta : v)));
    if (delta > 0) setCorrect((n) => n + 1);
    setCard((n) => n + 1);
    setShown(false);
  };
  const skip = () => { setPasses((n) => n + 1); setCard((n) => n + 1); setShown(false); };
  const endTurn = () => {
    if (turn + 1 >= teams * turns) { setPhase('done'); return; }
    setTurn(turn + 1); setCard((n) => n + 1); setPhase('ready');
  };

  const top = scores.reduce((a, b) => Math.max(a, b), -999);
  const winners = scores.filter((v) => v === top).length;
  const winner = scores.indexOf(top);
  const scoreLines = scores.map((v, i) => `${t.team} ${i + 1}: ${v}`);

  return (
    <GameFrame g={g} emoji="🤐" title={g.tabuName} noSource loading={phase !== 'setup' && q.isLoading} error={q.isError} empty={phase !== 'setup' && !q.isLoading && !q.isError && cards.length < 5} emptyText={g.empty}>
      {phase === 'setup' ? (
        <div className="space-y-4">
          <p className="text-sm text-gray-600 dark:text-slate-300">{t.intro}</p>
          <Chips label={t.teams} value={teams} onChange={setTeams} options={[[2, '2'], [3, '3'], [4, '4']]} />
          <Chips label={t.seconds} value={seconds} onChange={setSeconds} options={[[60, '60'], [90, '90'], [120, '120']]} />
          <Chips label={t.turns} value={turns} onChange={setTurns} options={[[1, '1'], [2, '2'], [3, '3']]} />
          <Chips label={t.level} value={level} onChange={setLevel} options={[['beginner', t.levelA], ['intermediate', t.levelB], ['advanced', t.levelC]]} />
          <button type="button" className={BTN} style={{ background: GRADIENT }} onClick={begin}>{t.start}</button>
        </div>
      ) : phase === 'ready' ? (
        <div className="space-y-4">
          <div className={BOX}>
            <p className="text-2xl font-extrabold text-gray-900 dark:text-slate-100">{t.passTo.replace('{n}', String(team + 1))}</p>
            {scoreLines.map((l) => <p key={l} className="mt-1 text-gray-500 dark:text-slate-400">{l}</p>)}
          </div>
          <button type="button" className={BTN} style={{ background: GRADIENT }} onClick={startTurn}>{t.ready}</button>
        </div>
      ) : phase === 'play' && cur ? (
        <div className="space-y-3">
          <div className="flex justify-between font-extrabold text-gray-900 dark:text-slate-100">
            <span>{t.team} {team + 1}: {turnScore}</span>
            <span className={left <= 10 ? 'text-red-600' : ''}>⏱ {left}</span>
          </div>
          <div className={BOX}>
            <p className="text-xs text-gray-500">{t.explain}</p>
            <p dir="auto" className="my-2 text-3xl font-extrabold text-gray-900 dark:text-slate-100">{cur.word}</p>
            <button type="button" dir="auto" className="text-sm text-gray-500" onClick={() => setShown((v) => !v)}>{shown ? cur.meaning : `👁 ${t.meaning}`}</button>
            <p className="mt-4 text-xs font-extrabold text-red-600">🚫 {t.forbidden}</p>
            {cur.forbidden.map((w) => <p key={w} dir="auto" className="mt-1 text-lg font-bold text-gray-900 dark:text-slate-100">{w}</p>)}
          </div>
          <button type="button" className={`${BTN} bg-green-700`} onClick={() => answer(1)}>✓ {t.correct}</button>
          <button type="button" className={`${BTN} bg-red-600`} onClick={() => answer(-1)}>✗ {t.taboo}</button>
          <button type="button" className={`${BTN} bg-slate-500`} disabled={passes >= PASS_LIMIT} onClick={skip}>⏭ {t.pass} ({PASS_LIMIT - passes})</button>
        </div>
      ) : phase === 'turnEnd' ? (
        <div className="space-y-4">
          <div className={BOX}>
            <p className="text-xl font-extrabold text-gray-900 dark:text-slate-100">⏰ {t.turnOver}</p>
            <p className="mt-2 text-gray-500">{t.points.replace('{n}', String(turnScore))}</p>
          </div>
          <button type="button" className={BTN} style={{ background: GRADIENT }} onClick={endTurn}>{t.next}</button>
        </div>
      ) : phase === 'done' ? (
        <ResultCard g={g} emoji="🏆" title={winners > 1 ? t.draw : t.winner.replace('{n}', String(winner + 1))} lines={scoreLines} gradient={GRADIENT} onAgain={() => setPhase('setup')} game="tabu" score={correct} total={Math.max(card, correct, 1)} />
      ) : null}
    </GameFrame>
  );
}
