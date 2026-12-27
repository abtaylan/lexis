'use client';

// Tüm sınıflardaki öğrenciler tek listede.
import { useState } from 'react';
import Link from 'next/link';
import { teachApi } from '@/lib/teachApi';
import { useLocale } from '@/lib/i18n';
import { teachClassT } from '@/lib/teachClassStrings';
import { ErrorNote, Note, Panel, fieldClass, fmtDate, useLoad, useTeachT } from '@/components/teach/ui';

const load = async () => {
  const classes = (await teachApi.classes()).filter((c) => !c.archived);
  const details = await Promise.all(classes.map((c) => teachApi.getClass(c.id)));
  const week = Date.now() - 7 * 86_400_000;
  return details.flatMap((c) => c.students.map((s) => ({
    ...s, class_id: c.id, class_name: c.name, inactive: !s.last_seen_at || new Date(s.last_seen_at).getTime() < week,
  })));
};

export default function TeachStudentsPage() {
  const { t, locale } = useTeachT();
  const c = teachClassT(useLocale().locale);
  const { data, error } = useLoad(load, t.error);
  const [q, setQ] = useState('');
  if (error) return <ErrorNote>{error}</ErrorNote>;
  if (!data) return <Note>{t.loading}</Note>;
  const rows = data.filter((s) => `${s.username ?? ''} ${s.class_name}`.toLowerCase().includes(q.trim().toLowerCase()));

  return (
    <Panel title={`${t.students} (${rows.length})`} action={<input className={`${fieldClass} max-w-xs`} aria-label={t.username} placeholder={t.username} value={q} onChange={(e) => setQ(e.target.value)} />}>
      {rows.length === 0 ? <Note>{t.noStudents}</Note> : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="text-left text-xs text-slate-400"><th className="py-2">{t.username}</th><th>{t.klass}</th><th>XP</th><th>{t.lastSeen}</th></tr></thead>
            <tbody>
              {rows.map((s) => (
                <tr key={`${s.class_id}-${s.user_id}`} className="border-t border-slate-100 text-slate-700 dark:border-slate-800 dark:text-slate-300">
                  <td className="py-2 font-semibold">{s.username ?? '—'}</td>
                  <td><Link href={`/teach/classes/${s.class_id}`} className="text-[#3B5BDB] hover:underline">{s.class_name}</Link></td>
                  <td>{s.total_xp}</td>
                  <td>
                    {fmtDate(s.last_seen_at, locale)}
                    {s.inactive && <span className="ml-2 rounded-full bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-700">{c.inactive}</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Panel>
  );
}
