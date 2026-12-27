'use client';

// Sınıfa tek yönlü duyuru.
import { useCallback, useState, type FormEvent } from 'react';
import { teachApi } from '@/lib/teachApi';
import { useLocale } from '@/lib/i18n';
import { teachClassT } from '@/lib/teachClassStrings';
import { getErrorMessage } from '@/lib/errors';
import { ClassPicker } from '@/components/teach/ClassPicker';
import { ErrorNote, Note, Panel, fieldClass, fmtDate, primaryBtn, useLoad, useTeachT } from '@/components/teach/ui';

function Board({ classId }: { classId: string }) {
  const { t, locale } = useTeachT();
  const c = teachClassT(useLocale().locale);
  const load = useCallback(() => teachApi.announcements(classId), [classId]);
  const { data, error, reload } = useLoad(load, t.error);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState('');

  const run = async (fn: () => Promise<unknown>) => {
    setBusy(true);
    setActionError('');
    try { await fn(); reload(); }
    catch (e: unknown) { setActionError(getErrorMessage(e, t.error)); }
    finally { setBusy(false); }
  };
  const send = (e: FormEvent) => {
    e.preventDefault();
    void run(async () => {
      await teachApi.createAnnouncement({ class_id: classId, title: title.trim(), body: body.trim() });
      setTitle('');
      setBody('');
    });
  };

  return (
    <div className="space-y-4">
      <Panel>
        <form onSubmit={send} className="space-y-3">
          <input className={fieldClass} aria-label={c.annTitle} placeholder={c.annTitle} required minLength={2} maxLength={120} value={title} onChange={(e) => setTitle(e.target.value)} />
          <textarea className={fieldClass} aria-label={c.annBody} placeholder={c.annBody} required maxLength={2000} rows={4} value={body} onChange={(e) => setBody(e.target.value)} />
          <button type="submit" className={primaryBtn} disabled={busy || title.trim().length < 2 || !body.trim()}>{c.send}</button>
        </form>
      </Panel>
      <ErrorNote>{error || actionError}</ErrorNote>
      {!data ? (!error && <Note>{t.loading}</Note>) : data.length === 0 ? <Panel><Note>{c.noAnn}</Note></Panel> : data.map((a) => (
        <Panel key={a.id} title={a.title} action={
          <button type="button" className="text-xs font-semibold text-red-500" disabled={busy}
            onClick={() => { if (window.confirm(t.confirm)) void run(() => teachApi.removeAnnouncement(a.id)); }}>{t.delete}</button>
        }>
          <p className="whitespace-pre-wrap text-sm text-slate-700 dark:text-slate-300">{a.body}</p>
          <p className="mt-2 text-xs text-slate-400">{fmtDate(a.created_at, locale)}</p>
        </Panel>
      ))}
    </div>
  );
}

export default function TeachAnnouncementsPage() {
  return <ClassPicker>{(classId) => <Board key={classId} classId={classId} />}</ClassPicker>;
}
