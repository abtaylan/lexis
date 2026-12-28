'use client';

// Kurum analizi: öğretmen bazında sınıf, öğrenci, ödev ve tamamlama.
import { teachApi } from '@/lib/teachApi';
import { ErrorNote, Kpi, Note, Panel, useLoad, useTeachT } from '@/components/teach/ui';

const pct = (v: number | null) => (v === null ? '—' : `%${v}`);

export default function TeachOrgStatsPage() {
  const { t } = useTeachT();
  const { data, error } = useLoad(teachApi.orgOverview, t.error);
  if (error) return <ErrorNote>{error}</ErrorNote>;
  if (!data) return <Note>{t.loading}</Note>;
  if (data.length === 0) return <Panel><Note>{t.noOrg}</Note></Panel>;
  return (
    <div className="space-y-6">
      {data.map((o) => (
        <div key={o.org_id} className="space-y-3">
          <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100">{o.name}</h2>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            <Kpi label={t.classList} value={o.classes} bg="#DCE6FF" color="#3B5BDB" />
            <Kpi label={t.students} value={o.students} bg="#D5F5E6" color="#0F766E" />
            <Kpi label={t.assignments} value={o.assignments} bg="#FFEBC2" color="#B45309" />
            <Kpi label={t.completion} value={pct(o.completion_rate)} bg="#EDE4FF" color="#7C3AED" />
          </div>
          <Panel title={t.teachers}>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead><tr className="text-left text-xs text-slate-400"><th className="py-2">{t.teacher}</th><th>{t.classList}</th><th>{t.students}</th><th>{t.assignments}</th><th>{t.completion}</th></tr></thead>
                <tbody>
                  {o.teachers.map((r, i) => (
                    <tr key={i} className="border-t border-slate-100 text-slate-700 dark:border-slate-800 dark:text-slate-300">
                      <td className="py-2 font-semibold">{r.username ?? '—'}</td><td>{r.classes}</td><td>{r.students}</td><td>{r.assignments}</td><td>{pct(r.completion_rate)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Panel>
        </div>
      ))}
    </div>
  );
}
