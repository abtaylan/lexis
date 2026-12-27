'use client';

// Ödevler > Tüm ödevler
import Link from 'next/link';
import { teachApi } from '@/lib/teachApi';
import { ErrorNote, Note, Panel, Progress, fmtDate, primaryBtn, useLoad, useTeachT } from '@/components/teach/ui';
import { TYPE_KEY } from '@/lib/teachTypes';

const load = () => teachApi.assignments();

export default function TeachAssignmentsPage() {
  const { t, locale } = useTeachT();
  const { data, error } = useLoad(load, t.error);
  if (error) return <ErrorNote>{error}</ErrorNote>;
  if (!data) return <Note>{t.loading}</Note>;
  return (
    <Panel title={t.allAssignments} action={<Link href="/teach/assignments/new" className={primaryBtn}>{t.newAssignment}</Link>}>
      {data.length === 0 ? <Note>{t.noAssignments}</Note> : (
        <ul className="divide-y divide-slate-100 dark:divide-slate-800">
          {data.map((a) => (
            <li key={a.id} className="py-3">
              <Link href={`/teach/assignments/${a.id}`} className="grid items-center gap-2 md:grid-cols-[1fr_200px]">
                <div>
                  <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">{a.title}</p>
                  <p className="text-xs text-slate-400">{a.class_name} · {t[TYPE_KEY[a.type]]} · {t.due}: {fmtDate(a.due_at, locale)}</p>
                </div>
                <div>
                  <p className="mb-1 text-xs font-semibold text-slate-500">{a.completed_count}/{a.target_count}</p>
                  <Progress value={a.target_count ? (a.completed_count / a.target_count) * 100 : 0} color="#B45309" />
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}
