'use client';

// Puanlama ölçekleri: ölçüt + puan. Değerlendirme ekranında kullanılır.
import { useState, type FormEvent } from 'react';
import { teachApi } from '@/lib/teachApi';
import { useLocale } from '@/lib/i18n';
import { teachExtraT } from '@/lib/teachExtraStrings';
import { getErrorMessage } from '@/lib/errors';
import { ErrorNote, Note, Panel, fieldClass, ghostBtn, primaryBtn, useLoad, useTeachT } from '@/components/teach/ui';

const blank = () => [{ name: '', points: '10' }];

export default function TeachRubricsPage() {
  const { t } = useTeachT();
  const x = teachExtraT(useLocale().locale);
  const { data, error, reload } = useLoad(teachApi.rubrics, t.error);
  const [title, setTitle] = useState('');
  const [rows, setRows] = useState(blank);
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState('');

  const criteria = rows.filter((r) => r.name.trim()).map((r) => ({ name: r.name.trim(), points: Number(r.points) }));
  const valid = title.trim().length >= 2 && criteria.length > 0 && criteria.every((c) => Number.isInteger(c.points) && c.points >= 1 && c.points <= 100);
  const edit = (i: number, k: 'name' | 'points', v: string) => setRows((rs) => rs.map((r, n) => (n === i ? { ...r, [k]: v } : r)));

  const run = async (fn: () => Promise<unknown>) => {
    setBusy(true);
    setActionError('');
    try { await fn(); reload(); }
    catch (e: unknown) { setActionError(getErrorMessage(e, t.error)); }
    finally { setBusy(false); }
  };
  const add = (e: FormEvent) => {
    e.preventDefault();
    void run(async () => { await teachApi.createRubric({ title: title.trim(), criteria }); setTitle(''); setRows(blank()); });
  };

  return (
    <div className="space-y-4">
      <Panel>
        <form onSubmit={add} className="space-y-2">
          <input className={fieldClass} aria-label={x.rbName} placeholder={x.rbName} maxLength={80} value={title} onChange={(e) => setTitle(e.target.value)} />
          {rows.map((r, i) => (
            <div key={i} className="grid grid-cols-[1fr_90px] gap-2">
              <input className={fieldClass} aria-label={x.rbCriterion} placeholder={x.rbCriterion} maxLength={80} value={r.name} onChange={(e) => edit(i, 'name', e.target.value)} />
              <input type="number" min={1} max={100} className={fieldClass} aria-label={x.rbPoints} value={r.points} onChange={(e) => edit(i, 'points', e.target.value)} />
            </div>
          ))}
          <div className="flex flex-wrap gap-2">
            <button type="button" className={ghostBtn} disabled={rows.length >= 10} onClick={() => setRows((rs) => [...rs, ...blank()])}>+ {x.rbAdd}</button>
            <button type="submit" className={primaryBtn} disabled={busy || !valid}>{t.save}</button>
          </div>
        </form>
      </Panel>
      <ErrorNote>{error || actionError}</ErrorNote>
      {!data ? (!error && <Note>{t.loading}</Note>) : data.length === 0 ? <Panel><Note>{x.rbNone}</Note></Panel> : data.map((r) => (
        <Panel key={r.id} title={r.title} action={
          <button type="button" className="text-xs font-semibold text-red-500" disabled={busy}
            onClick={() => { if (window.confirm(t.confirm)) void run(() => teachApi.removeRubric(r.id)); }}>{t.delete}</button>
        }>
          <ul className="space-y-1">
            {r.criteria.map((c, i) => (
              <li key={i} className="flex justify-between gap-3 text-sm text-slate-700 dark:text-slate-300"><span>{c.name}</span><span className="font-bold">{c.points}</span></li>
            ))}
          </ul>
        </Panel>
      ))}
    </div>
  );
}
