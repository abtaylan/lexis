'use client';

// Öğrenci: öğretmene soru sor, yanıtları gör.
import { useState, type FormEvent } from 'react';
import { teachApi, type TeachMyClass } from '@/lib/teachApi';
import { useLocale } from '@/lib/i18n';
import { teachExtraT } from '@/lib/teachExtraStrings';
import { getErrorMessage } from '@/lib/errors';
import { ErrorNote, Panel, fieldClass, fmtDate, primaryBtn, useLoad, useTeachT } from '@/components/teach/ui';

export function MyQuestions({ classes }: { classes: TeachMyClass[] }) {
  const { t, locale } = useTeachT();
  const x = teachExtraT(useLocale().locale);
  const { data, reload } = useLoad(teachApi.myQuestions, t.error);
  const [classId, setClassId] = useState('');
  const [body, setBody] = useState('');
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState('');
  if (classes.length === 0) return null;
  const id = classId || classes[0].id;

  const send = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setActionError('');
    try { await teachApi.askQuestion(id, body.trim()); setBody(''); reload(); }
    catch (err: unknown) { setActionError(getErrorMessage(err, t.error)); }
    finally { setBusy(false); }
  };

  return (
    <Panel title={x.qAsk}>
      <form onSubmit={send} className="space-y-2">
        {classes.length > 1 && (
          <select className={fieldClass} aria-label={t.klass} value={id} onChange={(e) => setClassId(e.target.value)}>
            {classes.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        )}
        <textarea className={fieldClass} rows={2} maxLength={1000} aria-label={x.qAsk} placeholder={x.qHint} value={body} onChange={(e) => setBody(e.target.value)} />
        <button type="submit" className={primaryBtn} disabled={busy || body.trim().length < 2}>{x.qSend}</button>
      </form>
      <ErrorNote>{actionError}</ErrorNote>
      {data && data.length > 0 && (
        <div className="mt-3 space-y-2">
          <p className="text-xs font-bold text-slate-400">{x.qMine}</p>
          {data.map((q) => (
            <div key={q.id} className="rounded-xl border border-slate-200 p-3 dark:border-slate-700">
              <p className="whitespace-pre-wrap text-sm text-slate-700 dark:text-slate-200">{q.body}</p>
              <p className="text-xs text-slate-400">{fmtDate(q.created_at, locale)}</p>
              {q.answer
                ? <p className="mt-2 whitespace-pre-wrap rounded-lg bg-emerald-50 p-2 text-sm text-slate-700 dark:bg-emerald-500/10 dark:text-slate-200">{q.answer}</p>
                : <p className="mt-1 text-xs font-bold text-amber-600">{x.qWaiting}</p>}
            </div>
          ))}
        </div>
      )}
    </Panel>
  );
}
