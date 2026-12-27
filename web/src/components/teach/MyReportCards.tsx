'use client';

// Öğrenci: "Karnem". Sınıfı yoksa hiçbir şey göstermez.
import { useState } from 'react';
import { teachApi } from '@/lib/teachApi';
import { useLocale } from '@/lib/i18n';
import { teachClassT } from '@/lib/teachClassStrings';
import { ReportCardView } from '@/components/teach/ReportCardView';
import { Panel, ghostBtn, useLoad, useTeachT } from '@/components/teach/ui';

export function MyReportCards() {
  const { t } = useTeachT();
  const c = teachClassT(useLocale().locale);
  const { data } = useLoad(teachApi.myReportCards, t.error);
  const [open, setOpen] = useState('');
  if (!data || data.length === 0) return null;
  return (
    <Panel title={c.myReport}>
      <div className="flex flex-wrap gap-2">
        {data.map((r) => (
          <button key={r.class_id} type="button" className={ghostBtn} aria-expanded={open === r.class_id} onClick={() => setOpen(open === r.class_id ? '' : r.class_id)}>
            {r.class_name}
          </button>
        ))}
      </div>
      {data.filter((r) => r.class_id === open).map((r) => (
        <div key={r.class_id} className="mt-3">
          <ReportCardView card={r} />
          {r.note && <p className="mt-3 whitespace-pre-wrap text-sm text-slate-700 dark:text-slate-300"><span className="font-bold">{c.note}: </span>{r.note}</p>}
        </div>
      ))}
    </Panel>
  );
}
