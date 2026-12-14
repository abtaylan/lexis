'use client';
// Harf Çemberi — A'dan Z'ye harf çemberi (15 Aralık 2026). Alt Geri/Ana Menü çubuğu layout'tan gelir.
import { useCallback, useEffect, useRef, useState } from 'react';
import { useLocale } from '@/lib/i18n';
import { harfApi, type HarfLetter, type HarfState } from '@/lib/api';
import { examDisplayName } from '@/lib/examLabels';
import { HARF_LEVELS, HARF_STRINGS, HARF_UI } from '@/lib/harfStrings';
import { HarfWheel } from '@/components/harf/HarfWheel';

const COLORS: Record<HarfLetter['status'], string> = {
  pending: '#B59B5E',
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

export default function HarfPage() {
  const { locale } = useLocale();
  const t = HARF_STRINGS[locale] ?? HARF_STRINGS.en;
  const ui = HARF_UI[locale] ?? HARF_UI.en;
  const [best, setBest] = useState(() => {
    try { return typeof window === 'undefined' ? 0 : Number(localStorage.getItem('harf_best') || 0); } catch { return 0; }
  });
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
      const r = await harfApi.finish(id);
      setResult(r);
      try {
        if (r.state.correct > Number(localStorage.getItem('harf_best') || 0)) {
          localStorage.setItem('harf_best', String(r.state.correct));
          setBest(r.state.correct);
        }
      } catch { /* yok */ }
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

  const pick = async (i: number) => {
    if (!state || busy || flash || state.current?.index === i) return;
    setBusy(true);
    try {
      const r = await harfApi.goto(state.id, i);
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
        <HarfWheel
          letters={state.letters}
          current={cur?.index ?? null}
          onPick={pick}
          timer={
            <div className="flex items-center gap-3 rounded-full bg-black/55 px-4 py-1.5 backdrop-blur">
              <span className={`display text-2xl font-bold tabular-nums ${remaining <= 20 ? 'text-red-400' : 'text-white'}`}>{fmt(remaining)}</span>
              <span className="text-xs font-bold text-green-400">{state.correct}</span>
              <span className="text-xs font-bold text-red-400">{state.wrong}</span>
              <span className="text-xs font-bold text-orange-400">{state.letters.filter((l) => l.status === 'pass').length}</span>
            </div>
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
                  {Object.keys(opts?.exams ?? {}).filter((k) => (opts?.exams[k] ?? 0) > 0).map((e) => (
                    <button key={e} onClick={() => setExam(e)} className={chip(exam === e)}>{examDisplayName(e)}</button>
                  ))}
                </div>
                {opts && <p className="text-xs text-gray-400">{t.examCards.replace('{n}', String(exam ? opts.exams[exam] ?? 0 : opts.exam_cards))}</p>}
              </>
            )}
          </div>
          <div className={`${box} space-y-3`}>
            <div className="text-center">
              <p className="display text-lg font-bold text-gray-900 dark:text-white">{ui.summary.replace('{l}', String(opts?.letters ?? 26)).replace('{s}', String(seconds))}</p>
              {best > 0 && <span className="mt-1 inline-block rounded-full bg-orange-100 px-2.5 py-0.5 text-xs font-bold text-orange-600">{ui.record.replace('{n}', String(best))}</span>}
            </div>
            <div className="grid grid-cols-3 gap-2">
              {HARF_LEVELS.map((lv) => (
                <button key={lv.key} onClick={() => setSeconds(lv.seconds)} className={chip(seconds === lv.seconds)}>{ui[lv.key]}</button>
              ))}
            </div>
            <p className="text-center text-xs text-gray-500 dark:text-slate-400">{ui.hint}</p>
            <div className="flex justify-center gap-3 text-xs font-semibold">
              <span className="text-green-600">● {t.correct}</span>
              <span className="text-red-500">● {t.wrong}</span>
              <span className="text-orange-500">● {t.pass}</span>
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
