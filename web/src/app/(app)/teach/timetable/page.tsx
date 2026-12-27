'use client';

// Ders programı: 7 günlük ızgara. Ders kartı başka güne sürüklenebilir; "Kaydet" ile yazılır.
import { useCallback, useState, type FormEvent } from 'react';
import { teachApi, type TeachLesson } from '@/lib/teachApi';
import { getErrorMessage } from '@/lib/errors';
import { weekdayName } from '@/lib/teachDates';
import { ClassPicker } from '@/components/teach/ClassPicker';
import { ErrorNote, Note, Panel, fieldClass, ghostBtn, primaryBtn, useLoad, useTeachT } from '@/components/teach/ui';

const EMPTY = { weekday: 1, start_time: '09:00', end_time: '09:45', title: '', room: '' };

function Editor({ classId }: { classId: string }) {
  const { t, locale } = useTeachT();
  const load = useCallback(() => teachApi.timetable(classId), [classId]);
  const { data, error } = useLoad(load, t.error);
  const [draft, setDraft] = useState<TeachLesson[] | null>(null);
  const [form, setForm] = useState(EMPTY);
  const [msg, setMsg] = useState('');
  const [failed, setFailed] = useState('');
  const [busy, setBusy] = useState(false);
  const rows = draft ?? data ?? [];
  const change = (next: TeachLesson[]) => { setDraft(next); setMsg(''); };

  const add = (e: FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    if (form.end_time <= form.start_time) { setFailed(t.badTime); return; }
    setFailed('');
    change([...rows, { ...form, title: form.title.trim(), room: form.room.trim() || null }]);
    setForm({ ...form, title: '' });
  };

  const save = async () => {
    setBusy(true);
    try {
      const saved = await teachApi.saveTimetable(classId, rows.map(({ weekday, start_time, end_time, title, room, note }) => ({ weekday, start_time, end_time, title, room, note })));
      setDraft(saved); setMsg(t.saved); setFailed('');
    } catch (e) { setFailed(getErrorMessage(e, t.error)); }
    finally { setBusy(false); }
  };

  if (!data && !error) return <Note>{t.loading}</Note>;
  return (
    <div className="space-y-4">
      <ErrorNote>{error || failed}</ErrorNote>
      <Panel title={t.timetable} action={(
        <div className="flex items-center gap-2">
          {msg && <span className="text-xs font-semibold text-emerald-600">{msg}</span>}
          <button type="button" className={primaryBtn} disabled={busy || !draft} onClick={save}>{t.save}</button>
        </div>
      )}>
        <p className="mb-3 text-xs text-slate-400">{t.dragHint}</p>
        <div className="grid gap-2 sm:grid-cols-4 xl:grid-cols-7">
          {[1, 2, 3, 4, 5, 6, 7].map((day) => (
            <div key={day} className="min-h-28 rounded-xl bg-slate-50 p-2 dark:bg-slate-800/50"
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                const from = Number(e.dataTransfer.getData('text/plain'));
                if (rows[from]) change(rows.map((r, i) => (i === from ? { ...r, weekday: day } : r)));
              }}>
              <p className="mb-2 text-xs font-bold text-slate-500">{weekdayName(day % 7, locale)}</p>
              {rows.map((r, i) => (r.weekday !== day ? null : (
                <div key={i} draggable onDragStart={(e) => e.dataTransfer.setData('text/plain', String(i))}
                  className="mb-2 cursor-grab rounded-lg bg-[#DCE6FF] p-2 text-xs text-slate-800">
                  <div className="flex items-start justify-between gap-1">
                    <b>{r.title}</b>
                    <button type="button" aria-label={t.delete} className="font-bold text-red-500" onClick={() => change(rows.filter((_, x) => x !== i))}>✕</button>
                  </div>
                  <p className="text-slate-500">{r.start_time}–{r.end_time}{r.room ? ` · ${r.room}` : ''}</p>
                </div>
              )))}
            </div>
          ))}
        </div>
      </Panel>
      <Panel title={t.addLesson}>
        <form onSubmit={add} className="grid gap-2 sm:grid-cols-6">
          <input className={`${fieldClass} sm:col-span-2`} value={form.title} maxLength={80} placeholder={t.lessonTitle} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          <select className={fieldClass} aria-label={t.day} value={form.weekday} onChange={(e) => setForm({ ...form, weekday: Number(e.target.value) })}>
            {[1, 2, 3, 4, 5, 6, 7].map((d) => <option key={d} value={d}>{weekdayName(d % 7, locale)}</option>)}
          </select>
          <input type="time" required className={fieldClass} aria-label={t.startTime} value={form.start_time} onChange={(e) => setForm({ ...form, start_time: e.target.value })} />
          <input type="time" required className={fieldClass} aria-label={t.endTime} value={form.end_time} onChange={(e) => setForm({ ...form, end_time: e.target.value })} />
          <input className={fieldClass} value={form.room} maxLength={40} placeholder={t.room} onChange={(e) => setForm({ ...form, room: e.target.value })} />
          <button type="submit" className={`${ghostBtn} sm:col-span-6`}>+ {t.addLesson}</button>
        </form>
      </Panel>
    </div>
  );
}

export default function TimetablePage() {
  return <ClassPicker>{(id) => <Editor key={id} classId={id} />}</ClassPicker>;
}
