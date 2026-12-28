'use client';

// app/(app)/bluff/page.tsx — "Kandır Beni" (B1, 26 Aralık 2026): sahte anlam yaz, gerçeğini bul. Mobil: mobile/src/app/(app)/bluff.tsx
import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useLocale } from '@/lib/i18n';
import { bluffError, bluffT } from '@/lib/bluffStrings';
import { bluffApi, type BluffCreate, type BluffRoom } from '@/lib/bluffApi';
import { SourcePicker } from '@/components/lexo/SourcePicker';
import { gameSourceParam, useGameSource } from '@/store/gameSource';

const STORE = 'lexis_bluff_room';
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

export default function BluffPage() {
  const { locale } = useLocale();
  const t = bluffT(locale);
  const qc = useQueryClient();
  const source = useGameSource();
  // Sayfa yenilenirse odada kal. (Layout oturum hazır olana dek yükleniyor gösterdiği için sayfa istemcide kurulur.)
  const [code, setCode] = useState<string | null>(() => {
    if (typeof window === 'undefined') return null;
    try { return window.sessionStorage.getItem(STORE); } catch { return null; }
  });
  const [joinCode, setJoinCode] = useState('');
  const [text, setText] = useState('');
  const [rounds, setRounds] = useState(5);
  const [level, setLevel] = useState<BluffCreate['level']>('intermediate');
  const [style, setStyle] = useState<BluffCreate['style']>('meaning');
  const [bots, setBots] = useState(1);
  const [reported, setReported] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);

  const remember = (next: string | null) => {
    setCode(next);
    try { if (next) window.sessionStorage.setItem(STORE, next); else window.sessionStorage.removeItem(STORE); } catch { /* depolama kapalı */ }
  };

  const q = useQuery({ queryKey: ['bluff', code], queryFn: () => bluffApi.get(code as string), enabled: !!code, refetchInterval: (x) => (x.state.data?.status === 'done' ? false : 1500), gcTime: 0 });
  const room = code ? q.data : undefined;
  const run = useMutation({
    mutationFn: (fn: () => Promise<BluffRoom>) => fn(),
    onSuccess: (r) => { setError(null); qc.setQueryData(['bluff', r.code], r); remember(r.code); },
    onError: (e) => setError(bluffError(t, errCode(e))),
  });
  const act = (fn: () => Promise<BluffRoom>) => { setError(null); run.mutate(fn); };
  const leave = () => {
    if (code) void bluffApi.leave(code).catch(() => {});
    remember(null); setText(''); setError(null); setReported([]);
  };

  return (
    <div className="mx-auto w-full max-w-2xl space-y-4 p-4 md:p-8">
      <header>
        <h1 className="text-2xl font-extrabold text-gray-900 dark:text-slate-100">🎭 {t.title}</h1>
        <p className="text-sm text-gray-500 dark:text-slate-400">{t.subtitle}</p>
      </header>
      {error && <p role="alert" className="font-bold text-red-600">{error}</p>}

      {!code ? (
        <>
          <p className="text-sm text-gray-600 dark:text-slate-300">{t.how}</p>
          <section className={`${BOX} space-y-2`}>
            <h2 className="font-extrabold text-gray-900 dark:text-slate-100">{t.join}</h2>
            <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); if (joinCode.trim().length >= 4) act(() => bluffApi.join(joinCode.trim())); }}>
              <input value={joinCode} onChange={(e) => setJoinCode(e.target.value.toUpperCase())} placeholder={t.codePh} aria-label={t.codePh} maxLength={8} className={INPUT} />
              <button type="submit" disabled={joinCode.trim().length < 4 || run.isPending} className="rounded-2xl bg-indigo-600 px-5 font-extrabold text-white disabled:opacity-50">{t.joinBtn}</button>
            </form>
          </section>
          <section className={`${BOX} space-y-4`}>
            <h2 className="font-extrabold text-gray-900 dark:text-slate-100">{t.create}</h2>
            <SourcePicker systemHint={t.systemWords} />
            {source.kind === 'system' && (
              <>
                <Chips label={t.level} value={level} onChange={setLevel} options={[['beginner', t.levelA], ['intermediate', t.levelB], ['advanced', t.levelC]]} />
                <Chips label={t.style} value={style} onChange={setStyle} options={[['meaning', t.styleMeaning], ['definition', t.styleDef]]} />
              </>
            )}
            <Chips label={t.rounds} value={rounds} onChange={setRounds} options={[[3, '3'], [5, '5'], [8, '8']]} />
            <Chips label={t.bots} value={bots} onChange={setBots} options={[[0, '0'], [1, '1'], [2, '2'], [3, '3']]} />
            <button type="button" className={BTN} disabled={run.isPending} onClick={() => act(() => bluffApi.create({ rounds, level, style, bots, source: gameSourceParam() ?? 'system' }))}>{t.create}</button>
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
                  <button type="button" className={BTN} disabled={room.players.length < 2 || run.isPending} onClick={() => act(() => bluffApi.start(room.code))}>{t.start}</button>
                  {room.players.length < 2 && <p className={MUTED}>{t.needPlayers}</p>}
                </>
              ) : <p className={MUTED}>{t.waitHost}</p>}
            </>
          )}

          {(room.status === 'write' || room.status === 'vote' || room.status === 'reveal') && (
            <div className={`${BOX} text-center`}>
              <p className={MUTED}>{t.roundOf.replace('{n}', String(room.round + 1)).replace('{t}', String(room.total))}{room.status !== 'reveal' && room.seconds_left != null ? ` · ⏱ ${t.secondsLeft.replace('{s}', String(room.seconds_left))}` : ''}</p>
              <p dir="auto" className="mt-1 text-3xl font-extrabold text-gray-900 dark:text-slate-100">{room.word}</p>
            </div>
          )}

          {room.status === 'write' && (room.me.fake ? (
            <>
              <p className={MUTED}>{t.sent.replace('{x}', room.me.fake)}</p>
              <p className={MUTED}>{t.waitOthers}</p>
            </>
          ) : (
            <>
              <p className="font-bold text-gray-900 dark:text-slate-100">{t.writeTitle}</p>
              <textarea value={text} onChange={(e) => setText(e.target.value)} placeholder={t.writePh} aria-label={t.writePh} maxLength={160} rows={3} dir="auto" className={INPUT} />
              <button type="button" className={BTN} disabled={!text.trim() || run.isPending} onClick={() => act(async () => { const r = await bluffApi.fake(room.code, text.trim()); setText(''); return r; })}>{t.send}</button>
            </>
          ))}

          {room.status === 'vote' && (
            <>
              <p className="font-bold text-gray-900 dark:text-slate-100">{t.voteTitle}</p>
              {room.options.map((o) => (
                <button key={o.id} type="button" dir="auto" disabled={o.mine || !!room.me.vote || run.isPending} onClick={() => act(() => bluffApi.vote(room.code, o.id))}
                  className={`${BOX} w-full text-start font-semibold text-gray-900 dark:text-slate-100 ${room.me.vote === o.id ? '!border-2 !border-indigo-600' : ''} ${o.mine ? 'opacity-50' : ''}`}>
                  {o.text}
                  {o.mine && <span className="block text-xs text-gray-400">{t.yours}</span>}
                </button>
              ))}
              {room.me.vote && <p className={MUTED}>{t.waitOthers}</p>}
            </>
          )}

          {room.status === 'reveal' && (
            <>
              <p className="font-bold text-gray-900 dark:text-slate-100">{t.reveal}</p>
              {room.options.map((o) => {
                const key = `${room.round}:${o.id}`;
                return (
                  <div key={o.id} className={`${BOX} ${o.truth ? '!border-2 !border-green-500' : ''}`}>
                    <p dir="auto" className="font-bold text-gray-900 dark:text-slate-100">{o.truth ? '✅ ' : ''}{o.text}</p>
                    <p className="mt-1 text-xs text-gray-500">{o.truth ? t.truth : o.authors?.length ? t.fooledBy.replace('{x}', o.authors.join(', ')) : t.house}</p>
                    {!!o.voters?.length && <p className="text-xs text-gray-500">{t.chose.replace('{x}', o.voters.join(', '))}</p>}
                    {!o.truth && !o.mine && !!o.authors?.length && (
                      <button type="button" disabled={reported.includes(key)} className="mt-1 text-xs text-gray-400 underline"
                        onClick={() => { setReported((r) => [...r, key]); void bluffApi.report(room.code, o.id).catch(() => {}); }}>
                        {reported.includes(key) ? t.reported : t.report}
                      </button>
                    )}
                  </div>
                );
              })}
              {room.me.host && <button type="button" className={BTN} disabled={run.isPending} onClick={() => act(() => bluffApi.next(room.code))}>{room.round + 1 >= room.total ? t.results : t.next}</button>}
            </>
          )}

          {room.status !== 'lobby' && (
            <div className="space-y-2">
              <p className="text-xs font-extrabold text-gray-400">{room.status === 'done' ? t.results : t.players}</p>
              {[...room.players].sort((a, b) => b.score - a.score).map((p, i) => (
                <div key={p.pid} className={`${BOX} flex items-center justify-between ${p.left ? 'opacity-50' : ''}`}>
                  <div>
                    <p className="font-bold text-gray-900 dark:text-slate-100">{room.status === 'done' ? `${i + 1}. ` : ''}{p.bot ? '🤖 ' : ''}{p.name}{p.pid === room.me.pid ? ` (${t.you})` : ''}{p.done ? ' ✓' : ''}</p>
                    {room.status === 'done' && <p className="text-xs text-gray-500">{t.correctN.replace('{n}', String(p.correct))} · {t.fooledN.replace('{n}', String(p.fooled))}</p>}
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
