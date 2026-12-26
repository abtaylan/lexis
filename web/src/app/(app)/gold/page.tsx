'use client';

// app/(app)/gold/page.tsx — "Altın Avı" (C4, 26 Aralık 2026): bil, sandık aç, altın çal. Mobil: mobile/src/app/(app)/gold.tsx
import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useLocale } from '@/lib/i18n';
import { phoneError, phoneT } from '@/lib/phoneStrings';
import { goldFill, goldT } from '@/lib/goldStrings';
import { goldApi, type GoldEvent, type GoldLevel, type GoldRoom } from '@/lib/goldApi';

const STORE = 'lexis_gold_room';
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

export default function GoldPage() {
  const { locale } = useLocale();
  const t = phoneT(locale);
  const gt = goldT(locale);
  const qc = useQueryClient();
  // Sayfa yenilenirse odada kal.
  const [code, setCode] = useState<string | null>(() => {
    if (typeof window === 'undefined') return null;
    try { return window.sessionStorage.getItem(STORE); } catch { return null; }
  });
  const [joinCode, setJoinCode] = useState('');
  const [level, setLevel] = useState<GoldLevel>('beginner');
  const [bots, setBots] = useState(1);
  const [error, setError] = useState<string | null>(null);

  const remember = (next: string | null) => {
    setCode(next);
    try { if (next) window.sessionStorage.setItem(STORE, next); else window.sessionStorage.removeItem(STORE); } catch { /* depolama kapalı */ }
  };

  const q = useQuery({ queryKey: ['gold', code], queryFn: () => goldApi.get(code as string), enabled: !!code, refetchInterval: (x) => (x.state.data?.status === 'done' ? false : 1000), gcTime: 0 });
  const room = code ? q.data : undefined;
  const run = useMutation({
    mutationFn: (fn: () => Promise<GoldRoom>) => fn(),
    onSuccess: (r) => { setError(null); qc.setQueryData(['gold', r.code], r); remember(r.code); },
    onError: (e) => setError(phoneError(t, errCode(e))),
  });
  const act = (fn: () => Promise<GoldRoom>) => { setError(null); run.mutate(fn); };
  const leave = () => {
    if (code) void goldApi.leave(code).catch(() => {});
    remember(null); setError(null);
  };
  const nameOf = (pid: string | null | undefined) => room?.players.find((p) => p.pid === pid)?.name ?? '';
  const feedback = () => {
    const last = room?.me.last;
    if (!room || !last) return '';
    if (last.type === 'wrong') return goldFill(gt.wrong, { word: last.prompt ?? '', answer: last.answer ?? '' });
    const v = { n: last.amount, x: nameOf(last.target) };
    const text: Record<string, string> = { gold: gt.gotGold, big: gt.gotGold, double: gt.gotDouble, shield: gt.gotShield, lose: gt.gotLose, stole: gt.stole, blocked: gt.blocked };
    return goldFill(text[last.type] ?? '', v);
  };
  const eventText = (e: GoldEvent) => {
    const text: Record<string, string> = { big: gt.log_big, double: gt.log_double, shield: gt.log_shield, lose: gt.log_lose, stole: e.target === room?.me.pid ? gt.robbed : gt.log_stole, blocked: gt.log_blocked };
    return goldFill(text[e.type] ?? '', { x: nameOf(e.by), y: nameOf(e.target), n: e.amount });
  };
  const LABEL = 'text-xs font-extrabold text-gray-400 dark:text-slate-500';

  return (
    <div className="mx-auto w-full max-w-2xl space-y-4 p-4 md:p-8">
      <header>
        <h1 className="text-2xl font-extrabold text-gray-900 dark:text-slate-100">🪙 {gt.title}</h1>
        <p className="text-sm text-gray-500 dark:text-slate-400">{gt.subtitle}</p>
      </header>
      {error && <p role="alert" className="font-bold text-red-600">{error}</p>}

      {!code ? (
        <>
          <p className="text-sm text-gray-600 dark:text-slate-300">{gt.how}</p>
          <section className={`${BOX} space-y-2`}>
            <h2 className="font-extrabold text-gray-900 dark:text-slate-100">{t.join}</h2>
            <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); if (joinCode.trim().length >= 4) act(() => goldApi.join(joinCode.trim())); }}>
              <input value={joinCode} onChange={(e) => setJoinCode(e.target.value.toUpperCase())} placeholder={t.codePh} aria-label={t.codePh} maxLength={8} className={INPUT} />
              <button type="submit" disabled={joinCode.trim().length < 4 || run.isPending} className="rounded-2xl bg-indigo-600 px-5 font-extrabold text-white disabled:opacity-50">{t.joinBtn}</button>
            </form>
          </section>
          <section className={`${BOX} space-y-4`}>
            <h2 className="font-extrabold text-gray-900 dark:text-slate-100">{t.create}</h2>
            <Chips label={t.level} value={level} onChange={setLevel} options={[['beginner', t.levelA], ['intermediate', t.levelB], ['advanced', t.levelC]]} />
            <Chips label={`🤖 ${t.bots}`} value={bots} onChange={setBots} options={[[0, '0'], [1, '1'], [2, '2'], [3, '3']]} />
            <button type="button" className={BTN} disabled={run.isPending} onClick={() => act(() => goldApi.create({ level, bots }))}>{t.create}</button>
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
              {room.me.host ? (
                <>
                  <button type="button" className={BTN} disabled={room.players.length < 2 || run.isPending} onClick={() => act(() => goldApi.start(room.code))}>{t.start}</button>
                  {room.players.length < 2 && <p className={MUTED}>{t.needPlayers}</p>}
                </>
              ) : <p className={MUTED}>{t.waitHost}</p>}
            </>
          )}

          {room.status === 'play' && (
            <>
              <p className="text-center font-extrabold text-gray-900 dark:text-slate-100">⏱ {goldFill(gt.timeLeft, { s: room.seconds_left ?? 0 })} · 🪙 {room.players.find((p) => p.pid === room.me.pid)?.gold ?? 0}</p>
              {room.me.last && <p role="status" className={`text-center font-extrabold ${room.me.last.type === 'wrong' ? 'text-red-600' : 'text-indigo-600'}`}>{feedback()}</p>}
              {room.me.phase === 'question' && room.me.question && (
                <>
                  <div className={`${BOX} space-y-1.5 text-center`}>
                    <p className={LABEL}>{gt.question}</p>
                    <p dir="auto" className="text-2xl font-extrabold text-gray-900 dark:text-slate-100">{room.me.question.prompt}</p>
                  </div>
                  {room.me.question.options.map((option, i) => (
                    <button key={option} type="button" dir="auto" className={GHOST} disabled={run.isPending} onClick={() => { const q2 = room.me.question; if (q2) act(() => goldApi.answer(room.code, q2.id, i)); }}>{option}</button>
                  ))}
                </>
              )}
              {room.me.phase === 'chest' && (
                <>
                  <p className="text-center font-extrabold text-gray-900 dark:text-slate-100">{gt.pickChest}</p>
                  <div className="flex gap-2">
                    {[0, 1, 2].map((i) => (
                      <button key={i} type="button" aria-label={`${gt.pickChest} ${i + 1}`} disabled={run.isPending} onClick={() => act(() => goldApi.open(room.code))} className={`${BOX} flex-1 py-8 text-5xl`}>🎁</button>
                    ))}
                  </div>
                </>
              )}
              {room.me.phase === 'steal' && (
                <>
                  <p className="text-center font-extrabold text-gray-900 dark:text-slate-100">{gt.pickTarget}</p>
                  {room.players.filter((p) => p.pid !== room.me.pid && !p.left && p.gold > 0).map((p) => (
                    <button key={p.pid} type="button" className={BTN} disabled={run.isPending} onClick={() => act(() => goldApi.steal(room.code, p.pid))}>{p.name} · 🪙 {p.gold}</button>
                  ))}
                </>
              )}
              {[...room.log].reverse().slice(0, 3).map((e, i) => <p key={i} className={MUTED}>{eventText(e)}</p>)}
            </>
          )}

          {room.status === 'done' && (
            <p className="text-center text-xl font-extrabold text-gray-900 dark:text-slate-100">{room.winner ? `🏆 ${goldFill(gt.winner, { x: nameOf(room.winner) })}` : gt.noWinner}</p>
          )}

          <div className="space-y-2">
            <p className={LABEL}>{t.players}</p>
            {[...room.players].sort((x, y) => y.gold - x.gold).map((p) => (
              <div key={p.pid} className={`${BOX} flex items-center justify-between ${p.left ? 'opacity-50' : ''}`}>
                <p className="font-bold text-gray-900 dark:text-slate-100">{p.bot ? '🤖 ' : '👤 '}{p.name}{p.pid === room.me.pid ? ` (${t.you})` : ''}{p.shield ? ' 🛡️' : ''}</p>
                {room.status !== 'lobby' && <span className="text-lg font-extrabold text-indigo-600">🪙 {p.gold}</span>}
              </div>
            ))}
          </div>

          <button type="button" className={room.status === 'done' ? BTN : GHOST} onClick={leave}>{room.status === 'done' ? t.again : t.leave}</button>
        </>
      )}
    </div>
  );
}
