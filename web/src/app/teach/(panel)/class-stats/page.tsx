'use client';

// Sınıf analizi: özet, haftalık teslim, puan dağılımı, gruplar, destek isteyen öğrenciler.
import { useLocale } from '@/lib/i18n';
import { teachClassT } from '@/lib/teachClassStrings';
import { AnalyticsView } from '@/components/teach/AnalyticsView';
import { Note, Panel, fmtDate, useTeachT } from '@/components/teach/ui';

function Bars({ rows }: { rows: { label: string; value: number }[] }) {
  const max = Math.max(1, ...rows.map((r) => r.value));
  return (
    <ul className="space-y-1.5">
      {rows.map((r) => (
        <li key={r.label} className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
          <span className="w-20 shrink-0">{r.label}</span>
          <span className="h-3 flex-1 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
            <span className="block h-full rounded-full bg-[#4D7C0F]" style={{ width: `${(r.value / max) * 100}%` }} />
          </span>
          <span className="w-8 text-right font-bold">{r.value}</span>
        </li>
      ))}
    </ul>
  );
}

export default function TeachClassStatsPage() {
  const { t, locale } = useTeachT();
  const c = teachClassT(useLocale().locale);
  const pct = (v: number | null) => (v === null ? '—' : `%${v}`);

  return (
    <AnalyticsView>
      {(d) => {
        const kpis = [
          { label: t.studentCount, value: d.students.length },
          { label: t.completion, value: pct(d.totals.completion_rate) },
          { label: t.avgScore, value: d.totals.avg_score ?? '—' },
          { label: c.attendanceRate, value: pct(d.totals.attendance_rate) },
        ];
        const risk = d.students.filter((s) => s.missing >= 2 || s.absent >= 3 || (s.avg_score !== null && s.avg_score < 50));
        return (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
              {kpis.map((k) => (
                <div key={k.label} className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                  <p className="text-2xl font-bold text-slate-800 dark:text-slate-100">{k.value}</p>
                  <p className="text-xs text-slate-500">{k.label}</p>
                </div>
              ))}
            </div>
            <div className="grid gap-4 lg:grid-cols-2">
              <Panel title={c.weeklyDone}>
                <Bars rows={d.weekly.map((w) => ({ label: fmtDate(w.week_start, locale), value: w.completed }))} />
              </Panel>
              <Panel title={c.scoreDist}>
                <Bars rows={['0–49', '50–69', '70–84', '85–100'].map((label, i) => ({ label, value: d.distribution[i] }))} />
              </Panel>
            </div>
            {d.groups.length > 0 && (
              <Panel title={t.groups}>
                <table className="w-full text-sm">
                  <thead><tr className="text-left text-xs text-slate-400"><th className="py-2">{t.groups}</th><th>{t.studentCount}</th><th>{t.completion}</th><th>{t.avgScore}</th></tr></thead>
                  <tbody>
                    {d.groups.map((g) => (
                      <tr key={g.name} className="border-t border-slate-100 text-slate-700 dark:border-slate-800 dark:text-slate-300">
                        <td className="py-2 font-semibold">{g.name}</td><td>{g.size}</td><td>{pct(g.completion_rate)}</td><td>{g.avg_score ?? '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </Panel>
            )}
            <Panel title={c.atRisk}>
              {risk.length === 0 ? <Note>{c.noRisk}</Note> : (
                <table className="w-full text-sm">
                  <thead><tr className="text-left text-xs text-slate-400"><th className="py-2">{t.username}</th><th>{c.missing}</th><th>{t.avgScore}</th><th>{c.absent}</th></tr></thead>
                  <tbody>
                    {risk.map((s) => (
                      <tr key={s.user_id} className="border-t border-slate-100 text-slate-700 dark:border-slate-800 dark:text-slate-300">
                        <td className="py-2 font-semibold">{s.username ?? '—'}</td><td>{s.missing}</td><td>{s.avg_score ?? '—'}</td><td>{s.absent}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </Panel>
          </div>
        );
      }}
    </AnalyticsView>
  );
}
