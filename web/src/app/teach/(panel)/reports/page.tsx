'use client';

// Sınıf raporu: dönem seçimi, özet, öğrenci tablosu, CSV indirme ve yazdırma.
import { useCallback, useState } from 'react';
import { teachApi, type TeachReport } from '@/lib/teachApi';
import { ClassPicker } from '@/components/teach/ClassPicker';
import { ErrorNote, Kpi, Note, Panel, fieldClass, fmtDate, ghostBtn, useLoad, useTeachT } from '@/components/teach/ui';

// Excel formül enjeksiyonuna karşı =,+,-,@ ile başlayan hücrelerin önüne ' konur.
const cell = (v: string | number) => {
  const s = String(v);
  return `"${(/^[=+\-@\t\r]/.test(s) ? `'${s}` : s).replace(/"/g, '""')}"`;
};

function Report({ classId }: { classId: string }) {
  const { t, locale } = useTeachT();
  const [days, setDays] = useState(30);
  const load = useCallback(() => teachApi.classReport(classId, days), [classId, days]);
  const { data, error } = useLoad(load, t.error);
  const head = [t.username, t.assignedCount, t.done, t.late, t.avgScore, t.lastSeen];
  const row = (s: TeachReport['students'][number]) => [s.username ?? '—', s.assigned, s.completed, s.late, s.avg_score ?? '—', fmtDate(s.last_seen_at, locale)];

  const download = (r: TeachReport) => {
    const csv = [head, ...r.students.map(row)].map((line) => line.map(cell).join(';')).join('\r\n');
    const url = URL.createObjectURL(new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `lexis-teach-${r.class_name.replace(/[^\p{L}\p{N}]+/gu, '-')}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4">
      <select className={`${fieldClass} max-w-xs print:hidden`} aria-label={t.period} value={days} onChange={(e) => setDays(Number(e.target.value))}>
        <option value={7}>{t.last7}</option>
        <option value={30}>{t.last30}</option>
        <option value={90}>{t.last90}</option>
        <option value={0}>{t.allTime}</option>
      </select>
      <ErrorNote>{error}</ErrorNote>
      {!data && !error && <Note>{t.loading}</Note>}
      {data && (
        <>
          <div className="grid gap-3 sm:grid-cols-3">
            <Kpi label={t.assignments} value={data.totals.assignments} bg="#DCE6FF" color="#3B5BDB" />
            <Kpi label={t.completion} value={`%${data.totals.completion_rate}`} bg="#D5F5E6" color="#0F766E" />
            <Kpi label={t.avgScore} value={data.totals.avg_score ?? '—'} bg="#FFEBC2" color="#B45309" />
          </div>
          <Panel title={`${t.reports} · ${data.class_name}`} action={(
            <div className="flex gap-2 print:hidden">
              <button type="button" className={ghostBtn} disabled={data.students.length === 0} onClick={() => download(data)}>{t.downloadCsv}</button>
              <button type="button" className={ghostBtn} onClick={() => window.print()}>{t.print}</button>
            </div>
          )}>
            {data.students.length === 0 ? <Note>{t.noStudents}</Note> : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm text-slate-700 dark:text-slate-300">
                  <thead><tr className="text-xs text-slate-400">{head.map((h) => <th key={h} className="p-2 font-semibold">{h}</th>)}</tr></thead>
                  <tbody>
                    {data.students.map((s) => (
                      <tr key={s.user_id} className="border-t border-slate-100 dark:border-slate-800">
                        {row(s).map((v, i) => <td key={i} className="p-2">{v}</td>)}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Panel>
        </>
      )}
    </div>
  );
}

export default function ReportsPage() {
  return <ClassPicker>{(id) => <Report key={id} classId={id} />}</ClassPicker>;
}
