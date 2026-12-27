'use client';

// Sınıf + gün seçerek yoklama.
import { useCallback, useState } from 'react';
import { teachApi, type AttendanceStatus } from '@/lib/teachApi';
import { useLocale } from '@/lib/i18n';
import { teachClassT } from '@/lib/teachClassStrings';
import { getErrorMessage } from '@/lib/errors';
import { ClassPicker } from '@/components/teach/ClassPicker';
import { ErrorNote, Note, Panel, fieldClass, ghostBtn, primaryBtn, useLoad, useTeachT } from '@/components/teach/ui';

const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};
const STATUS: { key: AttendanceStatus; on: string }[] = [
  { key: 'present', on: 'bg-emerald-500 text-white' },
  { key: 'late', on: 'bg-amber-500 text-white' },
  { key: 'excused', on: 'bg-sky-500 text-white' },
  { key: 'absent', on: 'bg-red-500 text-white' },
];

function Sheet({ classId, day }: { classId: string; day: string }) {
  const { t } = useTeachT();
  const c = teachClassT(useLocale().locale);
  const load = useCallback(() => teachApi.attendance(classId, day), [classId, day]);
  const { data, error, reload } = useLoad(load, t.error);
  const [marks, setMarks] = useState<Record<string, AttendanceStatus>>({});
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState('');

  if (error) return <ErrorNote>{error}</ErrorNote>;
  if (!data) return <Note>{t.loading}</Note>;
  if (data.length === 0) return <Panel><Note>{t.noStudents}</Note></Panel>;

  const value = (id: string, stored: AttendanceStatus | null) => marks[id] ?? stored;
  const mark = (id: string, s: AttendanceStatus) => { setMarks((m) => ({ ...m, [id]: s })); setSaved(false); };
  const save = async () => {
    setBusy(true);
    setActionError('');
    try {
      const items = data.flatMap((r) => {
        const status = value(r.user_id, r.status);
        return status ? [{ user_id: r.user_id, status }] : [];
      });
      await teachApi.saveAttendance(classId, day, items);
      setSaved(true);
      reload();
    } catch (e: unknown) { setActionError(getErrorMessage(e, t.error)); }
    finally { setBusy(false); }
  };

  return (
    <Panel title={`${t.students} (${data.length})`} action={
      <button type="button" className={ghostBtn} onClick={() => { setMarks(Object.fromEntries(data.map((r) => [r.user_id, 'present' as const]))); setSaved(false); }}>{c.allPresent}</button>
    }>
      <ul className="divide-y divide-slate-100 dark:divide-slate-800">
        {data.map((r) => (
          <li key={r.user_id} className="flex flex-wrap items-center justify-between gap-2 py-2">
            <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">
              {r.username ?? '—'}
              <span className="ml-2 text-xs font-normal text-slate-400">{c.absent}: {r.absent_total} · {c.late}: {r.late_total}</span>
            </span>
            <span className="flex flex-wrap gap-1">
              {STATUS.map((s) => {
                const on = value(r.user_id, r.status) === s.key;
                return (
                  <button key={s.key} type="button" aria-pressed={on} onClick={() => mark(r.user_id, s.key)}
                    className={`rounded-lg px-2.5 py-1 text-xs font-semibold ${on ? s.on : 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400'}`}>
                    {c[s.key]}
                  </button>
                );
              })}
            </span>
          </li>
        ))}
      </ul>
      <ErrorNote>{actionError}</ErrorNote>
      <div className="mt-3 flex items-center gap-3">
        <button type="button" className={primaryBtn} disabled={busy} onClick={save}>{c.save}</button>
        {saved && <span className="text-sm font-semibold text-emerald-600">{c.saved}</span>}
      </div>
    </Panel>
  );
}

export default function TeachAttendancePage() {
  const c = teachClassT(useLocale().locale);
  const [day, setDay] = useState(today);
  return (
    <ClassPicker>
      {(classId) => (
        <div className="space-y-4">
          <input type="date" className={`${fieldClass} max-w-xs`} aria-label={c.date} value={day} max={today()} onChange={(e) => e.target.value && setDay(e.target.value)} />
          <Sheet key={`${classId}-${day}`} classId={classId} day={day} />
        </div>
      )}
    </ClassPicker>
  );
}
