'use client';

// Ödev sonuçları.
import { useCallback, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { teachApi } from '@/lib/teachApi';
import { TYPE_KEY } from '@/lib/teachTypes';
import { useLocale } from '@/lib/i18n';
import { teachClassT } from '@/lib/teachClassStrings';
import { getErrorMessage } from '@/lib/errors';
import { ErrorNote, Kpi, Note, Panel, fmtDate, ghostBtn, useLoad, useTeachT } from '@/components/teach/ui';

export default function TeachResultsPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { t, locale } = useTeachT();
  const load = useCallback(() => teachApi.results(id), [id]);
  const { data, error } = useLoad(load, t.error);
  const [actionError, setActionError] = useState('');
  const c = teachClassT(useLocale().locale);
  const [templated, setTemplated] = useState(false);

  if (error) return <ErrorNote>{error}</ErrorNote>;
  if (!data) return <Note>{t.loading}</Note>;
  const { assignment: a, items } = data;
  const done = items.filter((r) => r.status === 'completed');
  const scored = done.filter((r) => r.score !== null);
  const avg = scored.length ? Math.round(scored.reduce((n, r) => n + (r.score ?? 0), 0) / scored.length) : null;

  const remove = async () => {
    if (!window.confirm(t.confirm)) return;
    try { await teachApi.removeAssignment(id); router.push('/teach/assignments'); }
    catch (e: unknown) { setActionError(getErrorMessage(e, t.error)); }
  };

  return (
    <div className="space-y-4">
      <div>
        <p className="text-lg font-bold text-slate-800 dark:text-slate-100">{a.title}</p>
        <p className="text-xs text-slate-400">{t[TYPE_KEY[a.type]]} · {t.due}: {fmtDate(a.due_at, locale)}</p>
        {a.instructions && <p className="mt-1 whitespace-pre-line text-sm text-slate-600 dark:text-slate-300">{a.instructions}</p>}
      </div>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
        <Kpi label={t.done} value={`${done.length}/${items.length}`} bg="#D5F5E6" color="#0F766E" />
        <Kpi label={t.pending} value={items.length - done.length} bg="#FFEBC2" color="#B45309" />
        <Kpi label={t.score} value={avg === null ? '—' : `%${avg}`} bg="#EDE4FF" color="#7C3AED" />
      </div>
      <Panel>
        {items.length === 0 ? <Note>{t.noStudents}</Note> : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="text-left text-xs text-slate-400"><th className="py-2">{t.username}</th><th>{t.status}</th><th>{t.score}</th><th>{t.attempts}</th></tr></thead>
              <tbody>
                {items.map((r) => (
                  <tr key={r.user_id} className="border-t border-slate-100 text-slate-700 dark:border-slate-800 dark:text-slate-300">
                    <td className="py-2 font-semibold">{r.username ?? '—'}</td>
                    <td>
                      <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${r.status === 'completed' ? 'bg-[#D5F5E6] text-[#0F766E]' : 'bg-[#FFEBC2] text-[#B45309]'}`}>
                        {r.status === 'completed' ? t.done : t.pending}
                      </span>
                      {r.late && <span className="ml-1 rounded-full bg-[#FFE0EC] px-2 py-0.5 text-xs font-semibold text-[#BE185D]">{t.late}</span>}
                    </td>
                    <td>{r.score === null ? '—' : `%${Math.round(r.score)}`}</td>
                    <td>{r.attempts}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>
      <ErrorNote>{actionError}</ErrorNote>
      <div className="flex flex-wrap gap-2">
        <button type="button" className={ghostBtn} disabled={templated}
          onClick={() => teachApi.saveTemplate(id).then(() => setTemplated(true)).catch((e: unknown) => setActionError(getErrorMessage(e, t.error)))}>
          {templated ? c.templateSaved : c.saveTemplate}
        </button>
        <button type="button" className={ghostBtn} onClick={remove}>{t.delete}</button>
      </div>
    </div>
  );
}
