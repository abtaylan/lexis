'use client';

// app/(app)/escape/page.tsx — "Ortak Kaçış Odası" (B7, 26 Aralık 2026): 4 ortak kilit. Mobil: mobile/src/app/(app)/escape.tsx
import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useLocale } from '@/lib/i18n';
import { phoneError, phoneT } from '@/lib/phoneStrings';
import { escapeFill, escapeT } from '@/lib/escapeStrings';
import { escapeApi, type EscapeLevel, type EscapeRoom } from '@/lib/escapeApi';

const STORE = 'lexis_escape_room';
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

export default function EscapePage() {
  const { locale } = useLocale();
  const t = phoneT(locale);
  const tt = escapeT(locale);
  const qc = useQueryClient();
  // Sayfa yenilenirse odada kal.
  const [code, setCode] = useState<string | null>(() => {
    if (typeof window === 'undefined') return null;
    try { return window.sessionStorage.getItem(STORE); } catch { return null; }
  });
  const [joinCode, setJoinCode] = useState('');
  const [level, setLevel] = useState<EscapeLevel>('beginner');
  const [error, setError] = useState<string | null>(null);

  const remember = (next: string | null) => {
    setCode(next);
    try { if (next) window.sessionStorage.setItem(STORE, next); else window.sessionStorage.removeItem(STORE); } catch { /* depolama kapalı */ }
  };

  const q = useQuery({ queryKey: ['escape', code], queryFn: () => escapeApi.get(code as string), enabled: !!code, refetchInterval: (x) => (x.state.data?.status === 'done' ? false : 1000), gcTime: 0 });
  const room = code ? q.data : undefined;
  const run = useMutation({
    mutationFn: (fn: () => Promise<EscapeRoom>) => fn(),
    onSuccess: (r) => { setError(null); qc.setQueryData(['escape', r.code], r); remember(r.code); },
    onError: (e) => setError(phoneError(t, errCode(e))),
  });
  const act = (fn: () => Promise<EscapeRoom>) => { setError(null); run.mutate(fn); };
  const leave = () => {
    if (code) void escapeApi.leave(code).catch(() => {});
    remember(null); setError(null);
  };
  const lock = room?.status === 'play' ? room.lock : null;
  const nameOf = (pid: string) => room?.players.find((p) => p.pid === pid)?.name ?? '';
  const stories = [tt.s1, tt.s2, tt.s3, tt.s4];
  const LABEL = 'text-xs font-extrabold text-gray-400 dark:text-slate-500';
  const send = (b: { action: 'pick' | 'place' | 'undo' | 'hint'; item?: number; meaning?: string }) => {
    if (room) act(() => escapeApi.act(room.code, { lock: room.lock_no, ...b }));
  };

  return (
    <div className="mx-auto w-full max-w-2xl space-y-4 p-4 md:p-8">
      <header>
        <h1 className="text-2xl font-extrabold text-gray-900 dark:text-slate-100">🔐 {tt.title}</h1>
        <p className="text-sm text-gray-500 dark:text-slate-400">{tt.subtitle}</p>
      </header>
      {error && <p role="alert" className="font-bold text-red-600">{error}</p>}

      {!code ? (
        <>
          <p className="text-sm text-gray-600 dark:text-slate-300">{tt.how}</p>
          <section className={`${BOX} space-y-2`}>
            <h2 className="font-extrabold text-gray-900 dark:text-slate-100">{t.join}</h2>
            <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); if (joinCode.trim().length >= 4) act(() => escapeApi.join(joinCode.trim())); }}>
              <input value={joinCode} onChange={(e) => setJoinCode(e.target.value.toUpperCase())} placeholder={t.codePh} aria-label={t.codePh} maxLength={8} className={INPUT} />
              <button type="submit" disabled={joinCode.trim().length < 4 || run.isPending} className="rounded-2xl bg-indigo-600 px-5 font-extrabold text-white disabled:opacity-50">{t.joinBtn}</button>
            </form>
          </section>
          <section className={`${BOX} space-y-4`}>
            <h2 className="font-extrabold text-gray-900 dark:text-slate-100">{t.create}</h2>
            <Chips label={t.level} value={level} onChange={setLevel} options={[['beginner', t.levelA], ['intermediate', t.levelB], ['advanced', t.levelC]]} />
            <button type="button" className={BTN} disabled={run.isPending} onClick={() => act(() => escapeApi.create({ level }))}>{t.create}</button>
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
                  <button type="button" className={BTN} disabled={run.isPending} onClick={() => act(() => escapeApi.start(room.code))}>{t.start}</button>
                </>
              ) : <p className={MUTED}>{t.waitHost}</p>}
            </>
          )}

          {room.status === 'done' && <p className="text-center text-xl font-extrabold text-gray-900 dark:text-slate-100">{room.won ? tt.won : tt.lost}</p>}
          {lock && (
            <>
              <p className="text-center font-extrabold text-gray-900 dark:text-slate-100">⏱ {room.seconds_left ?? 0} · {escapeFill(tt.lockNo, { n: room.lock_no + 1, total: room.lock_count })}</p>
              <p className={`${BOX} text-sm text-gray-600 dark:text-slate-300`}>{stories[room.lock_no]}</p>
              {room.event && <p role="status" className={`text-center font-extrabold ${room.event.kind === 'opened' ? 'text-green-600' : 'text-red-600'}`}>{room.event.kind === 'opened' ? tt.opened : tt.wrong}</p>}
              {lock.type === 'match' ? (
                <>
                  <p className={MUTED}>{tt.matchHint}</p>
                  {lock.words.map((w, i) => {
                    const mine = w.owner === room.me.pid && !w.fixed;
                    return (
                      <div key={w.w} className={`${BOX} space-y-2 ${mine ? '!border-indigo-600' : ''}`}>
                        <p dir="auto" className="text-lg font-extrabold text-gray-900 dark:text-slate-100">{w.w}{w.fixed ? ' 🔒' : ''}</p>
                        {mine ? (
                          <div className="flex flex-wrap gap-1.5">
                            {lock.pool.map((meaning) => (
                              <button key={meaning} type="button" dir="auto" aria-pressed={w.pick === meaning} disabled={run.isPending} onClick={() => send({ action: 'pick', item: i, meaning })}
                                className={`rounded-full border px-3 py-1.5 text-sm font-bold ${w.pick === meaning ? 'border-indigo-600 bg-indigo-600 text-white' : 'border-gray-200 dark:border-slate-700 text-gray-800 dark:text-slate-100'}`}>
                                {meaning}
                              </button>
                            ))}
                          </div>
                        ) : <p className="text-sm text-gray-500">{nameOf(w.owner)}: {w.pick ?? '…'}</p>}
                      </div>
                    );
                  })}
                </>
              ) : (
                <>
                  <p className={MUTED}>{tt.lettersHint}</p>
                  <p dir="auto" className={`${BOX} text-center text-xl font-extrabold text-gray-900 dark:text-slate-100`}>💡 {lock.clue}</p>
                  <div dir={room.learn === 'ar' ? 'rtl' : 'ltr'} className="flex justify-center gap-1">
                    {Array.from({ length: lock.length }, (_, i) => (
                      <span key={i} className="flex h-12 w-10 items-center justify-center rounded-xl border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-xl font-extrabold text-gray-900 dark:text-slate-100">{lock.slots[i] ?? ''}</span>
                    ))}
                  </div>
                  <p className={LABEL}>{tt.fill}</p>
                  {lock.tiles.length === 0 && <p className={MUTED}>{tt.noTiles}</p>}
                  <div className="flex flex-wrap justify-center gap-2">
                    {lock.tiles.map((tile) => (
                      <button key={tile.id} type="button" disabled={run.isPending} onClick={() => send({ action: 'place', item: tile.id })} className="h-14 w-14 rounded-xl bg-indigo-600 text-2xl font-extrabold text-white disabled:opacity-50">{tile.ch}</button>
                    ))}
                  </div>
                  <button type="button" className={GHOST} disabled={run.isPending || lock.slots.length === 0} onClick={() => send({ action: 'undo' })}>{tt.undo}</button>
                </>
              )}
              <button type="button" className={GHOST} disabled={run.isPending} onClick={() => send({ action: 'hint' })}>{tt.hint}</button>
              <p className={MUTED}>{room.players.filter((p) => !p.left).map((p) => p.name).join(', ')}</p>
            </>
          )}

          {room.status === 'lobby' && (
            <div className="space-y-2">
              <p className={LABEL}>{t.players}</p>
              {room.players.map((p) => (
                <div key={p.pid} className={BOX}>
                  <p className="font-bold text-gray-900 dark:text-slate-100">👤 {p.name}{p.pid === room.me.pid ? ` (${t.you})` : ''}</p>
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
