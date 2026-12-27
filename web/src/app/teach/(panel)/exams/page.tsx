'use client';

// Sınav tarihleri: exam_calendar (ÖSYM ve diğer resmi takvimler), kaynak bağlantısıyla.
import { examCalendarApi } from '@/lib/api';
import { daysLeft } from '@/lib/teachDates';
import { ErrorNote, Note, Panel, fmtDate, useLoad, useTeachT } from '@/components/teach/ui';

export default function TeachExamsPage() {
  const { t, locale } = useTeachT();
  const { data, error } = useLoad(examCalendarApi.list, t.error);
  return (
    <Panel title={t.examDates}>
      <ErrorNote>{error}</ErrorNote>
      {!data && !error && <Note>{t.loading}</Note>}
      <ul className="space-y-2">
        {data?.map((x) => (
          <li key={x.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-slate-50 p-3 dark:bg-slate-800/50">
            <div>
              <p className="text-sm font-bold text-slate-800 dark:text-slate-100">{x.name}</p>
              <p className="text-xs text-slate-500">
                {fmtDate(x.exam_at, locale)} · <a className="underline" href={x.source_url} target="_blank" rel="noreferrer">{x.source_name}</a>
                {x.verified ? '' : ` · ${t.unverified}`}
              </p>
            </div>
            <span className="rounded-lg bg-[#D9F0FF] px-2 py-1 text-xs font-bold text-slate-700">{daysLeft(x.exam_at)} {t.daysLeft}</span>
          </li>
        ))}
      </ul>
    </Panel>
  );
}
