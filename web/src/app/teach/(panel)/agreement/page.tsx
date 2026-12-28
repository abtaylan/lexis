'use client';

// Teach anlaşması: durum ve geçerlilik (salt okunur).
import { teachApi } from '@/lib/teachApi';
import { useLocale } from '@/lib/i18n';
import { teachToolT } from '@/lib/teachToolStrings';
import { ErrorNote, Note, Panel, fmtDate, useLoad, useTeachT } from '@/components/teach/ui';

export default function TeachAgreementPage() {
  const { t, locale } = useTeachT();
  const x = teachToolT(useLocale().locale);
  const { data, error } = useLoad(teachApi.orgOverview, t.error);
  if (error) return <ErrorNote>{error}</ErrorNote>;
  if (!data) return <Note>{t.loading}</Note>;
  if (data.length === 0) return <Panel><Note>{t.noOrg}</Note></Panel>;
  return (
    <div className="space-y-4">
      {data.map((o) => (
        <Panel key={o.org_id} title={o.name}>
          <dl className="grid grid-cols-2 gap-y-2 text-sm text-slate-700 dark:text-slate-300">
            <dt className="text-slate-400">{t.status}</dt>
            <dd className={`font-bold ${o.active ? 'text-emerald-600' : 'text-red-500'}`}>{o.active ? x.ogActive : x.ogInactive}</dd>
            <dt className="text-slate-400">{t.validUntil}</dt>
            <dd>{o.expires_at ? fmtDate(o.expires_at, locale) : x.ogUnlimited}</dd>
            <dt className="text-slate-400">{x.ogSince}</dt>
            <dd>{fmtDate(o.created_at, locale)}</dd>
          </dl>
        </Panel>
      ))}
    </div>
  );
}
