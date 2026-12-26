'use client';

// app/(app)/arena/page.tsx — "Kelime Arenası" (B3, 26 Aralık 2026): 3 canlı eleme / ilk 50 puan. Mobil: mobile/src/app/(app)/arena.tsx
import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useLocale } from '@/lib/i18n';
import { arenaError, arenaT } from '@/lib/arenaStrings';
import { arenaApi, type ArenaLevel, type ArenaMode, type ArenaRoom } from '@/lib/arenaApi';
import { SourcePicker } from '@/components/lexo/SourcePicker';
import { gameSourceParam, useGameSource } from '@/store/gameSource';

const STORE = 'lexis_arena_room';
const errCode = (e: unknown) => (e as { response?: { data?: { detail?: unknown } } })?.response?.data?.detail;
const BOX = 'rounded-2xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-4';
const BTN = 'w-full rounded-2xl bg-indigo-600 px-4 py-3 font-extrabold text-white disabled:opacity-50';
const GHOST = 'w-full rounded-2xl border border-gray-200 dark:border-slate-700 px-4 py-3 font-extrabold text-gray-700 dark:text-slate-200';
const MUTED = 'text-center text-sm text-gray-500 dark:text-slate-400';
const INPUT = 'w-full rounded-2xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-3 text-gray-900 dark:text-slate-100';

function Chips<T extends string | number>({ label, value, options, onChange }: { label: string; value: T; options: [T, string][]; onChange: (v: T) => void }) {
  return (
    <div className="space-y-1.5">
      <p className="text-xs font-extrabold text-gray-400 dark:text-slate-500">{label}</p>
      <div className="flex flex-wrap gap-2">
        {options.map(([v, text]) => (
          <button key={String(v)} type="button" aria-pressed={v === value} onClick={() => onChange(v)}
            className={`rounded-full border px-3.5 py-2 text-sm font-bold ${v === value ? 'border-indigo-600 bg-indigo-600 text-white' : 'border-gray-200 dark:border-slate-700 text-gray-800 dark:text-slate-100'}`}>
            {text}
          </button>
        ))}
      </div>
    </div>
  );
}

