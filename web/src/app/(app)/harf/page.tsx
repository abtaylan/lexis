'use client';
// Harf Çemberi — A'dan Z'ye harf çemberi (15 Aralık 2026). Alt Geri/Ana Menü çubuğu layout'tan gelir.
import { useCallback, useEffect, useRef, useState } from 'react';
import { useLocale } from '@/lib/i18n';
import { harfApi, type HarfLetter, type HarfState } from '@/lib/api';
import { HARF_EXAMS, HARF_SECONDS, HARF_STRINGS } from '@/lib/harfStrings';

const COLORS: Record<HarfLetter['status'], string> = {
  pending: '#4C6FFF',
  pass: '#F97316',
  correct: '#22C55E',
  wrong: '#EF4444',
};
type Source = 'exam' | 'pool' | 'own';
type Reveal = { letter: string; word: string; meaning: string; status: string }[];

function fmt(sec: number) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

function Wheel({ letters, current, center }: { letters: HarfLetter[]; current: number | null; center: React.ReactNode }) {
  const n = Math.max(letters.length, 1);
  const R = 118;
  return (
    <div className="relative mx-auto aspect-square w-full max-w-[22rem]">
      <svg viewBox="0 0 300 300" className="absolute inset-0 h-full w-full">
        <circle cx="150" cy="150" r={R} fill="none" stroke="currentColor" className="text-gray-200 dark:text-slate-700" strokeWidth="1.5" />
        {letters.map((l, i) => {
          const a = (i / n) * Math.PI * 2 - Math.PI / 2;
          const x = 150 + R * Math.cos(a);
          const y = 150 + R * Math.sin(a);
          const isCur = current === i;
          return (
            <g key={l.letter + i}>
              <circle cx={x} cy={y} r={isCur ? 19 : 15} fill={COLORS[l.status]} stroke={isCur ? '#fff' : 'none'} strokeWidth={isCur ? 3 : 0} />
              {isCur && <circle cx={x} cy={y} r="22" fill="none" stroke={COLORS[l.status]} strokeWidth="2" opacity="0.5" />}
              <text x={x} y={y + 5} textAnchor="middle" fontSize={isCur ? 16 : 13} fontWeight="700" fill="#fff">{l.letter}</text>
            </g>
          );
        })}
      </svg>
      <div className="absolute inset-[22%] flex flex-col items-center justify-center text-center">{center}</div>
    </div>
  );
}

