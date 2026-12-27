'use client';

// Isı haritası: öğrenci × ödev. Renk yanında hücrede puan ya da işaret de yazar.
import Link from 'next/link';
import { useLocale } from '@/lib/i18n';
import { teachClassT } from '@/lib/teachClassStrings';
import type { TeachCell } from '@/lib/teachApi';
import { AnalyticsView } from '@/components/teach/AnalyticsView';
import { Note, Panel, useTeachT } from '@/components/teach/ui';

const look = (cell: TeachCell | undefined): { bg: string; text: string } => {
  if (!cell) return { bg: '', text: '' };
  if (cell.state === 'missing') return { bg: 'bg-red-600 text-white', text: '✕' };
  if (cell.state === 'pending') return { bg: 'bg-slate-200 text-slate-500 dark:bg-slate-700', text: '…' };
  if (cell.score === null) return { bg: 'bg-sky-200 text-slate-800', text: '✓' };
  const bg = cell.score >= 80 ? 'bg-emerald-300' : cell.score >= 50 ? 'bg-amber-200' : 'bg-rose-300';
  return { bg: `${bg} text-slate-800`, text: String(cell.score) };
};

export default function TeachHeatmapPage() {
  const { t } = useTeachT();
  const c = teachClassT(useLocale().locale);
  return (
    <AnalyticsView>
      {(d) => d.students.length === 0 ? <Panel><Note>{t.noStudents}</Note></Panel>
        : d.assignments.length === 0 ? <Panel><Note>{t.noAssignments}</Note></Panel> : (
          <Panel>
            <div className="overflow-x-auto">
              <table className="border-separate border-spacing-1 text-xs">
                <thead>
                  <tr>
                    <th className="sticky left-0 bg-white text-left text-slate-400 dark:bg-slate-900">{t.username}</th>
                    {d.assignments.map((a) => (
                      <th key={a.id} className="w-16 max-w-16 truncate font-semibold text-slate-500" title={a.title}>
                        <Link href={`/teach/assignments/${a.id}`} className="hover:underline">{a.title}</Link>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {d.students.map((s) => (
                    <tr key={s.user_id}>
                      <th className="sticky left-0 whitespace-nowrap bg-white pr-2 text-left font-semibold text-slate-700 dark:bg-slate-900 dark:text-slate-200">{s.username ?? '—'}</th>
                      {d.assignments.map((a) => {
                        const v = look(d.cells[s.user_id]?.[a.id]);
                        return <td key={a.id} className={`h-8 w-16 rounded-md text-center font-bold ${v.bg}`}>{v.text}</td>;
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-3 text-xs text-slate-400">✓ {t.done} · … {t.pending} · ✕ {c.missing}</p>
          </Panel>
        )}
    </AnalyticsView>
  );
}
