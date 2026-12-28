'use client';

// Öğrenci: canlı quiz (yoklama ile) ve sınıf dosyaları.
import { useEffect, useState } from 'react';
import { teachApi } from '@/lib/teachApi';
import { useLocale } from '@/lib/i18n';
import { teachLiveT } from '@/lib/teachLiveStrings';
import { getErrorMessage } from '@/lib/errors';
import { ErrorNote, Panel, useLoad, useTeachT } from '@/components/teach/ui';

const LETTERS = 'ABCDEF';

export function MyLiveQuiz() {
  const { t } = useTeachT();
  const x = teachLiveT(useLocale().locale);
  const { data, reload } = useLoad(async () => ({ quiz: await teachApi.myQuiz() }), t.error);
  const [actionError, setActionError] = useState('');
  const quiz = data?.quiz;
  const delay = quiz ? 3000 : 15000;

  useEffect(() => {
    const id = window.setInterval(() => { if (!document.hidden) reload(); }, delay);
    return () => window.clearInterval(id);
  }, [delay, reload]);

  if (!quiz) return null;
  const closed = quiz.revealed || quiz.my_choice !== null;
  const answer = async (choice: number) => {
    setActionError('');
    try { await teachApi.answerQuiz(quiz.id, quiz.index, choice); reload(); }
    catch (e: unknown) { setActionError(getErrorMessage(e, t.error)); }
  };

  return (
    <Panel title={`${x.lqTitle} · ${quiz.class_name} · ${quiz.index + 1}/${quiz.total}`}>
      <p className="mb-3 text-lg font-bold text-slate-800 dark:text-slate-100">{quiz.question}</p>
      <div className="grid gap-2">
        {quiz.options.map((o, i) => (
          <button key={i} type="button" disabled={closed} onClick={() => void answer(i)}
            className={`rounded-xl border p-3 text-left text-sm font-semibold ${quiz.answer_index === i ? 'border-emerald-500 text-emerald-600' : quiz.my_choice === i ? 'border-[#3B5BDB] text-[#3B5BDB]' : 'border-slate-200 text-slate-700 dark:border-slate-700 dark:text-slate-200'}`}>
            {LETTERS[i]}) {o}
          </button>
        ))}
      </div>
      {quiz.revealed && quiz.my_choice !== null
        ? <p className={`mt-2 font-bold ${quiz.my_choice === quiz.answer_index ? 'text-emerald-600' : 'text-red-500'}`}>{quiz.my_choice === quiz.answer_index ? x.lqCorrect : x.lqWrong}</p>
        : quiz.my_choice !== null ? <p className="mt-2 text-sm text-slate-400">{x.lqWaiting}</p> : null}
      <ErrorNote>{actionError}</ErrorNote>
    </Panel>
  );
}

export function MyFiles() {
  const { t } = useTeachT();
  const x = teachLiveT(useLocale().locale);
  const { data } = useLoad(teachApi.myFiles, t.error);
  const [actionError, setActionError] = useState('');
  if (!data?.length) return null;
  const open = async (id: string) => {
    try { window.location.assign(await teachApi.fileUrl(id)); }
    catch (e: unknown) { setActionError(getErrorMessage(e, t.error)); }
  };
  return (
    <Panel title={x.fTitle}>
      <ul className="space-y-1">
        {data.map((f) => (
          <li key={f.id}>
            <button type="button" className="text-left text-sm font-semibold text-[#3B5BDB]" onClick={() => void open(f.id)}>{f.name}</button>
            <span className="ml-2 text-xs text-slate-400">{f.class_name}</span>
          </li>
        ))}
      </ul>
      <ErrorNote>{actionError}</ErrorNote>
    </Panel>
  );
}
