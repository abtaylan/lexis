'use client';

// app/(app)/babel/page.tsx — "Babil Düellosu" (B2, 26 Aralık 2026): iki dil, aynı kelime. Mobil: mobile/src/app/(app)/babel.tsx
import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useLocale } from '@/lib/i18n';
import { babelError, babelT } from '@/lib/babelStrings';
import { babelApi, type BabelLevel, type BabelRoom } from '@/lib/babelApi';
import { langName } from '@/lib/whichLang';

const STORE = 'lexis_babel_room';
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

export default function BabelPage() {
  const { locale } = useLocale();
  const t = babelT(locale);
  const qc = useQueryClient();
  // Sayfa yenilenirse odada kal.
  const [code, setCode] = useState<string | null>(() => {
    if (typeof window === 'undefined') return null;
    try { return window.sessionStorage.getItem(STORE); } catch { return null; }
  });
  const [joinCode, setJoinCode] = useState('');
  const [level, setLevel] = useState<BabelLevel>('beginner');
  const [bot, setBot] = useState(false);
  const [text, setText] = useState('');
  const [wrong, setWrong] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  const remember = (next: string | null) => {
    setCode(next);
    try { if (next) window.sessionStorage.setItem(STORE, next); else window.sessionStorage.removeItem(STORE); } catch { /* depolama kapalı */ }
  };

  const q = useQuery({ queryKey: ['babel', code], queryFn: () => babelApi.get(code as string), enabled: !!code, refetchInterval: (x) => (x.state.data?.status === 'done' ? false : 1000), gcTime: 0 });
  const league = useQuery({ queryKey: ['babel-league'], queryFn: babelApi.league, enabled: !code });
  const room = code ? q.data : undefined;
  const run = useMutation({
    mutationFn: (fn: () => Promise<BabelRoom>) => fn(),
    onSuccess: (r) => {
      setError(null); qc.setQueryData(['babel', r.code], r); remember(r.code);
      if (r.correct === false && r.status === 'question' && !r.solved.includes(r.me.pid)) setWrong(r.round);
      else if (r.correct) { setWrong(null); setText(''); }
    },
    onError: (e) => setError(babelError(t, errCode(e))),
  });
  const act = (fn: () => Promise<BabelRoom>) => { setError(null); run.mutate(fn); };
  const leave = () => {
    if (code) void babelApi.leave(code).catch(() => {});
    remember(null); setError(null); setText(''); setWrong(null);
  };
  const send = () => {
    if (!room || !text.trim() || run.isPending) return;
    const value = text.trim();
    act(() => babelApi.answer(room.code, room.round, value));
    setText('');
  };
  const solved = !!room?.solved.includes(room.me.pid);
  const winnerName = room?.players.find((p) => p.pid === room.winner)?.name;

  return (
    <div className="mx-auto w-full max-w-2xl space-y-4 p-4 md:p-8">
      <header>
        <h1 className="text-2xl font-extrabold text-gray-900 dark:text-slate-100">🗼 {t.title}</h1>
        <p className="text-sm text-gray-500 dark:text-slate-400">{t.subtitle}</p>
      </header>
      {error && <p role="alert" className="font-bold text-red-600">{error}</p>}

      {!code ? (
        <>
          <p className="text-sm text-gray-600 dark:text-slate-300">{t.how}</p>
          <section className={`${BOX} space-y-2`}>
            <h2 className="font-extrabold text-gray-900 dark:text-slate-100">{t.join}</h2>
            <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); if (joinCode.trim().length >= 4) act(() => babelApi.join(joinCode.trim())); }}>
              <input value={joinCode} onChange={(e) => setJoinCode(e.target.value.toUpperCase())} placeholder={t.codePh} aria-label={t.codePh} maxLength={8} className={INPUT} />
              <button type="submit" disabled={joinCode.trim().length < 4 || run.isPending} className="rounded-2xl bg-indigo-600 px-5 font-extrabold text-white disabled:opacity-50">{t.joinBtn}</button>
            </form>
          </section>
          <section className={`${BOX} space-y-4`}>
            <h2 className="font-extrabold text-gray-900 dark:text-slate-100">{t.create}</h2>
            <Chips label={t.level} value={level} onChange={setLevel} options={[['beginner', t.levelA], ['intermediate', t.levelB], ['advanced', t.levelC]]} />
            <label className="flex items-center gap-2 text-sm font-bold text-gray-800 dark:text-slate-100">
              <input type="checkbox" checked={bot} onChange={(e) => setBot(e.target.checked)} /> 🤖 {t.bot}
            </label>
            <button type="button" className={BTN} disabled={run.isPending} onClick={() => act(() => babelApi.create({ level, bot }))}>{t.create}</button>
          </section>
          <section className={`${BOX} space-y-1.5`}>
            <h2 className="font-extrabold text-gray-900 dark:text-slate-100">🏆 {t.league}</h2>
            {league.data?.rows.length ? league.data.rows.map((r, i) => (
              <div key={r.lang} className="flex justify-between text-sm text-gray-800 dark:text-slate-100">
                <span>{i + 1}. {langName(r.lang, locale)}</span>
                <span className="font-extrabold text-indigo-600">{t.wins.replace('{n}', String(r.wins))}</span>
              </div>
            )) : <p className="text-sm text-gray-500 dark:text-slate-400">{league.data ? t.leagueEmpty : '…'}</p>}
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
                  <button type="button" className={BTN} disabled={room.players.length < 2 || run.isPending} onClick={() => act(() => babelApi.start(room.code))}>{t.start}</button>
                  {room.players.length < 2 && <p className={MUTED}>{t.needPlayers}</p>}
                </>
              ) : <p className={MUTED}>{t.waitHost}</p>}
            </>
          )}

          {(room.status === 'question' || room.status === 'reveal') && (
            <div className={`${BOX} space-y-1 text-center`}>
              <p className={MUTED}>{t.question.replace('{n}', String(room.round + 1)).replace('{total}', String(room.total))}{room.status === 'question' && room.seconds_left != null ? ` · ⏱ ${t.secondsLeft.replace('{s}', String(room.seconds_left))}` : ''}</p>
              <p dir="auto" className="text-3xl font-extrabold text-gray-900 dark:text-slate-100">{room.prompt}</p>
              <p className="font-extrabold text-indigo-600">✍️ {t.writeIn.replace('{lang}', langName(room.me.lang, locale))}</p>
              {room.hint && !solved && <p dir="auto" className={MUTED}>{t.hint.replace('{x}', room.hint)}</p>}
            </div>
          )}

          {room.status === 'question' && (solved ? <p className="text-center font-extrabold text-green-600">✅ {t.solved}</p> : (
            <form className="space-y-2" onSubmit={(e) => { e.preventDefault(); send(); }}>
              <input value={text} onChange={(e) => setText(e.target.value)} placeholder={t.answerPh} aria-label={t.answerPh} dir="auto" autoFocus autoComplete="off" autoCorrect="off" spellCheck={false} maxLength={60} className={INPUT} />
              {wrong === room.round && <p role="alert" className="text-center text-sm font-bold text-red-600">{t.wrong}</p>}
              <button type="submit" className={BTN} disabled={!text.trim() || run.isPending}>{t.send}</button>
            </form>
          ))}

          {room.status === 'reveal' && (
            <div className={`${BOX} space-y-1`}>
              <p className="text-xs font-extrabold text-gray-400">{t.answers}</p>
              {Object.entries(room.answers).map(([lang, word]) => (
                <p key={lang} className="text-gray-900 dark:text-slate-100"><span className="text-gray-500">{langName(lang, locale)}: </span><bdi>{word}</bdi></p>
              ))}
            </div>
          )}

          {room.status === 'done' && (
            <p className="text-center text-xl font-extrabold text-gray-900 dark:text-slate-100">{winnerName ? `🏆 ${t.winner.replace('{x}', winnerName)}` : `🤝 ${t.draw}`}</p>
          )}

          <div className="space-y-2">
            <p className="text-xs font-extrabold text-gray-400">{room.status === 'done' ? t.results : t.players}</p>
            {room.players.map((p) => (
              <div key={p.pid} className={`${BOX} flex items-center justify-between ${p.left ? 'opacity-50' : ''}`}>
                <div>
                  <p className="font-bold text-gray-900 dark:text-slate-100">{p.bot ? '🤖 ' : '👤 '}{p.name}{p.pid === room.me.pid ? ` (${t.you})` : ''}{room.solved.includes(p.pid) && room.status !== 'done' ? ' ✅' : ''}</p>
                  <p className="text-xs text-gray-500">{langName(p.lang, locale)}{room.status === 'done' ? ` · ${t.correctN.replace('{n}', String(p.correct))}` : ''}</p>
                </div>
                <span className="text-lg font-extrabold text-indigo-600">{p.score}</span>
              </div>
            ))}
          </div>

          <button type="button" className={room.status === 'done' ? BTN : GHOST} onClick={leave}>{room.status === 'done' ? t.again : t.leave}</button>
        </>
      )}
    </div>
  );
}
