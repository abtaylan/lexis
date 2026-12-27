'use client';

// Kayıtlı ödev şablonları.
import { useState } from 'react';
import Link from 'next/link';
import { teachApi } from '@/lib/teachApi';
import { TYPE_KEY } from '@/lib/teachTypes';
import { useLocale } from '@/lib/i18n';
import { teachClassT } from '@/lib/teachClassStrings';
import { getErrorMessage } from '@/lib/errors';
import { ErrorNote, Note, Panel, primaryBtn, useLoad, useTeachT } from '@/components/teach/ui';

export default function TeachTemplatesPage() {
  const { t } = useTeachT();
  const c = teachClassT(useLocale().locale);
  const { data, error, reload } = useLoad(teachApi.templates, t.error);
  const [actionError, setActionError] = useState('');
  if (error) return <ErrorNote>{error}</ErrorNote>;
  if (!data) return <Note>{t.loading}</Note>;

  const remove = async (id: string) => {
    if (!window.confirm(t.confirm)) return;
    try { await teachApi.removeTemplate(id); reload(); }
    catch (e: unknown) { setActionError(getErrorMessage(e, t.error)); }
  };

  return (
    <div className="space-y-4">
      <ErrorNote>{actionError}</ErrorNote>
      {data.length === 0 ? <Panel><Note>{c.noTemplates}</Note></Panel> : (
        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {data.map((x) => (
            <Panel key={x.id} title={x.title} action={
              <button type="button" className="text-xs font-semibold text-red-500" onClick={() => remove(x.id)}>{t.delete}</button>
            }>
              <p className="mb-3 text-xs text-slate-400">{t[TYPE_KEY[x.type]]}{x.payload.name ? ` · ${x.payload.name}` : ''}</p>
              <Link href={`/teach/assignments/new?template=${x.id}`} className={primaryBtn}>{c.useTemplate}</Link>
            </Panel>
          ))}
        </div>
      )}
    </div>
  );
}
