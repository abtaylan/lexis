'use client';

// Bugün > Özet
import Link from 'next/link';
import { teachApi } from '@/lib/teachApi';
import { ErrorNote, Kpi, Note, Panel, Progress, fmtDate, primaryBtn, useLoad, useTeachT } from '@/components/teach/ui';

const loadAll = async () => {
  const [classes, assignments] = await Promise.all([teachApi.classes(), teachApi.assignments()]);
  return { classes, assignments };
};

export default function TeachHomePage() {
  const { t, locale } = useTeachT();
  const { data, error } = useLoad(loadAll, t.error);
  if (error) return <ErrorNote>{error}</ErrorNote>;
  if (!data) return <Note>{t.loading}</Note>;

  const classes = data.classes.filter((c) => !c.archived);
  const students = classes.reduce((n, c) => n + (c.student_count ?? 0), 0);
  const target = data.assignments.reduce((n, a) => n + a.target_count, 0);
  const done = data.assignments.reduce((n, a) => n + a.completed_count, 0);
  const open = data.assignments.filter((a) => !a.due_at || new Date(a.due_at) >= new Date()).length;
  const rate = target ? Math.round((done / target) * 100) : 0;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Kpi label={t.classList} value={classes.length} bg="#DCE6FF" color="#3B5BDB" />
        <Kpi label={t.studentCount} value={students} bg="#D5F5E6" color="#0F766E" />
        <Kpi label={t.activeTasks} value={open} bg="#FFEBC2" color="#B45309" />
        <Kpi label={t.completion} value={`%${rate}`} bg="#EDE4FF" color="#7C3AED" />
      </div>
      <Panel title={t.allAssignments} action={<Link href="/teach/assignments/new" className={primaryBtn}>{t.newAssignment}</Link>}>
        {data.assignments.length === 0 ? <Note>{t.noAssignments}</Note> : (
          <ul className="space-y-3">
            {data.assignments.slice(0, 6).map((a) => (
              <li key={a.id}>
                <Link href={`/teach/assignments/${a.id}`} className="block space-y-1">
                  <div className="flex flex-wrap justify-between gap-2 text-sm">
                    <span className="font-semibold text-slate-800 dark:text-slate-100">{a.title} <span className="font-normal text-slate-400">· {a.class_name}</span></span>
                    <span className="text-slate-400">{fmtDate(a.due_at, locale)} · {a.completed_count}/{a.target_count}</span>
                  </div>
                  <Progress value={a.target_count ? (a.completed_count / a.target_count) * 100 : 0} />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </div>
  );
}
