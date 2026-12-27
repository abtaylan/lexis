'use client';

// Sınıf içi gruplar: grup oluştur, öğrencileri yerleştir.
import { useCallback, useState, type FormEvent } from 'react';
import { teachApi } from '@/lib/teachApi';
import { useLocale } from '@/lib/i18n';
import { teachClassT } from '@/lib/teachClassStrings';
import { getErrorMessage } from '@/lib/errors';
import { ClassPicker } from '@/components/teach/ClassPicker';
import { ErrorNote, Note, Panel, fieldClass, primaryBtn, useLoad, useTeachT } from '@/components/teach/ui';

function Board({ classId }: { classId: string }) {
  const { t } = useTeachT();
  const c = teachClassT(useLocale().locale);
  const load = useCallback(() => teachApi.groups(classId), [classId]);
  const { data, error, reload } = useLoad(load, t.error);
  const [name, setName] = useState('');
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState('');

  if (error) return <ErrorNote>{error}</ErrorNote>;
  if (!data) return <Note>{t.loading}</Note>;

  const run = async (fn: () => Promise<unknown>) => {
    setBusy(true);
    setActionError('');
    try { await fn(); reload(); }
    catch (e: unknown) { setActionError(getErrorMessage(e, t.error)); }
    finally { setBusy(false); }
  };
  const add = (e: FormEvent) => {
    e.preventDefault();
    void run(async () => { await teachApi.createGroup(classId, name.trim()); setName(''); });
  };

  return (
    <div className="space-y-4">
      <Panel>
        <form onSubmit={add} className="flex flex-wrap gap-2">
          <input className={`${fieldClass} max-w-xs`} aria-label={c.newGroup} placeholder={c.newGroup} required maxLength={60} value={name} onChange={(e) => setName(e.target.value)} />
          <button type="submit" className={primaryBtn} disabled={busy || !name.trim()}>{t.create}</button>
        </form>
      </Panel>
      <ErrorNote>{actionError}</ErrorNote>
      {data.groups.length === 0 ? <Panel><Note>{c.noGroups}</Note></Panel> : (
        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {data.groups.map((g) => {
            const members = data.students.filter((s) => s.group_id === g.id);
            return (
              <Panel key={g.id} title={`${g.name} (${members.length})`} action={
                <button type="button" className="text-xs font-semibold text-red-500" disabled={busy}
                  onClick={() => { if (window.confirm(t.confirm)) void run(() => teachApi.removeGroup(g.id)); }}>{t.delete}</button>
              }>
                <p className="text-sm text-slate-700 dark:text-slate-300">{members.map((s) => s.username ?? '—').join(', ') || '—'}</p>
              </Panel>
            );
          })}
        </div>
      )}
      <Panel title={`${t.students} (${data.students.length})`}>
        {data.students.length === 0 ? <Note>{t.noStudents}</Note> : (
          <ul className="divide-y divide-slate-100 dark:divide-slate-800">
            {data.students.map((s) => (
              <li key={s.user_id} className="flex items-center justify-between gap-2 py-2">
                <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">{s.username ?? '—'}</span>
                <select className={`${fieldClass} max-w-[12rem]`} aria-label={t.groups} disabled={busy} value={s.group_id ?? ''}
                  onChange={(e) => void run(() => teachApi.setStudentGroup(classId, s.user_id, e.target.value || null))}>
                  <option value="">{c.noGroup}</option>
                  {data.groups.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}
                </select>
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </div>
  );
}

export default function TeachGroupsPage() {
  return <ClassPicker>{(classId) => <Board key={classId} classId={classId} />}</ClassPicker>;
}
