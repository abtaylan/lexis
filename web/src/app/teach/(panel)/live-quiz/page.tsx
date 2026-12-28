'use client';

// Canlı quiz (öğretmen): projeksiyon ekranı. Öğrenciler ödev ekranından cevaplar.
import { useCallback, useEffect, useState } from 'react';
import { teachApi } from '@/lib/teachApi';
import { useLocale } from '@/lib/i18n';
import { teachLiveT } from '@/lib/teachLiveStrings';
import { getErrorMessage } from '@/lib/errors';
import { ClassPicker } from '@/components/teach/ClassPicker';
import { ErrorNote, Note, Panel, ghostBtn, primaryBtn, useLoad, useTeachT } from '@/components/teach/ui';

const LETTERS = 'ABCDEF';

function Setup({ onStart, busy }: { onStart: (ids: string[]) => void; busy: boolean }) {
  const { t } = useTeachT();
  const x = teachLiveT(useLocale().locale);
  const { data, error } = useLoad(teachApi.bank, t.error);
  const [picked, setPicked] = useState<string[]>([]);
  if (error) return <ErrorNote>{error}</ErrorNote>;
  if (!data) return <Note>{t.loading}</Note>;
  if (data.length === 0) return <Panel><Note>{x.lqNoBank}</Note></Panel>;
  return (
    <Panel title={x.lqPick}>
      <ul className="mb-3 space-y-1">
        {data.map((q) => (
          <li key={q.id}>
            <label className="flex items-start gap-2 text-sm text-slate-700 dark:text-slate-200">
              <input type="checkbox" className="mt-1" checked={picked.includes(q.id)}
                onChange={(e) => setPicked((l) => (e.target.checked ? [...l, q.id] : l.filter((id) => id !== q.id)))} />
              {q.question}
            </label>
          </li>
        ))}
      </ul>
      <button type="button" className={primaryBtn} disabled={busy || picked.length === 0 || picked.length > 30} onClick={() => onStart(picked)}>
        {x.lqStart} ({picked.length})
      </button>
    </Panel>
  );
}

function Quiz({ classId }: { classId: string }) {
  const { t } = useTeachT();
  const x = teachLiveT(useLocale().locale);
  const load = useCallback(async () => ({ quiz: await teachApi.quiz(classId) }), [classId]);
  const { data, error, reload } = useLoad(load, t.error);
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState('');
  const [setup, setSetup] = useState(false);
  const quiz = data?.quiz;
  const live = !!quiz && !quiz.finished;

  useEffect(() => {
    if (!live) return;
    const id = window.setInterval(reload, 3000);
    return () => window.clearInterval(id);
  }, [live, reload]);

  const run = async (fn: () => Promise<unknown>) => {
    setBusy(true);
    setActionError('');
    try { await fn(); setSetup(false); reload(); }
    catch (e: unknown) { setActionError(getErrorMessage(e, t.error)); }
    finally { setBusy(false); }
  };

  if (!data) return error ? <ErrorNote>{error}</ErrorNote> : <Note>{t.loading}</Note>;
  const start = (ids: string[]) => void run(() => teachApi.startQuiz(classId, ids));

  if (!quiz || setup) {
    return <div className="space-y-4"><ErrorNote>{actionError}</ErrorNote><Setup onStart={start} busy={busy} /></div>;
  }

  return (
    <div className="space-y-4">
      <ErrorNote>{error || actionError}</ErrorNote>
      {!quiz.finished && (
        <Panel title={`${quiz.index + 1}/${quiz.total}`} action={<span className="text-sm font-bold text-slate-500">{x.lqAnswered}: {quiz.answered}/{quiz.student_count}</span>}>
          <p className="mb-4 text-2xl font-extrabold text-slate-800 dark:text-slate-100">{quiz.question}</p>
          <div className="grid gap-2 md:grid-cols-2">
            {quiz.options.map((o, i) => (
              <div key={i} className={`rounded-xl border p-4 text-lg font-semibold ${quiz.answer_index === i ? 'border-emerald-500 bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300' : 'border-slate-200 text-slate-700 dark:border-slate-700 dark:text-slate-200'}`}>
                {LETTERS[i]}) {o}{quiz.counts ? <span className="float-right">{quiz.counts[i]}</span> : null}
              </div>
            ))}
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <button type="button" className={primaryBtn} disabled={busy} onClick={() => void run(() => teachApi.advanceQuiz(quiz.id, quiz.index, quiz.revealed))}>
              {!quiz.revealed ? x.lqReveal : quiz.index + 1 < quiz.total ? x.lqNext : x.lqFinish}
            </button>
            <button type="button" className={ghostBtn} disabled={busy} onClick={() => { if (window.confirm(t.confirm)) void run(() => teachApi.endQuiz(quiz.id)); }}>{x.lqEnd}</button>
          </div>
        </Panel>
      )}
      {(quiz.revealed || quiz.finished) && (
        <Panel title={x.lqLeaders}>
          <ol className="space-y-1">
            {quiz.leaders.map((l, i) => (
              <li key={i} className="flex justify-between rounded-lg bg-slate-50 px-3 py-2 text-sm font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                <span>{i + 1}. {l.username ?? '—'}</span><span>{l.score}</span>
              </li>
            ))}
          </ol>
        </Panel>
      )}
      {quiz.finished && <button type="button" className={primaryBtn} onClick={() => setSetup(true)}>{x.lqStart}</button>}
    </div>
  );
}

export default function TeachLiveQuizPage() {
  return <ClassPicker>{(classId) => <Quiz key={classId} classId={classId} />}</ClassPicker>;
}
