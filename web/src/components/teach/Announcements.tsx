'use client';

// Öğrenci: sınıf duyuruları. Duyuru yoksa hiçbir şey göstermez.
import { teachApi } from '@/lib/teachApi';
import { Panel, fmtDate, useLoad, useTeachT } from '@/components/teach/ui';

export function Announcements() {
  const { t, locale } = useTeachT();
  const { data } = useLoad(teachApi.myAnnouncements, t.error);
  if (!data || data.length === 0) return null;
  return (
    <Panel title={t.announcements}>
      <ul className="space-y-3">
        {data.map((a) => (
          <li key={a.id}>
            <p className="text-sm font-bold text-slate-800 dark:text-slate-100">{a.title}</p>
            <p className="whitespace-pre-wrap text-sm text-slate-600 dark:text-slate-300">{a.body}</p>
            <p className="text-xs text-slate-400">{a.class_name} · {fmtDate(a.created_at, locale)}</p>
          </li>
        ))}
      </ul>
    </Panel>
  );
}
