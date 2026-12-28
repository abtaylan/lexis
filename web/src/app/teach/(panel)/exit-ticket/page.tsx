'use client';

// Çıkış bileti: ders sonunda tek soru, öğrenci cevapları.
import { useCallback, useState, type FormEvent } from 'react';
import { teachApi } from '@/lib/teachApi';
import { useLocale } from '@/lib/i18n';
import { teachToolT } from '@/lib/teachToolStrings';
import { getErrorMessage } from '@/lib/errors';
import { ClassPicker } from '@/components/teach/ClassPicker';
import { ErrorNote, Note, Panel, fieldClass, fmtDate, ghostBtn, primaryBtn, useLoad, useTeachT } from '@/components/teach/ui';

function Tickets({ classId }: { classId: string }) {
  const { t, locale } = useTeachT();
  const x = teachToolT(useLocale().locale);
  const load = useCallback(() => teachApi.exitTickets(classId), [classId]);
  const { data, error, reload } = useLoad(load, t.error);
  const [question, setQuestion] = useState('');
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState('');

  const run = async (fn: () => Promise<unknown>) => {
    setBusy(true);
    setActionError('');
    try { await fn(); reload(); }
    catch (e: unknown) { setActionError(getErrorMessage(e, t.error)); }
    finally { setBusy(false); }
  };
  const add = (e: FormEvent) => {
    e.preventDefault();
    void run(async () => { await teachApi.createExitTicket(classId, question.trim()); setQuestion(''); });
  };

  return (
    <div className="space-y-4">
      <Panel>
        <form onSubmit={add} className="flex flex-wrap gap-2">
          <input className={`${fieldClass} flex-1`} maxLength={300} aria-label={x.etQuestion} placeholder={x.etQuestion} value={question} onChange={(e) => setQuestion(e.target.value)} />
          <button type="submit" className={primaryBtn} disabled={busy || question.trim().length < 2}>{x.etStart}</button>
          <button type="button" className={ghostBtn} onClick={reload}>↻</button>
        </form>
      </Panel>
      <ErrorNote>{error || actionError}</ErrorNote>
      {!data ? (!error && <Note>{t.loading}</Note>) : data.length === 0 ? <Panel><Note>{x.etNone}</Note></Panel> : data.map((q) => (
        <Panel key={q.id} title={q.question} action={
          <div className="flex items-center gap-3">
            {q.closed
              ? <span className="text-xs font-semibold text-slate-400">{x.etClosed}</span>
              : <button type="button" className="text-xs font-semibold text-slate-600 dark:text-slate-300" disabled={busy} onClick={() => void run(() => teachApi.closeExitTicket(q.id))}>{x.etClose}</button>}
            <button type="button" className="text-xs font-semibold text-red-500" disabled={busy}
              onClick={() => { if (window.confirm(t.confirm)) void run(() => teachApi.removeExitTicket(q.id)); }}>{t.delete}</button>
          </div>
        }>
          <p className="mb-2 text-xs text-slate-400">{fmtDate(q.created_at, locale)} · {x.etAnswers}: {q.answers.length}/{q.student_count}</p>
          <ul className="space-y-1">
            {q.answers.map((a, i) => (
              <li key={i} className="rounded-lg bg-slate-50 px-3 py-2 text-sm text-slate-700 dark:bg-slate-800 dark:text-slate-200"><b>{a.username ?? '—'}:</b> {a.answer}</li>
            ))}
          </ul>
        </Panel>
      ))}
    </div>
  );
}

export default function TeachExitTicketPage() {
  return <ClassPicker>{(classId) => <Tickets key={classId} classId={classId} />}</ClassPicker>;
}