export default function HarfPage() {
  const { locale } = useLocale();
  const t = HARF_STRINGS[locale] ?? HARF_STRINGS.en;
  const [opts, setOpts] = useState<Awaited<ReturnType<typeof harfApi.options>> | null>(null);
  const [source, setSource] = useState<Source>('exam');
  const [exam, setExam] = useState<string | null>(null);
  const [seconds, setSeconds] = useState(300);
  const [state, setState] = useState<HarfState | null>(null);
  const [remaining, setRemaining] = useState(0);
  const [guess, setGuess] = useState('');
  const [busy, setBusy] = useState(false);
  const [flash, setFlash] = useState<{ ok: boolean; word?: string } | null>(null);
  const [err, setErr] = useState('');
  const [result, setResult] = useState<{ state: HarfState; reveal: Reveal } | null>(null);
  const endRef = useRef(0);
  const finishing = useRef(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    harfApi.options().then(setOpts).catch(() => setErr(t.error));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const finish = useCallback(async (id: string) => {
    if (finishing.current) return;
    finishing.current = true;
    try {
      setResult(await harfApi.finish(id));
    } catch {
      setErr(t.error);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const apply = useCallback((s: HarfState) => {
    setState(s);
    endRef.current = Date.now() + s.remaining_seconds * 1000;
    setRemaining(s.remaining_seconds);
    if (s.status === 'finished' || !s.current) void finish(s.id);
  }, [finish]);

  useEffect(() => {
    if (!state || result) return;
    const id = setInterval(() => {
      const left = Math.max(0, Math.round((endRef.current - Date.now()) / 1000));
      setRemaining(left);
      if (left <= 0) void finish(state.id);
    }, 250);
    return () => clearInterval(id);
  }, [state, result, finish]);

  const curIndex = state?.current?.index;
  useEffect(() => {
    if (curIndex !== undefined && !flash) inputRef.current?.focus();
  }, [curIndex, flash]);

  const start = async () => {
    setErr('');
    setBusy(true);
    finishing.current = false;
    setResult(null);
    try {
      apply(await harfApi.start(source, source === 'exam' ? exam : null, seconds));
    } catch (e: unknown) {
      const status = (e as { response?: { status?: number } })?.response?.status;
      setErr(status === 409 ? t.notEnough : status === 400 ? t.unsupported : t.error);
    } finally {
      setBusy(false);
    }
  };

  const advance = (next: HarfState, ms: number) => {
    setTimeout(() => {
      setFlash(null);
      setGuess('');
      apply(next);
    }, ms);
  };

  const submit = async () => {
    if (!state?.current || busy || flash || !guess.trim()) return;
    setBusy(true);
    try {
      const r = await harfApi.answer(state.id, guess);
      if (r.result === 'timeout' || r.result === 'finished') {
        apply(r.state);
      } else {
        setFlash({ ok: r.result === 'correct', word: r.word });
        advance(r.state, r.result === 'correct' ? 650 : 1500);
      }
    } catch {
      setErr(t.error);
    } finally {
      setBusy(false);
    }
  };

  const pass = async () => {
    if (!state?.current || busy || flash) return;
    setBusy(true);
    try {
      const r = await harfApi.pass(state.id);
      setGuess('');
      apply(r.state);
    } catch {
      setErr(t.error);
    } finally {
      setBusy(false);
    }
  };

  const reset = () => {
    setState(null);
    setResult(null);
    setFlash(null);
    setGuess('');
    setErr('');
  };

  const box = 'rounded-2xl border border-gray-100 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900';
  const dir = locale === 'ar' ? 'rtl' : 'ltr';

  // ── Sonuç ──
  if (result) {
    const s = result.state;
    const timeUp = s.remaining_seconds <= 0;
    return (
      <div dir={dir} className="mx-auto max-w-xl space-y-4 p-4 sm:p-6">
        <div className={`${box} text-center`}>
          <h1 className="display text-2xl font-bold text-gray-900 dark:text-white">{timeUp ? t.timeUp : t.done}</h1>
          <div className="mt-3 flex justify-center gap-4 text-sm font-semibold">
            <span className="text-green-600">{t.correct}: {s.correct}</span>
            <span className="text-red-500">{t.wrong}: {s.wrong}</span>
            <span className="text-orange-500">{t.passed}: {s.letters.filter((l) => l.status === 'pass' || l.status === 'pending').length}</span>
          </div>
          <p className="mt-2 text-sm text-gray-600 dark:text-slate-300">{s.xp > 0 ? t.xp.replace('{n}', String(s.xp)) : t.noXp}</p>
        </div>
        <div className={box}>
          <h2 className="mb-2 text-sm font-semibold text-gray-700 dark:text-slate-200">{t.yourWords}</h2>
          <ul className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
            {result.reveal.map((r) => (
              <li key={r.letter} className="flex items-center gap-2 text-sm">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white" style={{ background: COLORS[(r.status as HarfLetter['status']) ?? 'pending'] }}>{r.letter}</span>
                <span className="font-semibold text-gray-900 dark:text-white">{r.word}</span>
                <span className="truncate text-gray-500 dark:text-slate-400">{r.meaning}</span>
              </li>
            ))}
          </ul>
        </div>
        <button onClick={reset} className="w-full rounded-xl bg-indigo-600 py-3 text-sm font-semibold text-white hover:bg-indigo-700">{t.again}</button>
      </div>
    );
  }

  // ── Oyun ──
  if (state) {
    const cur = state.current;
    const posLabel = cur ? t.pos[cur.pos] ?? cur.pos : '';
    return (
      <div dir={dir} className="mx-auto max-w-xl space-y-4 p-4 sm:p-6">
        <Wheel
          letters={state.letters}
          current={cur?.index ?? null}
          center={
            <>
              <div className={`display text-3xl font-bold ${remaining <= 20 ? 'text-red-500' : 'text-gray-900 dark:text-white'}`}>{fmt(remaining)}</div>
              <div className="mt-1 flex gap-2 text-xs font-semibold">
                <span className="text-green-600">{state.correct}</span>
                <span className="text-red-500">{state.wrong}</span>
                <span className="text-orange-500">{state.letters.filter((l) => l.status === 'pass').length}</span>
              </div>
            </>
          }
        />
        {cur && (
          <div className={`${box} space-y-3`}>
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-gray-500 dark:text-slate-400">
              <span className="rounded-full bg-indigo-100 px-2 py-0.5 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">{t.startsWith.replace('{l}', cur.letter)}</span>
              <span>{t.letters.replace('{n}', String(cur.length))}</span>
              {posLabel && <span>· {posLabel}</span>}
            </div>
            <p className="text-lg font-semibold text-gray-900 dark:text-white">{cur.meaning || cur.definition}</p>
            {cur.meaning && cur.definition && <p className="text-sm italic text-gray-500 dark:text-slate-400">{cur.definition}</p>}
            {flash && (
              <p className={`rounded-lg px-3 py-2 text-sm font-semibold ${flash.ok ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                {flash.ok ? t.correct : `${t.answerWas}: ${flash.word}`}
              </p>
            )}
            <form
              onSubmit={(e) => { e.preventDefault(); void submit(); }}
              className="flex gap-2"
            >
              <input
                ref={inputRef}
                value={guess}
                onChange={(e) => setGuess(e.target.value)}
                disabled={busy || !!flash}
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                placeholder={t.placeholder}
                className="min-w-0 flex-1 rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-base outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
              <button type="submit" disabled={busy || !!flash || !guess.trim()} className="rounded-xl bg-green-600 px-4 text-sm font-semibold text-white disabled:opacity-40">{t.send}</button>
              <button type="button" onClick={pass} disabled={busy || !!flash} className="rounded-xl bg-orange-500 px-4 text-sm font-semibold text-white disabled:opacity-40">{t.pass}</button>
            </form>
          </div>
        )}
        {err && <p className="text-sm text-red-500">{err}</p>}
      </div>
    );
  }

  // ── Kurulum ──
  const supported = opts?.supported !== false;
  const chip = (on: boolean) =>
    `rounded-full border px-3.5 py-1.5 text-sm font-semibold transition ${on ? 'border-indigo-600 bg-indigo-600 text-white' : 'border-gray-200 bg-white text-gray-700 hover:border-indigo-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'}`;
  return (
    <div dir={dir} className="mx-auto max-w-xl space-y-4 p-4 sm:p-6">
      <div>
        <h1 className="display text-2xl font-bold text-gray-900 dark:text-white">{t.title}</h1>
        <p className="text-sm text-gray-500 dark:text-slate-400">{t.subtitle}</p>
      </div>
      {!supported ? (
        <div className={box}>{t.unsupported}</div>
      ) : (
        <>
          <div className={`${box} space-y-3`}>
            <h2 className="text-sm font-semibold text-gray-700 dark:text-slate-200">{t.source}</h2>
            <div className="flex flex-wrap gap-2">
              {(['exam', 'pool', 'own'] as Source[]).map((s) => (
                <button key={s} onClick={() => setSource(s)} className={chip(source === s)}>
                  {s === 'exam' ? t.srcExam : s === 'pool' ? t.srcPool : t.srcOwn}
                </button>
              ))}
            </div>
            {source === 'exam' && (
              <>
                <h2 className="text-sm font-semibold text-gray-700 dark:text-slate-200">{t.exam}</h2>
                <div className="flex flex-wrap gap-2">
                  <button onClick={() => setExam(null)} className={chip(exam === null)}>{t.examAll}</button>
                  {HARF_EXAMS.map((e) => (
                    <button key={e} onClick={() => setExam(e)} className={chip(exam === e)}>{e.toUpperCase()}</button>
                  ))}
                </div>
                {opts && <p className="text-xs text-gray-400">{t.examCards.replace('{n}', String(exam ? opts.exams[exam] ?? 0 : opts.exam_cards))}</p>}
              </>
            )}
          </div>
          <div className={`${box} space-y-3`}>
            <h2 className="text-sm font-semibold text-gray-700 dark:text-slate-200">{t.time}</h2>
            <div className="flex flex-wrap gap-2">
              {HARF_SECONDS.map((s) => (
                <button key={s} onClick={() => setSeconds(s)} className={chip(seconds === s)}>{s / 60} {t.min}</button>
              ))}
            </div>
          </div>
          {err && <p className="text-sm text-red-500">{err}</p>}
          <button onClick={start} disabled={busy} className="w-full rounded-xl bg-indigo-600 py-3 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50">
            {busy ? t.starting : t.start}
          </button>
        </>
      )}
    </div>
  );
}
