'use client';

// app/(app)/phone/page.tsx — "Bozuk Telefon" (B4, 26 Aralık 2026): zincirleme çeviri. Mobil: mobile/src/app/(app)/phone.tsx
import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useLocale } from '@/lib/i18n';
import { phoneError, phoneT } from '@/lib/phoneStrings';
import { phoneApi, type PhoneLevel, type PhoneRoom } from '@/lib/phoneApi';
import { langName } from '@/lib/whichLang';

const STORE = 'lexis_phone_room';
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

export default function PhonePage() {
  const { locale } = useLocale();
  const t = phoneT(locale);
  const qc = useQueryClient();
  // Sayfa yenilenirse odada kal.
  const [code, setCode] = useState<string | null>(() => {
    if (typeof window === 'undefined') return null;
    try { return window.sessionStorage.getItem(STORE); } catch { return null; }
  });
  const [joinCode, setJoinCode] = useState('');
  const [level, setLevel] = useState<PhoneLevel>('beginner');
  const [bots, setBots] = useState(0);
  // Yazılan metin halkaya bağlıdır; sıra değişince boşalır.
  const [draft, setDraft] = useState({ step: -1, value: '' });
  const [error, setError] = useState<string | null>(null);

  const remember = (next: string | null) => {
    setCode(next);
    try { if (next) window.sessionStorage.setItem(STORE, next); else window.sessionStorage.removeItem(STORE); } catch { /* depolama kapalı */ }
  };

  const q = useQuery({ queryKey: ['phone', code], queryFn: () => phoneApi.get(code as string), enabled: !!code, refetchInterval: (x) => (x.state.data?.status === 'done' ? false : 1000), gcTime: 0 });
  const room = code ? q.data : undefined;
  const run = useMutation({
    mutationFn: (fn: () => Promise<PhoneRoom>) => fn(),
    onSuccess: (r) => { setError(null); qc.setQueryData(['phone', r.code], r); remember(r.code); },
    onError: (e) => setError(phoneError(t, errCode(e))),
  });
  const act = (fn: () => Promise<PhoneRoom>) => { setError(null); run.mutate(fn); };
  const leave = () => {
    if (code) void phoneApi.leave(code).catch(() => {});
    remember(null); setError(null); setDraft({ step: -1, value: '' });
  };
  const text = room && draft.step === room.step ? draft.value : '';
  const send = () => {
    if (!room || !text.trim() || run.isPending) return;
    const value = text.trim();
    act(() => phoneApi.send(room.code, room.step, value));
  };
  const nameOf = (pid: string | null | undefined) => room?.players.find((p) => p.pid === pid)?.name ?? '';
  const LABEL = 'text-xs font-extrabold text-gray-400 dark:text-slate-500';

  return (
    <div className="mx-auto w-full max-w-2xl space-y-4 p-4 md:p-8">
      <header>
        <h1 className="text-2xl font-extrabold text-gray-900 dark:text-slate-100">📞 {t.title}</h1>
        <p className="text-sm text-gray-500 dark:text-slate-400">{t.subtitle}</p>
      </header>
      {error && <p role="alert" className="font-bold text-red-600">{error}</p>}

      {!code ? (
        <>
          <p className="text-sm text-gray-600 dark:text-slate-300">{t.how}</p>
          <section className={`${BOX} space-y-2`}>
            <h2 className="font-extrabold text-gray-900 dark:text-slate-100">{t.join}</h2>
            <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); if (joinCode.trim().length >= 4) act(() => phoneApi.join(joinCode.trim())); }}>
              <input value={joinCode} onChange={(e) => setJoinCode(e.target.value.toUpperCase())} placeholder={t.codePh} aria-label={t.codePh} maxLength={8} className={INPUT} />
              <button type="submit" disabled={joinCode.trim().length < 4 || run.isPending} className="rounded-2xl bg-indigo-600 px-5 font-extrabold text-white disabled:opacity-50">{t.joinBtn}</button>
            </form>
          </section>
          <section className={`${BOX} space-y-4`}>
            <h2 className="font-extrabold text-gray-900 dark:text-slate-100">{t.create}</h2>
            <Chips label={t.level} value={level} onChange={setLevel} options={[['beginner', t.levelA], ['intermediate', t.levelB], ['advanced', t.levelC]]} />
            <Chips label={`🤖 ${t.bots}`} value={bots} onChange={setBots} options={[[0, '0'], [1, '1'], [2, '2'], [3, '3']]} />
            <button type="button" className={BTN} disabled={run.isPending} onClick={() => act(() => phoneApi.create({ level, bots }))}>{t.create}</button>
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
                  <button type="button" className={BTN} disabled={room.players.length < 2 || run.isPending} onClick={() => act(() => phoneApi.start(room.code))}>{t.start}</button>
                  {room.players.length < 2 && <p className={MUTED}>{t.needPlayers}</p>}
                </>
              ) : <p className={MUTED}>{t.waitHost}</p>}
            </>
          )}

          {room.status === 'turn' && (
            <>
              <p className={MUTED}>{t.step.replace('{n}', String(room.step + 1)).replace('{total}', String(room.total))}{room.seconds_left != null ? ` · ⏱ ${t.secondsLeft.replace('{s}', String(room.seconds_left))}` : ''}</p>
              {room.turn === room.me.pid && room.read ? (
                <form className="space-y-2" onSubmit={(e) => { e.preventDefault(); send(); }}>
                  <div className={`${BOX} space-y-1.5 text-center`}>
                    <p className={LABEL}>{t.yourTurn} · {t.readThis} ({langName(room.read_lang ?? '', locale)})</p>
                    <p dir="auto" className="select-none text-2xl font-extrabold text-gray-900 dark:text-slate-100">{room.read}</p>
                  </div>
                  <p className="text-center font-extrabold text-indigo-600">✍️ {t.writeIn.replace('{lang}', langName(room.write_lang ?? '', locale))}</p>
                  <textarea key={room.step} value={text} onChange={(e) => setDraft({ step: room.step, value: e.target.value })} placeholder={t.answerPh} aria-label={t.answerPh} dir="auto" autoFocus autoComplete="off" autoCorrect="off" spellCheck={false} maxLength={200} rows={3} className={INPUT} />
                  <button type="submit" className={BTN} disabled={!text.trim() || run.isPending}>{t.send}</button>
                </form>
              ) : (
                <div className={`${BOX} space-y-1 text-center`}>
                  <p className="font-extrabold text-gray-900 dark:text-slate-100">{t.waiting.replace('{x}', nameOf(room.turn))}</p>
                  <p className={MUTED}>{t.secret}</p>
                </div>
              )}
            </>
          )}

          {room.status === 'done' && room.results && (
            <>
              <p className="text-center text-lg font-extrabold text-gray-900 dark:text-slate-100">{t.match.replace('{n}', String(room.results.final))}</p>
              {room.results.keeper && <p className={MUTED}>🏆 {t.keeper.replace('{x}', nameOf(room.results.keeper))}</p>}
              {room.results.breaker && <p className={MUTED}>🔨 {t.breaker.replace('{x}', nameOf(room.results.breaker))}</p>}
              <div className={BOX}>
                <p className={LABEL}>{t.original} ({langName(room.a, locale)})</p>
                <p dir="auto" className="text-gray-900 dark:text-slate-100">{room.original}</p>
              </div>
              {room.chain.map((h, i) => (
                <div key={i} className={BOX}>
                  <p className={LABEL}>{i + 1}. {nameOf(h.pid)} · {langName(h.lang, locale)} · {h.skipped ? `⏱ ${t.skipped}` : `${h.sim}%`}</p>
                  <p dir="auto" className={h.skipped ? 'text-gray-400' : 'text-gray-900 dark:text-slate-100'}>{h.text}</p>
                </div>
              ))}
            </>
          )}

          <div className="space-y-2">
            <p className={LABEL}>{t.players}</p>
            {room.players.map((p) => (
              <div key={p.pid} className={`${BOX} flex items-center justify-between ${p.left ? 'opacity-50' : ''}`}>
                <p className="font-bold text-gray-900 dark:text-slate-100">{p.bot ? '🤖 ' : '👤 '}{p.name}{p.pid === room.me.pid ? ` (${t.you})` : ''}{room.turn === p.pid ? ' ✍️' : ''}</p>
                {room.results && room.results.scores[p.pid] != null && <span className="text-lg font-extrabold text-indigo-600">{room.results.scores[p.pid]}</span>}
              </div>
            ))}
          </div>

          <button type="button" className={room.status === 'done' ? BTN : GHOST} onClick={leave}>{room.status === 'done' ? t.again : t.leave}</button>
        </>
      )}
    </div>
  );
}
