'use client';

// Değerlendirme: teslim edilen ödevlere puan ve not.
import { useState } from 'react';
import { teachApi, type TeachGradingRow, type TeachRubric } from '@/lib/teachApi';
import { useLocale } from '@/lib/i18n';
import { teachClassT } from '@/lib/teachClassStrings';
import { getErrorMessage } from '@/lib/errors';
import { RubricScorer } from '@/components/teach/RubricScorer';
import { ErrorNote, Note, Panel, fieldClass, fmtDate, ghostBtn, primaryBtn, useLoad, useTeachT } from '@/components/teach/ui';

function Row({ row, rubrics }: { row: TeachGradingRow; rubrics: TeachRubric[] }) {
  const { t, locale } = useTeachT();
  const c = teachClassT(useLocale().locale);
  const [score, setScore] = useState(row.teacher_score === null ? '' : String(row.teacher_score));
  const [feedback, setFeedback] = useState(row.feedback ?? '');
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState('');

  const value = score === '' ? null : Number(score);
  const valid = value === null || (Number.isInteger(value) && value >= 0 && value <= 100);
  const save = async () => {
    setBusy(true);
    setActionError('');
    try { await teachApi.grade(row.assignment_id, row.user_id, value, feedback.trim() || null); setSaved(true); }
    catch (e: unknown) { setActionError(getErrorMessage(e, t.error)); }
    finally { setBusy(false); }
  };

  return (
    <Panel title={`${row.username ?? '—'} · ${row.title}`}>
      <p className="mb-2 text-xs text-slate-400">
        {row.class_name} · {fmtDate(row.finished_at, locale)}{row.late ? ` · ${t.late}` : ''} · {c.autoResult}: {row.score === null ? '—' : `%${row.score}`}
      </p>
      <RubricScorer rubrics={rubrics} onApply={(s, summary) => {
        setScore(String(s));
        setFeedback((f) => [f.trim(), summary].filter(Boolean).join('\n').slice(0, 1000));
        setSaved(false);
      }} />
      <div className="grid gap-2 md:grid-cols-[110px_1fr]">
        <input type="number" min={0} max={100} className={fieldClass} aria-label={t.score} placeholder={t.score} value={score} onChange={(e) => { setScore(e.target.value); setSaved(false); }} />
        <textarea className={fieldClass} rows={2} maxLength={1000} aria-label={c.note} placeholder={c.note} value={feedback} onChange={(e) => { setFeedback(e.target.value); setSaved(false); }} />
      </div>
      <ErrorNote>{actionError}</ErrorNote>
      <div className="mt-2 flex items-center gap-3">
        <button type="button" className={primaryBtn} disabled={busy || !valid} onClick={save}>{t.save}</button>
        {saved && <span className="text-sm font-semibold text-emerald-600">{t.saved}</span>}
      </div>
    </Panel>
  );
}

export default function TeachGradingPage() {
  const { t } = useTeachT();
  const c = teachClassT(useLocale().locale);
  const { data, error } = useLoad(teachApi.grading, t.error);
  const [graded, setGraded] = useState(false);
  const rubrics = useLoad(teachApi.rubrics, t.error).data ?? [];
  if (error) return <ErrorNote>{error}</ErrorNote>;
  if (!data) return <Note>{t.loading}</Note>;
  const rows = data.filter((r) => r.graded === graded);
  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        {[false, true].map((g) => (
          <button key={String(g)} type="button" className={graded === g ? primaryBtn : ghostBtn} aria-pressed={graded === g} onClick={() => setGraded(g)}>
            {g ? c.graded : c.waiting} ({data.filter((r) => r.graded === g).length})
          </button>
        ))}
      </div>
      {rows.length === 0 ? <Panel><Note>{c.noGrading}</Note></Panel> : rows.map((r) => <Row key={`${r.assignment_id}-${r.user_id}`} row={r} rubrics={rubrics} />)}
    </div>
  );
}