export default function ArenaPage() {
  const { locale } = useLocale();
  const t = arenaT(locale);
  const qc = useQueryClient();
  const source = useGameSource();
  // Sayfa yenilenirse odada kal.
  const [code, setCode] = useState<string | null>(() => {
    if (typeof window === 'undefined') return null;
    try { return window.sessionStorage.getItem(STORE); } catch { return null; }
  });
  const [joinCode, setJoinCode] = useState('');
  const [mode, setMode] = useState<ArenaMode>('survival');
  const [level, setLevel] = useState<ArenaLevel>('intermediate');
  const [bots, setBots] = useState(2);
  const [error, setError] = useState<string | null>(null);

  const remember = (next: string | null) => {
    setCode(next);
    try { if (next) window.sessionStorage.setItem(STORE, next); else window.sessionStorage.removeItem(STORE); } catch { /* depolama kapalı */ }
  };

  const q = useQuery({ queryKey: ['arena', code], queryFn: () => arenaApi.get(code as string), enabled: !!code, refetchInterval: (x) => (x.state.data?.status === 'done' ? false : 1000), gcTime: 0 });
  const room = code ? q.data : undefined;
  const run = useMutation({
    mutationFn: (fn: () => Promise<ArenaRoom>) => fn(),
    onSuccess: (r) => { setError(null); qc.setQueryData(['arena', r.code], r); remember(r.code); },
    onError: (e) => setError(arenaError(t, errCode(e))),
  });
  const act = (fn: () => Promise<ArenaRoom>) => { setError(null); run.mutate(fn); };
  const leave = () => {
    if (code) void arenaApi.leave(code).catch(() => {});
    remember(null); setError(null);
  };
  const playing = room?.status === 'question' || room?.status === 'reveal';
  const mine = room?.players.find((p) => p.pid === room.me.pid);
  const out = room?.mode === 'survival' && mine?.lives === 0;

  return (
    <div className="mx-auto w-full max-w-2xl space-y-4 p-4 md:p-8">
      <header>
        <h1 className="text-2xl font-extrabold text-gray-900 dark:text-slate-100">⚔️ {t.title}</h1>
        <p className="text-sm text-gray-500 dark:text-slate-400">{t.subtitle}</p>
      </header>
      {error && <p role="alert" className="font-bold text-red-600">{error}</p>}

      {!code ? (
        <>
          <p className="text-sm text-gray-600 dark:text-slate-300">{t.how}</p>
          <section className={`${BOX} space-y-2`}>
            <h2 className="font-extrabold text-gray-900 dark:text-slate-100">{t.join}</h2>
            <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); if (joinCode.trim().length >= 4) act(() => arenaApi.join(joinCode.trim())); }}>
              <input value={joinCode} onChange={(e) => setJoinCode(e.target.value.toUpperCase())} placeholder={t.codePh} aria-label={t.codePh} maxLength={8} className={INPUT} />
              <button type="submit" disabled={joinCode.trim().length < 4 || run.isPending} className="rounded-2xl bg-indigo-600 px-5 font-extrabold text-white disabled:opacity-50">{t.joinBtn}</button>
            </form>
          </section>
          <section className={`${BOX} space-y-4`}>
            <h2 className="font-extrabold text-gray-900 dark:text-slate-100">{t.create}</h2>
            <Chips label={t.mode} value={mode} onChange={setMode} options={[['survival', t.survival], ['race', t.race]]} />
            <p className="text-xs text-gray-500 dark:text-slate-400">{mode === 'survival' ? t.survivalDesc : t.raceDesc}</p>
            <SourcePicker systemHint={t.systemWords} />
            {source.kind === 'system' && (
              <Chips label={t.level} value={level} onChange={setLevel} options={[['beginner', t.levelA], ['intermediate', t.levelB], ['advanced', t.levelC]]} />
            )}
            <Chips label={t.bots} value={bots} onChange={setBots} options={[[0, '0'], [1, '1'], [2, '2'], [3, '3']]} />
            <button type="button" className={BTN} disabled={run.isPending} onClick={() => act(() => arenaApi.create({ mode, level, bots, source: gameSourceParam() ?? 'system' }))}>{t.create}</button>
          </section>
        </>
      ) : !room ? (
        <>
          <p className={MUTED}>{q.isError ? t.errGeneric : '…'}</p>
          <button type="button" className={GHOST} onClick={leave}>{t.leave}</button>
        </>
      ) : (
        <>
          {room.status === 'lobby' && (
            <>
              <button type="button" className={`${BOX} w-full text-center`} onClick={() => { void navigator.clipboard?.writeText(room.code); }}>
                <span className={`block ${MUTED}`}>{t.roomCode}</span>
                <span className="block text-4xl font-extrabold tracking-[0.3em] text-indigo-600">{room.code}</span>
                <span className={`block ${MUTED}`}>{t.shareCode} 📋</span>
              </button>
              <p className="text-xs font-extrabold text-gray-400">{t.players}</p>
              {room.players.map((p) => (
                <div key={p.pid} className={`${BOX} font-bold text-gray-900 dark:text-slate-100`}>{p.bot ? '🤖 ' : '👤 '}{p.name}{p.pid === room.me.pid ? ` (${t.you})` : ''}</div>
              ))}
              {room.me.host ? (
                <>
                  <button type="button" className={BTN} disabled={room.players.length < 2 || run.isPending} onClick={() => act(() => arenaApi.start(room.code))}>{t.start}</button>
                  {room.players.length < 2 && <p className={MUTED}>{t.needPlayers}</p>}
                </>
              ) : <p className={MUTED}>{t.waitHost}</p>}
            </>
          )}

          {playing && (
            <>
              <div className={`${BOX} text-center`}>
                <p className={MUTED}>{t.question.replace('{n}', String(room.round + 1))}{room.status === 'question' && room.seconds_left != null ? ` · ⏱ ${t.secondsLeft.replace('{s}', String(room.seconds_left))}` : ''}</p>
                <p dir="auto" className="mt-1 text-3xl font-extrabold text-gray-900 dark:text-slate-100">{room.word}</p>
              </div>
              {room.options.map((o, i) => {
                const picked = room.me.pick === i;
                const truth = room.answer === i;
                const mark = truth ? '!border-2 !border-green-500' : room.status === 'reveal' && picked ? '!border-2 !border-red-500' : picked ? '!border-2 !border-indigo-600' : '';
                return (
                  <button key={`${room.round}:${i}`} type="button" dir="auto" disabled={room.status !== 'question' || room.me.pick != null || out || run.isPending}
                    onClick={() => act(() => arenaApi.answer(room.code, room.round, i))}
                    className={`${BOX} w-full text-start font-semibold text-gray-900 dark:text-slate-100 ${mark}`}>
                    {truth ? '✅ ' : ''}{o}
                  </button>
                );
              })}
              {out ? <p className={MUTED}>{t.eliminated}</p> : room.status === 'question' && room.me.pick != null ? <p className={MUTED}>{t.locked}</p> : null}
            </>
          )}

          {room.status === 'done' && room.players[0] && (
            <p className="text-center text-xl font-extrabold text-gray-900 dark:text-slate-100">🏆 {t.winner.replace('{x}', room.players[0].name)}</p>
          )}

          {room.status !== 'lobby' && (
            <div className="space-y-2">
              <p className="text-xs font-extrabold text-gray-400">{room.status === 'done' ? t.results : t.players}</p>
              {room.players.map((p, i) => (
                <div key={p.pid} className={`${BOX} flex items-center justify-between ${p.left || (room.mode === 'survival' && p.lives === 0) ? 'opacity-50' : ''}`}>
                  <div>
                    <p className="font-bold text-gray-900 dark:text-slate-100">{room.status === 'done' ? `${i + 1}. ` : ''}{p.bot ? '🤖 ' : ''}{p.name}{p.pid === room.me.pid ? ` (${t.you})` : ''}{p.last === true ? ' ✅' : p.last === false ? ' ❌' : ''}</p>
                    {room.mode === 'survival' && <p className="text-xs">{'❤️'.repeat(p.lives) + '🖤'.repeat(3 - p.lives)}</p>}
                    {room.status === 'done' && <p className="text-xs text-gray-500">{t.correctN.replace('{n}', String(p.correct))}</p>}
                  </div>
                  <span className="text-lg font-extrabold text-indigo-600">{p.score}</span>
                </div>
              ))}
            </div>
          )}

          <button type="button" className={room.status === 'done' ? BTN : GHOST} onClick={leave}>{room.status === 'done' ? t.again : t.leave}</button>
        </>
      )}
    </div>
  );
}
