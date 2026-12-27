'use client';

// Öğrenci: tek ödev. Kelime seti → test (otomatik puan); diğer türler → sayfayı aç + "tamamladım".
import { useCallback, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { teachApi, type TeachWordItem } from '@/lib/teachApi';
import { TYPE_KEY, isKnownTarget } from '@/lib/teachTypes';
import { useLocale } from '@/lib/i18n';
import { teachClassT } from '@/lib/teachClassStrings';
import { getErrorMessage } from '@/lib/errors';
import { ErrorNote, Note, Panel, Progress, fmtDate, ghostBtn, primaryBtn, useLoad, useTeachT } from '@/components/teach/ui';

const shuffle = <T,>(list: T[]) => {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

interface Question { term: string; answer: string; options: string[] }

const buildQuiz = (items: TeachWordItem[]): Question[] => {
  const meanings = Array.from(new Set(items.map((i) => i.meaning)));
  return shuffle(items).map((i) => ({
    term: i.term,
    answer: i.meaning,
    options: shuffle([i.meaning, ...shuffle(meanings.filter((m) => m !== i.meaning)).slice(0, 3)]),
  }));
};

function Quiz({ items, onFinish }: { items: TeachWordItem[]; onFinish: (correct: number, total: number, sec: number, wrong: string[]) => void }) {
  const { t } = useTeachT();
  const [run, setRun] = useState<{ questions: Question[]; started: number } | null>(null);
  const [index, setIndex] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [chosen, setChosen] = useState<string | null>(null);
  const [wrong, setWrong] = useState<string[]>([]);

  if (!run) {
    return (
      <button type="button" className={primaryBtn} onClick={() => { setRun({ questions: buildQuiz(items), started: Date.now() }); setIndex(0); setCorrect(0); setChosen(null); setWrong([]); }}>
        {t.start} ({items.length})
      </button>
    );
  }
  const q = run.questions[index];
  const pick = (option: string) => { setChosen(option); if (option === q.answer) setCorrect(correct + 1); else setWrong([...wrong, q.term]); };
  const next = () => {
    if (index + 1 < run.questions.length) { setIndex(index + 1); setChosen(null); return; }
    onFinish(correct, run.questions.length, Math.round((Date.now() - run.started) / 1000), wrong.slice(0, 300));
    setRun(null);
  };

  return (
    <div className="space-y-3">
      <Progress value={(index / run.questions.length) * 100} />
      <p className="text-center text-2xl font-extrabold text-slate-800 dark:text-slate-100">{q.term}</p>
      <div className="grid gap-2 sm:grid-cols-2">
        {q.options.map((o) => {
          const state = chosen === null ? '' : o === q.answer ? 'bg-[#D5F5E6] border-[#0F766E] text-slate-800' : o === chosen ? 'bg-[#FFE0EC] border-[#BE185D] text-slate-800' : '';
          return (
            <button key={o} type="button" disabled={chosen !== null} onClick={() => pick(o)}
              className={`rounded-xl border-2 border-slate-200 px-3 py-3 text-sm font-semibold dark:border-slate-700 dark:text-slate-200 ${state}`}>{o}</button>
          );
        })}
      </div>
      {chosen !== null && <div className="text-center"><button type="button" className={primaryBtn} onClick={next}>{t.next}</button></div>}
    </div>
  );
}

export default function HomeworkDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { t, locale } = useTeachT();
  const lang = useLocale().locale;
  const load = useCallback(() => teachApi.myAssignment(id), [id]);
  const { data: a, error, reload } = useLoad(load, t.error);
  const [sendError, setSendError] = useState('');
  const [last, setLast] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (correct: number, total: number, sec: number, wrong: string[] = []) => {
    setBusy(true);
    setSendError('');
    try {
      await teachApi.submit(id, { correct, total, duration_sec: sec, detail: total ? { wrong } : undefined });
      if (total) setLast(Math.round((correct / total) * 100));
      reload();
    } catch (e: unknown) { setSendError(getErrorMessage(e, t.error)); }
    finally { setBusy(false); }
  };

  return (
    <div className="mx-auto w-full max-w-2xl space-y-4 p-4 md:p-6">
      <ErrorNote>{error}</ErrorNote>
      {!a && !error && <Note>{t.loading}</Note>}
      {a && (
        <>
          <div>
            <h1 className="text-xl font-bold text-slate-800 dark:text-slate-100">{a.title}</h1>
            <p className="text-xs text-slate-400">{t[TYPE_KEY[a.type]]} · {t.due}: {fmtDate(a.due_at, locale)} · {a.status === 'completed' ? t.done : t.pending}</p>
            {a.instructions && <p className="mt-2 whitespace-pre-line text-sm text-slate-600 dark:text-slate-300">{a.instructions}</p>}
          </div>
          {a.feedback && (
            <Panel title={teachClassT(lang).note}>
              <p className="whitespace-pre-line text-sm text-slate-700 dark:text-slate-300">{a.feedback}</p>
            </Panel>
          )}
          {(last !== null || a.score !== null) && (
            <Panel title={t.result}>
              <p className="text-3xl font-extrabold text-[#3B5BDB]">%{Math.round(last ?? a.score ?? 0)}</p>
              <p className="text-xs text-slate-400">{t.attempts}: {a.attempts}</p>
            </Panel>
          )}
          <Panel>
            {a.type === 'word_set' ? (
              <Quiz items={a.payload.items ?? []} onFinish={submit} />
            ) : (
              <div className="flex flex-wrap gap-2">
                {isKnownTarget(a.payload.path) && <Link href={a.payload.path} className={primaryBtn}>{t.open}</Link>}
                <button type="button" className={ghostBtn} disabled={busy || a.status === 'completed'} onClick={() => submit(0, 0, 0)}>
                  {a.status === 'completed' ? t.done : t.markDone}
                </button>
              </div>
            )}
          </Panel>
          <ErrorNote>{sendError}</ErrorNote>
        </>
      )}
    </div>
  );
}
