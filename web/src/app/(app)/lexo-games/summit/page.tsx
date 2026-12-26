'use client';

// app/(app)/lexo-games/summit/page.tsx — "Zirve Yarışı" (C3, 26 Aralık 2026). Mobil: mobile/src/app/(app)/lexo-summit.tsx
import { useEffect, useRef, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useLocale } from '@/lib/i18n';
import { summitT } from '@/lib/summitStrings';
import { gamesT, lexoGamesApi } from '@/lib/lexoGames';
import { GameFrame, RewardLine } from '@/components/lexo/GameFrame';

const LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
const STEPS = 5;
const TOP = LEVELS.length * STEPS;
const STORE = 'lexis_summit'; // { [öğrenilen dil]: basamak }
const peakOf = (h: number) => Math.min(LEVELS.length - 1, Math.floor(h / STEPS));

function readAll(): Record<string, number> {
  try { return JSON.parse(window.localStorage.getItem(STORE) ?? '{}') as Record<string, number>; } catch { return {}; }
}
function writeHeight(lang: string, value: number) {
  try { window.localStorage.setItem(STORE, JSON.stringify({ ...readAll(), [lang]: value })); } catch { /* depolama kapalı */ }
}

export default function SummitGame() {
  const { locale } = useLocale();
  const g = gamesT(locale);
  const t = summitT(locale);
  const [height, setHeight] = useState<number | null>(null);
  const [batch, setBatch] = useState(0);
  const [index, setIndex] = useState(0);
  const [chosen, setChosen] = useState<string | null>(null);
  const [tally, setTally] = useState({ right: 0, asked: 0 });
  // Bir zirveye varılınca o bölümün skoru burada tutulur (XP bildirimi için).
  const [summit, setSummit] = useState<{ peak: number; right: number; asked: number } | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const peak = height === null ? 0 : peakOf(height);
  const q = useQuery({ queryKey: ['lexo-game', 'summit', peak, batch], queryFn: () => lexoGamesApi.summit(peak), staleTime: Infinity, gcTime: 0 });
  const lang = q.data?.lang;
  const rounds = q.data?.rounds ?? [];
  const round = rounds[index];
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);

  const save = (value: number) => {
    setHeight(value);
    if (lang) void writeHeight(lang, value);
  };
  const answer = (option: string) => {
    if (chosen !== null || !round || height === null) return;
    setChosen(option);
    const right = option === round.answer;
    const next = right ? height + 1 : Math.max(peakOf(height) * STEPS, height - 2);
    const count = { right: tally.right + (right ? 1 : 0), asked: tally.asked + 1 };
    timer.current = setTimeout(() => {
      setChosen(null);
      if (right && next % STEPS === 0) {
        setSummit({ peak: next / STEPS - 1, ...count });
        setTally({ right: 0, asked: 0 });
        setIndex(0);
        setBatch((b) => b + 1);
      } else {
        setTally(count);
        if (index + 1 < rounds.length) setIndex(index + 1);
        else { setIndex(0); setBatch((b) => b + 1); }
      }
      save(next);
    }, right ? 600 : 1400);
  };
  const restart = () => { setSummit(null); setTally({ right: 0, asked: 0 }); setIndex(0); setBatch((b) => b + 1); save(0); };
  const done = height !== null && height >= TOP;

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- kayıtlı durum yalnız tarayıcıda okunabilir
    if (lang) setHeight(readAll()[lang] ?? 0);
  }, [lang]);

  return (
    <GameFrame g={g} emoji="🏔️" title={g.summitName} noSource loading={q.isLoading || (!!lang && height === null)} error={q.isError} empty={!q.isLoading && !q.isError && rounds.length === 0} emptyText={g.empty}>
      {height !== null ? (
        <div className="space-y-3">
          <div className="space-y-1 rounded-2xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-3">
            {LEVELS.map((level, i) => ({ level, i })).reverse().map(({ level, i }) => (
              <div key={level} className="flex items-center gap-1.5">
                <span className={`w-7 text-xs font-extrabold ${height >= (i + 1) * STEPS ? 'text-indigo-600' : 'text-gray-400'}`}>{level}</span>
                {Array.from({ length: STEPS }, (_, step) => {
                  const spot = i * STEPS + step + 1;
                  return (
                    <span key={step} className={`flex h-5 flex-1 items-center justify-center rounded text-sm ${spot <= height ? 'bg-indigo-700' : 'bg-gray-200 dark:bg-slate-700'}`}>
                      {spot === height ? '🧗' : ''}
                    </span>
                  );
                })}
                <span className={height >= (i + 1) * STEPS ? '' : 'opacity-25'}>🚩</span>
              </div>
            ))}
          </div>

          {summit || done ? (
            <div className="flex flex-col items-center gap-2 rounded-2xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-5 text-center">
              <span className="text-5xl">{done ? '🏆' : '🚩'}</span>
              <p className="text-xl font-extrabold text-gray-900 dark:text-slate-100">{done ? g.summitDone : t.reached.replace('{level}', LEVELS[summit!.peak])}</p>
              {done ? <p className="text-sm text-gray-500">{t.top}</p> : null}
              {summit ? <RewardLine key={summit.peak} g={g} game="summit" score={summit.right} total={summit.asked} /> : null}
              <button type="button" className="w-full rounded-2xl bg-indigo-700 py-3 font-extrabold text-white" onClick={done ? restart : () => setSummit(null)}>{done ? t.restart : t.next}</button>
            </div>
          ) : round ? (
            <>
              <div className="rounded-2xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-5 text-center">
                <p className="text-xs text-gray-500">{LEVELS[peak]} · {round.reverse ? t.reverse : t.question}</p>
                <p className="mt-2 text-2xl font-extrabold text-gray-900 dark:text-slate-100">{round.prompt}</p>
              </div>
              {round.options.map((option) => {
                const show = chosen !== null && (option === round.answer || option === chosen);
                return (
                  <button key={option} type="button" onClick={() => answer(option)}
                    className={`w-full rounded-2xl border-2 bg-white dark:bg-slate-900 p-3 font-bold text-gray-900 dark:text-slate-100 ${show ? (option === round.answer ? 'border-emerald-500' : 'border-rose-500') : 'border-gray-200 dark:border-slate-700'}`}>
                    {option}
                  </button>
                );
              })}
              <p className="text-center text-xs text-gray-500">{t.intro}</p>
            </>
          ) : null}
        </div>
      ) : null}
    </GameFrame>
  );
}
