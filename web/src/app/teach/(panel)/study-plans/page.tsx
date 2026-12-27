'use client';

// Sınıfa çalışma programı: sınav (takvimden ya da elle), başlangıç günü ve haftalık görevler.
import { useCallback, useState, type FormEvent } from 'react';
import { teachApi, type TeachStudyItem, type TeachStudyPlan } from '@/lib/teachApi';
import { examCalendarApi } from '@/lib/api';
import { getErrorMessage } from '@/lib/errors';
import { daysLeft, todayIso, weekdayName } from '@/lib/teachDates';
import { ClassPicker } from '@/components/teach/ClassPicker';
import { ErrorNote, Note, Panel, fieldClass, fmtDate, ghostBtn, primaryBtn, useLoad, useTeachT } from '@/components/teach/ui';
import type { ExamCalendarItem } from '@/types';

const DAYS = [1, 2, 3, 4, 5, 6, 0];

function Form({ classId, plan, exams, onChanged }: { classId: string; plan: TeachStudyPlan | null; exams: ExamCalendarItem[]; onChanged: () => void }) {
  const { t, locale } = useTeachT();
  const [examId, setExamId] = useState(plan ? plan.exam_calendar_id ?? '' : exams[0]?.id ?? '');
  const [name, setName] = useState(plan?.exam_name ?? '');
  const [date, setDate] = useState(plan?.exam_at.slice(0, 10) ?? '');
  const [start, setStart] = useState(plan?.start_date ?? todayIso());
  const [items, setItems] = useState<TeachStudyItem[]>(plan?.items ?? []);
  const [task, setTask] = useState({ day_of_week: 1, time_slot: '18:00', activity: '', duration_min: 30 });
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');

  const add = (e: FormEvent) => {
    e.preventDefault();
    if (!task.activity.trim()) return;
    setItems([...items, { ...task, activity: task.activity.trim() }]);
    setTask({ ...task, activity: '' });
    setMsg('');
  };
  const save = async () => {
    try {
      await teachApi.saveStudyPlan(classId, { exam_calendar_id: examId || null, exam_name: examId ? null : name, exam_date: examId ? null : date || null, start_date: start, items });
      setMsg(t.saved); setError(''); onChanged();
    } catch (e) { setError(getErrorMessage(e, t.error)); }
  };
  const remove = async () => {
    if (!window.confirm(t.confirm)) return;
    try { await teachApi.deleteStudyPlan(classId); setItems([]); onChanged(); }
    catch (e) { setError(getErrorMessage(e, t.error)); }
  };

  return (
    <div className="space-y-4">
      <ErrorNote>{error}</ErrorNote>
      <Panel title={t.studyPlan} action={plan && <span className="rounded-lg bg-[#FFEBC2] px-2 py-1 text-xs font-bold text-slate-700">{plan.exam_name} · {fmtDate(plan.exam_at, locale)} · {daysLeft(plan.exam_at)} {t.daysLeft}</span>}>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="text-xs font-semibold text-slate-500">{t.exam}
            <select className={fieldClass} value={examId} onChange={(e) => setExamId(e.target.value)}>
              {examId && !exams.some((x) => x.id === examId) && <option value={examId}>{plan?.exam_name}</option>}
              {exams.map((x) => <option key={x.id} value={x.id}>{x.name} · {fmtDate(x.exam_at, locale)}{x.verified ? '' : ` (${t.unverified})`}</option>)}
              <option value="">{t.customExam}</option>
            </select>
          </label>
          <label className="text-xs font-semibold text-slate-500">{t.startDate}
            <input type="date" className={fieldClass} value={start} onChange={(e) => setStart(e.target.value)} />
          </label>
          {!examId && (
            <>
              <label className="text-xs font-semibold text-slate-500">{t.examName}
                <input className={fieldClass} value={name} maxLength={100} onChange={(e) => setName(e.target.value)} />
              </label>
              <label className="text-xs font-semibold text-slate-500">{t.examDate}
                <input type="date" className={fieldClass} value={date} onChange={(e) => setDate(e.target.value)} />
              </label>
            </>
          )}
        </div>
        <ul className="mt-4 space-y-1">
          {DAYS.flatMap((d) => items.map((it, i) => ({ it, i })).filter((x) => x.it.day_of_week === d).sort((a, b) => a.it.time_slot.localeCompare(b.it.time_slot))).map(({ it, i }) => (
            <li key={i} className="flex items-center justify-between gap-2 rounded-lg bg-slate-50 px-3 py-2 text-sm text-slate-700 dark:bg-slate-800/50 dark:text-slate-300">
              <span><b>{weekdayName(it.day_of_week, locale)}</b> · {it.time_slot} · {it.activity} · {it.duration_min} {t.minutes}</span>
              <button type="button" aria-label={t.delete} className="font-bold text-red-500" onClick={() => { setItems(items.filter((_, x) => x !== i)); setMsg(''); }}>✕</button>
            </li>
          ))}
        </ul>
        <form onSubmit={add} className="mt-3 grid gap-2 sm:grid-cols-6">
          <select className={fieldClass} aria-label={t.day} value={task.day_of_week} onChange={(e) => setTask({ ...task, day_of_week: Number(e.target.value) })}>
            {DAYS.map((d) => <option key={d} value={d}>{weekdayName(d, locale)}</option>)}
          </select>
          <input type="time" required className={fieldClass} aria-label={t.startTime} value={task.time_slot} onChange={(e) => setTask({ ...task, time_slot: e.target.value })} />
          <input className={`${fieldClass} sm:col-span-2`} value={task.activity} maxLength={120} placeholder={t.activity} onChange={(e) => setTask({ ...task, activity: e.target.value })} />
          <input type="number" min={5} max={600} required className={fieldClass} aria-label={t.minutes} value={task.duration_min} onChange={(e) => setTask({ ...task, duration_min: Number(e.target.value) })} />
          <button type="submit" className={ghostBtn}>+ {t.addTask}</button>
        </form>
        <div className="mt-4 flex items-center gap-2">
          <button type="button" className={primaryBtn} disabled={items.length === 0} onClick={save}>{t.save}</button>
          {plan && <button type="button" className={ghostBtn} onClick={remove}>{t.delete}</button>}
          {msg && <span className="text-xs font-semibold text-emerald-600">{msg}</span>}
        </div>
      </Panel>
    </div>
  );
}

function Editor({ classId }: { classId: string }) {
  const { t } = useTeachT();
  const load = useCallback(async () => {
    const [plan, exams] = await Promise.all([teachApi.studyPlan(classId), examCalendarApi.list()]);
    return { plan, exams };
  }, [classId]);
  const { data, error, reload } = useLoad(load, t.error);
  if (error) return <ErrorNote>{error}</ErrorNote>;
  if (!data) return <Note>{t.loading}</Note>;
  return <Form classId={classId} plan={data.plan} exams={data.exams} onChanged={reload} />;
}

export default function StudyPlansPage() {
  return <ClassPicker>{(id) => <Editor key={id} classId={id} />}</ClassPicker>;
}
