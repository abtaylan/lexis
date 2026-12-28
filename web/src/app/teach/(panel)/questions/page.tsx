'use client';

// Soru kutusu: sınıfın soruları, öğretmen yanıtı.
import { useCallback, useState } from 'react';
import { teachApi, type TeachQuestion } from '@/lib/teachApi';
import { useLocale } from '@/lib/i18n';
import { teachExtraT } from '@/lib/teachExtraStrings';
import { getErrorMessage } from '@/lib/errors';
import { ClassPicker } from '@/components/teach/ClassPicker';
import { ErrorNote, Note, Panel, fieldClass, fmtDate, primaryBtn, useLoad, useTeachT } from '@/components/teach/ui';

function Item({ q, reload }: { q: TeachQuestion; reload: () => void }) {
  const { t, locale } = useTeachT();
  const x = teachExtraT(useLocale().locale);
  const [answer, setAnswer] = useState(q.answer ?? '');
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState('');
  const run = async (fn: () => Promise<unknown>) => {
    setBusy(true);
    setActionError('');
    try { await fn(); reload(); }
    catch (e: unknown) { setActionError(getErrorMessage(e, t.error)); }
    finally { setBusy(false); }
  };
  return (
    <Panel title={`${q.username ?? '—'} · ${fmtDate(q.created_at, locale)}`} action={
      <button type="button" className="text-xs font-semibold text-red-500" disabled={busy}
        onClick={() => { if (window.confirm(t.confirm)) void run(() => teachApi.removeQuestion(q.id)); }}>{t.delete}</button>
    }>
      <p className="mb-2 whitespace-pre-wrap text-sm text-slate-700 dark:text-slate-200">{q.body}</p>
      {!q.answered_at && <p className="mb-2 text-xs font-bold text-amber-600">{x.qWaiting}</p>}
      <textarea className={fieldClass} rows={2} maxLength={2000} aria-label={x.qAnswer} placeholder={x.qAnswer} value={answer} onChange={(e) => setAnswer(e.target.value)} />
      <ErrorNote>{actionError}</ErrorNote>
      <button type="button" className={`${primaryBtn} mt-2`} disabled={busy || !answer.trim() || answer.trim() === q.answer}
        onClick={() => void run(() => teachApi.answerQuestion(q.id, answer.trim()))}>{x.qAnswer}</button>
    </Panel>
  );
}

function Inbox({ classId }: { classId: string }) {
  const { t } = useTeachT();
  const x = teachExtraT(useLocale().locale);
  const load = useCallback(() => teachApi.questions(classId), [classId]);
  const { data, error, reload } = useLoad(load, t.error);
  if (error) return <ErrorNote>{error}</ErrorNote>;
  if (!data) return <Note>{t.loading}</Note>;
  if (data.length === 0) return <Panel><Note>{x.qNone}</Note></Panel>;
  const sorted = [...data].sort((a, b) => Number(!!a.answered_at) - Number(!!b.answered_at));
  return <div className="space-y-4">{sorted.map((q) => <Item key={q.id} q={q} reload={reload} />)}</div>;
}

export default function TeachQuestionsPage() {
  return <ClassPicker>{(classId) => <Inbox key={classId} classId={classId} />}</ClassPicker>;
}
