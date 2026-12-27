'use client';

// Öğrenci karnesi: ödev, puan, devam ve öğretmen notu. Yazdırılabilir.
import { useCallback, useState } from 'react';
import { teachApi, type TeachReportCard } from '@/lib/teachApi';
import { useLocale } from '@/lib/i18n';
import { teachClassT } from '@/lib/teachClassStrings';
import { getErrorMessage } from '@/lib/errors';
import { ClassPicker } from '@/components/teach/ClassPicker';
import { ReportCardView } from '@/components/teach/ReportCardView';
import { ErrorNote, Note, Panel, fieldClass, ghostBtn, primaryBtn, useLoad, useTeachT } from '@/components/teach/ui';

function TeacherNote({ classId, userId, initial }: { classId: string; userId: string; initial: string }) {
  const { t } = useTeachT();
  const c = teachClassT(useLocale().locale);
  const [note, setNote] = useState(initial);
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState('');

  const save = async () => {
    setBusy(true);
    setActionError('');
    try { await teachApi.saveReportNote(classId, userId, note.trim()); setSaved(true); }
    catch (e: unknown) { setActionError(getErrorMessage(e, t.error)); }
    finally { setBusy(false); }
  };

  return (
    <div className="mt-4 space-y-2">
      <label className="block text-sm font-bold text-slate-600 dark:text-slate-300">{c.note}
        <textarea className={`${fieldClass} font-normal`} rows={3} maxLength={1000} value={note} onChange={(e) => { setNote(e.target.value); setSaved(false); }} />
      </label>
      <ErrorNote>{actionError}</ErrorNote>
      <div className="flex items-center gap-3 print:hidden">
        <button type="button" className={primaryBtn} disabled={busy} onClick={save}>{t.save}</button>
        {saved && <span className="text-sm font-semibold text-emerald-600">{t.saved}</span>}
      </div>
    </div>
  );
}

function Card({ classId, userId }: { classId: string; userId: string }) {
  const { t } = useTeachT();
  const load = useCallback((): Promise<TeachReportCard> => teachApi.reportCard(classId, userId), [classId, userId]);
  const { data, error } = useLoad(load, t.error);
  if (error) return <ErrorNote>{error}</ErrorNote>;
  if (!data) return <Note>{t.loading}</Note>;
  return (
    <Panel title={`${data.username ?? '—'} · ${data.class_name}`} action={<button type="button" className={`${ghostBtn} print:hidden`} onClick={() => window.print()}>{t.print}</button>}>
      <ReportCardView card={data} />
      <TeacherNote classId={classId} userId={userId} initial={data.note} />
    </Panel>
  );
}

function Students({ classId }: { classId: string }) {
  const { t } = useTeachT();
  const load = useCallback(() => teachApi.getClass(classId), [classId]);
  const { data, error } = useLoad(load, t.error);
  const [picked, setPicked] = useState('');
  if (error) return <ErrorNote>{error}</ErrorNote>;
  if (!data) return <Note>{t.loading}</Note>;
  if (data.students.length === 0) return <Panel><Note>{t.noStudents}</Note></Panel>;
  const id = picked || data.students[0].user_id;
  return (
    <div className="space-y-4">
      <select className={`${fieldClass} max-w-xs print:hidden`} aria-label={t.username} value={id} onChange={(e) => setPicked(e.target.value)}>
        {data.students.map((s) => <option key={s.user_id} value={s.user_id}>{s.username ?? '—'}</option>)}
      </select>
      <Card key={id} classId={classId} userId={id} />
    </div>
  );
}

export default function TeachReportCardPage() {
  return <ClassPicker>{(classId) => <Students key={classId} classId={classId} />}</ClassPicker>;
}
