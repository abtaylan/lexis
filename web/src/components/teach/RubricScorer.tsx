'use client';

// Değerlendirme satırında ölçekle puanlama: ölçüt puanlarını 100'lük nota çevirir.
import { useState } from 'react';
import type { TeachRubric } from '@/lib/teachApi';
import { useLocale } from '@/lib/i18n';
import { teachExtraT } from '@/lib/teachExtraStrings';
import { fieldClass, ghostBtn } from '@/components/teach/ui';

export function RubricScorer({ rubrics, onApply }: { rubrics: TeachRubric[]; onApply: (score: number, summary: string) => void }) {
  const x = teachExtraT(useLocale().locale);
  const [id, setId] = useState('');
  const [points, setPoints] = useState<string[]>([]);
  if (rubrics.length === 0) return null;
  const rubric = rubrics.find((r) => r.id === id);
  const valid = !!rubric && rubric.criteria.every((c, i) => {
    const v = Number(points[i]);
    return !!points[i] && Number.isInteger(v) && v >= 0 && v <= c.points;
  });
  const apply = () => {
    if (!rubric) return;
    const total = rubric.criteria.reduce((s, c) => s + c.points, 0);
    const got = rubric.criteria.reduce((s, _, i) => s + Number(points[i]), 0);
    onApply(Math.round((got * 100) / total), rubric.criteria.map((c, i) => `${c.name}: ${points[i]}/${c.points}`).join(', '));
  };
  return (
    <div className="mb-2 space-y-2">
      <select className={`${fieldClass} max-w-xs`} aria-label={x.rbPick} value={id} onChange={(e) => { setId(e.target.value); setPoints([]); }}>
        <option value="">{x.rbPick}</option>
        {rubrics.map((r) => <option key={r.id} value={r.id}>{r.title}</option>)}
      </select>
      {rubric && (
        <>
          {rubric.criteria.map((c, i) => (
            <label key={i} className="flex items-center justify-between gap-2 text-sm text-slate-700 dark:text-slate-300">
              <span>{c.name} (0–{c.points})</span>
              <input type="number" min={0} max={c.points} className={`${fieldClass} !w-24`} value={points[i] ?? ''}
                onChange={(e) => setPoints((p) => { const n = [...p]; n[i] = e.target.value; return n; })} />
            </label>
          ))}
          <button type="button" className={ghostBtn} disabled={!valid} onClick={apply}>{x.rbApply}</button>
        </>
      )}
    </div>
  );
}
