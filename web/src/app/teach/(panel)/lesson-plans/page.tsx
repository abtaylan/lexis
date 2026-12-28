'use client';

// Ders planları: sınıfa göre plan yaz, listele, yazdır.
import { useCallback, useState, type FormEvent } from 'react';
import { teachApi, type TeachLessonPlanIn } from '@/lib/teachApi';
import { useLocale } from '@/lib/i18n';
import { teachExtraT } from '@/lib/teachExtraStrings';
import { getErrorMessage } from '@/lib/errors';
import { ClassPicker } from '@/components/teach/ClassPicker';
import { ErrorNote, Note, Panel, fieldClass, fmtDate, ghostBtn, primaryBtn, useLoad, useTeachT } from '@/components/teach/ui';

const EMPTY = { title: '', lesson_date: '', duration_min: '', goals: '', flow: '', homework: '' };

function Plans({ classId }: { classId: string }) {
  const { t, locale } = useTeachT();
  const x = teachExtraT(useLocale().locale);
  const load = useCallback(() => teachApi.lessonPlans(classId), [classId]);
  const { data, error, reload } = useLoad(load, t.error);
  const [form, setForm] = useState(EMPTY);
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState('');
  const set = (k: keyof typeof EMPTY) => (e: { target: { value: string } }) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const run = async (fn: () => Promise<unknown>) => {
    setBusy(true);
    setActionError('');
    try { await fn(); reload(); }
    catch (e: unknown) { setActionError(getErrorMessage(e, t.error)); }
    finally { setBusy(false); }
  };
  const add = (e: FormEvent) => {
    e.preventDefault();
    const body: TeachLessonPlanIn = {
      class_id: classId,
      title: form.title.trim(),
      lesson_date: form.lesson_date || null,
      duration_min: form.duration_min ? Number(form.duration_min) : null,
      goals: form.goals.trim() || null,
      flow: form.flow.trim() || null,
      homework: form.homework.trim() || null,
    };
    void run(async () => { await teachApi.createLessonPlan(body); setForm(EMPTY); });
  };

  return (
    <div className="space-y-4">
      <div className="print:hidden">
        <Panel>
          <form onSubmit={add} className="space-y-3">
            <input className={fieldClass} aria-label={x.lpTitle} placeholder={x.lpTitle} required minLength={2} maxLength={120} value={form.title} onChange={set('title')} />
            <div className="grid gap-2 md:grid-cols-2">
              <input type="date" className={fieldClass} aria-label={x.lpDate} value={form.lesson_date} onChange={set('lesson_date')} />
              <input type="number" min={5} max={600} className={fieldClass} aria-label={x.lpDuration} placeholder={x.lpDuration} value={form.duration_min} onChange={set('duration_min')} />
            </div>
            <textarea className={fieldClass} rows={2} maxLength={2000} aria-label={x.lpGoals} placeholder={x.lpGoals} value={form.goals} onChange={set('goals')} />
            <textarea className={fieldClass} rows={5} maxLength={4000} aria-label={x.lpFlow} placeholder={x.lpFlow} value={form.flow} onChange={set('flow')} />
            <textarea className={fieldClass} rows={2} maxLength={1000} aria-label={x.lpHomework} placeholder={x.lpHomework} value={form.homework} onChange={set('homework')} />
            <div className="flex gap-2">
              <button type="submit" className={primaryBtn} disabled={busy || form.title.trim().length < 2}>{t.save}</button>
              <button type="button" className={ghostBtn} onClick={() => window.print()}>{t.print}</button>
            </div>
          </form>
        </Panel>
      </div>
      <ErrorNote>{error || actionError}</ErrorNote>
      {!data ? (!error && <Note>{t.loading}</Note>) : data.length === 0 ? <Panel><Note>{x.lpNone}</Note></Panel> : data.map((p) => (
        <Panel key={p.id} title={p.title} action={
          <button type="button" className="text-xs font-semibold text-red-500 print:hidden" disabled={busy}
            onClick={() => { if (window.confirm(t.confirm)) void run(() => teachApi.removeLessonPlan(p.id)); }}>{t.delete}</button>
        }>
          <p className="mb-2 text-xs text-slate-400">{fmtDate(p.lesson_date, locale)}{p.duration_min ? ` · ${x.lpDuration}: ${p.duration_min}` : ''}</p>
          {([[x.lpGoals, p.goals], [x.lpFlow, p.flow], [x.lpHomework, p.homework]] as const).map(([label, value]) => value ? (
            <div key={label} className="mb-2">
              <p className="text-xs font-bold text-slate-400">{label}</p>
              <p className="whitespace-pre-wrap text-sm text-slate-700 dark:text-slate-300">{value}</p>
            </div>
          ) : null)}
        </Panel>
      ))}
    </div>
  );
}

export default function TeachLessonPlansPage() {
  return <ClassPicker>{(classId) => <Plans key={classId} classId={classId} />}</ClassPicker>;
}
