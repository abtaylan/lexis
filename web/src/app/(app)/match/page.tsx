'use client';

// app/(app)/match/page.tsx — "Eşleştirme Çılgınlığı" (C1, 26 Aralık 2026). Mobil: mobile/src/app/(app)/match.tsx
import { useCallback, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useLocale } from '@/lib/i18n';
import { matchT, type MatchStr } from '@/lib/matchStrings';
import { matchApi, type MatchLeaderboard, type MatchLevel } from '@/lib/matchApi';
import { errCode, useMatchGame, type Side } from '@/hooks/useMatchGame';
import { SourcePicker } from '@/components/lexo/SourcePicker';
import { gameSourceParam, useGameSource } from '@/store/gameSource';
import { useKidMode } from '@/store/kidMode';

const BTN = 'w-full rounded-2xl bg-indigo-600 px-4 py-3 font-extrabold text-white disabled:opacity-50';

function Ranking({ t, data }: { t: MatchStr; data: MatchLeaderboard }) {
  return (
    <section className="space-y-2">
      <h2 className="font-extrabold text-gray-900 dark:text-slate-100">🏆 {t.weekly}</h2>
      <p className="text-xs text-gray-400">{t.weeklyNote}</p>
      {data.entries.length === 0 && <p className="text-sm text-gray-500">{t.noScores}</p>}
      {data.entries.map((e) => (
        <div key={e.rank} className={`flex items-center justify-between rounded-2xl bg-white dark:bg-slate-900 px-4 py-2.5 ${e.me ? 'border-2 border-indigo-600' : 'border border-gray-200 dark:border-slate-700'}`}>
          <span className="truncate font-bold text-gray-900 dark:text-slate-100">{e.rank}. {e.name}{e.me ? ` (${t.you})` : ''}</span>
          <span className="font-extrabold text-indigo-600">{e.score}</span>
        </div>
      ))}
      {data.me && data.me.rank > data.entries.length && <p className="text-sm text-gray-500">{t.yourRank.replace('{r}', String(data.me.rank)).replace('{s}', String(data.me.score))}</p>}
    </section>
  );
}

export default function MatchPage() {
  const { locale } = useLocale();
  const t = matchT(locale);
  const { kidMode: kid } = useKidMode();
  const qc = useQueryClient();
  const source = useGameSource();
  const [level, setLevel] = useState<MatchLevel>('intermediate');
  const onSaved = useCallback(() => { void qc.invalidateQueries({ queryKey: ['match-board'] }); }, [qc]);
  const g = useMatchGame(onSaved);
  const ranking = useQuery({ queryKey: ['match-board'], queryFn: matchApi.leaderboard, enabled: !kid && g.phase === 'setup' });

  const errorText = g.error ? (errCode(g.error) === 'match_no_words' ? t.errNoWords : g.phase === 'done' ? t.notCounted : t.errGeneric) : null;

  const tile = (side: Side, id: number | undefined, label: string | undefined, key: number) => {
    if (id === undefined) return <div key={`${side}-${key}`} className="min-h-16" />;
    const selected = g.picked?.side === side && g.picked.id === id;
    const wrong = side === 'left' ? g.bad?.l === id : g.bad?.r === id;
    const tone = wrong ? 'border-red-500' : selected ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-500/20' : 'border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-900';
    return (
      <button key={`${side}-${key}`} type="button" dir="auto" aria-pressed={selected} onClick={() => g.tap(side, id)}
        className={`min-h-16 rounded-2xl border-2 p-2 text-center break-words text-gray-900 dark:text-slate-100 ${side === 'left' ? 'text-base font-extrabold' : 'text-sm font-semibold'} ${tone}`}>
        {label}
      </button>
    );
  };

  return (
    <div className="mx-auto w-full max-w-2xl space-y-4 p-4 md:p-8">
      <header>
        <h1 className="text-2xl font-extrabold text-gray-900 dark:text-slate-100">🧲 {t.title}</h1>
        <p className="text-sm text-gray-500 dark:text-slate-400">{t.subtitle}</p>
      </header>
      {errorText && <p role="alert" className="font-bold text-red-600">{errorText}</p>}

      {(g.phase === 'setup' || g.phase === 'loading') && (
        <>
          <p className="text-sm text-gray-600 dark:text-slate-300">{t.how}</p>
          <SourcePicker systemHint={t.systemWords} />
          {source.kind === 'system' && (
            <div className="flex flex-wrap gap-2" role="group" aria-label={t.level}>
              {([['beginner', t.levelA], ['intermediate', t.levelB], ['advanced', t.levelC]] as [MatchLevel, string][]).map(([v, label]) => (
                <button key={v} type="button" aria-pressed={v === level} onClick={() => setLevel(v)}
                  className={`rounded-full border px-3.5 py-2 text-sm font-bold ${v === level ? 'border-indigo-600 bg-indigo-600 text-white' : 'border-gray-200 dark:border-slate-700 text-gray-800 dark:text-slate-100'}`}>
                  {label}
                </button>
              ))}
            </div>
          )}
          <button type="button" className={BTN} disabled={g.phase === 'loading'} onClick={() => { void g.start(gameSourceParam() ?? 'system', level); }}>{t.start}</button>
          {!kid && ranking.data && <Ranking t={t} data={ranking.data} />}
        </>
      )}

      {(g.phase === 'play' || g.phase === 'saving') && g.board && (
        <>
          <div className="flex items-center justify-between font-extrabold">
            <span className={`text-lg ${g.left <= 10 ? 'text-red-600' : 'text-gray-900 dark:text-slate-100'}`}>⏱ {t.time.replace('{s}', String(g.left))}</span>
            <span className="text-sm text-gray-500">{g.live.combo > 1 ? `🔥 ${t.combo.replace('{n}', String(g.live.combo))}` : ''}</span>
            <span className="text-lg text-indigo-600">{t.score}: {g.live.score}</span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div className="flex flex-col gap-2">{g.board.left.map((p, i) => tile('left', p?.id, p?.word, i))}</div>
            <div className="flex flex-col gap-2">{g.board.right.map((p, i) => tile('right', p?.id, p?.meaning, i))}</div>
          </div>
        </>
      )}

      {g.phase === 'done' && (
        <>
          <div className="text-center">
            <p className="text-lg font-extrabold text-gray-900 dark:text-slate-100">{t.over}</p>
            <p className="text-5xl font-extrabold text-indigo-600">{g.result?.score ?? g.live.score}</p>
            {g.result && (
              <p className="mt-1 text-sm text-gray-500">
                {t.correct}: {g.result.correct} · {t.wrong}: {g.result.wrong} · {t.bestCombo}: {g.result.best_combo}
                {g.result.xp > 0 ? ` · ${t.xp.replace('{n}', String(g.result.xp))}` : ''}
              </p>
            )}
          </div>
          <button type="button" className={BTN} onClick={g.reset}>{t.again}</button>
          {!kid && g.result && <Ranking t={t} data={g.result.leaderboard} />}
        </>
      )}
    </div>
  );
}
