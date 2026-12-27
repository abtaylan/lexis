'use client';

// Sınıf hedefi: tüm sınıfın birlikte tamamlayacağı ödev sayısı. Öğrenciler de görür.
import { useCallback, useState, type FormEvent } from 'react';
import { teachApi, type TeachGoal } from '@/lib/teachApi';
import { useLocale } from '@/lib/i18n';
import { teachMotivationT } from '@/lib/teachMotivationStrings';
import { teachClassT } from '@/lib/teachClassStrings';
import { getErrorMessage } from '@/lib/errors';
import { ClassPicker } from '@/components/teach/ClassPicker';
import { GoalBar } from '@/components/teach/GoalBar';
import { ErrorNote, Note, Panel, fieldClass, ghostBtn, primaryBtn, useLoad, useTeachT } from '@/components/teach/ui';

export default function TeachClassGoalPage() {
  return <ClassPicker>{(id) => <Goal key={id} classId={id} />}</ClassPicker>;
}

function Goal({ classId }: { classId: string }) {
  const { t } = useTeachT();
  const m = teachMotivationT(useLocale().locale);
  const load = useCallback(() => teachApi.motivation(classId), [classId]);
  const { data, error, reload } = useLoad(load, t.error);

  if (error) return <ErrorNote>{error}</ErrorNote>;
  if (!data) return <Note>{t.loading}</Note>;
  return (
    <div className="space-y-4">
      <Panel title={m.classGoal}>
        {data.goal ? <GoalBar goal={data.goal} /> : <Note>{m.noGoal}</Note>}
      </Panel>
      <GoalForm key={data.goal ? `${data.goal.title}-${data.goal.target}-${data.goal.due}` : 'new'} classId={classId} goal={data.goal} onDone={reload} />
    </div>
  );
}

function GoalForm({ classId, goal, onDone }: { classId: string; goal: TeachGoal | null; onDone: () => void }) {
  const { t } = useTeachT();
  const locale = useLocale().locale;
  const m = teachMotivationT(locale);
  const c = teachClassT(locale);
  const [title, setTitle] = useState(goal?.title ?? '');
  const [target, setTarget] = useState(String(goal?.target ?? 20));
  const [due, setDue] = useState(goal?.due ?? '');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const run = (body: Parameters<typeof teachApi.saveMotivation>[1]) => {
    setBusy(true);
    teachApi.saveMotivation(classId, body)
      .then(() => { setError(''); onDone(); })
      .catch((e: unknown) => setError(getErrorMessage(e, t.error)))
      .finally(() => setBusy(false));
  };
  const save = (e: FormEvent) => {
    e.preventDefault();
    run({ goal: { title: title.trim(), target: Number(target), due: due || null } });
  };

  return (
    <Panel>
      <form onSubmit={save} className="grid gap-3 sm:grid-cols-3">
        <label className="text-xs font-semibold text-slate-500">{m.goalTitle}
          <input className={`${fieldClass} mt-1`} value={title} onChange={(e) => setTitle(e.target.value)} required minLength={2} maxLength={120} />
        </label>
        <label className="text-xs font-semibold text-slate-500">{m.goalTarget}
          <input className={`${fieldClass} mt-1`} type="number" min={1} max={100000} value={target} onChange={(e) => setTarget(e.target.value)} required />
        </label>
        <label className="text-xs font-semibold text-slate-500">{m.goalDue}
          <input className={`${fieldClass} mt-1`} type="date" value={due} onChange={(e) => setDue(e.target.value)} />
        </label>
        <div className="flex flex-wrap gap-2 sm:col-span-3">
          <button type="submit" className={primaryBtn} disabled={busy}>{c.save}</button>
          {goal && <button type="button" className={ghostBtn} disabled={busy} onClick={() => { if (window.confirm(t.confirm)) run({ goal: null }); }}>{m.goalRemove}</button>}
        </div>
      </form>
      <ErrorNote>{error}</ErrorNote>
    </Panel>
  );
}
