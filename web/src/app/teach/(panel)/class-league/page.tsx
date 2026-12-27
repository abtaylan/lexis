'use client';

// Sınıf ligi: son 30 günün puanları. Öğrencilere görünmesi öğretmenin açmasına bağlı.
import { useCallback, useState } from 'react';
import { teachApi } from '@/lib/teachApi';
import { useLocale } from '@/lib/i18n';
import { teachMotivationT } from '@/lib/teachMotivationStrings';
import { getErrorMessage } from '@/lib/errors';
import { ClassPicker } from '@/components/teach/ClassPicker';
import { ErrorNote, Note, Panel, useLoad, useTeachT } from '@/components/teach/ui';

export default function TeachClassLeaguePage() {
  return <ClassPicker>{(id) => <League key={id} classId={id} />}</ClassPicker>;
}

function League({ classId }: { classId: string }) {
  const { t } = useTeachT();
  const m = teachMotivationT(useLocale().locale);
  const load = useCallback(() => teachApi.motivation(classId), [classId]);
  const { data, error, reload } = useLoad(load, t.error);
  const [saveError, setSaveError] = useState('');

  if (error) return <ErrorNote>{error}</ErrorNote>;
  if (!data) return <Note>{t.loading}</Note>;
  const toggle = (on: boolean) =>
    teachApi.saveMotivation(classId, { league_visible: on })
      .then(() => { setSaveError(''); reload(); })
      .catch((e: unknown) => setSaveError(getErrorMessage(e, t.error)));

  return (
    <Panel title={`${m.classLeague} · ${m.period}`}>
      <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700 dark:text-slate-300">
        <input type="checkbox" checked={data.league_visible} onChange={(e) => toggle(e.target.checked)} />
        {m.showLeague}
      </label>
      <p className="mb-3 text-xs text-slate-400">{m.leagueHint}</p>
      <ErrorNote>{saveError}</ErrorNote>
      {data.league.length === 0 ? <Note>{t.noStudents}</Note> : (
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-xs text-slate-400">
              <th className="py-1">{m.rank}</th><th>{m.student}</th><th>{t.completion}</th><th className="text-right">{m.points}</th>
            </tr>
          </thead>
          <tbody>
            {data.league.map((r) => (
              <tr key={r.user_id} className="border-t border-slate-100 text-slate-700 dark:border-slate-800 dark:text-slate-200">
                <td className="py-2 font-extrabold">{r.rank <= 3 ? ['🥇', '🥈', '🥉'][r.rank - 1] : r.rank}</td>
                <td className="font-semibold">{r.username ?? '—'}</td>
                <td>{r.completed}</td>
                <td className="text-right font-bold">{r.points}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </Panel>
  );
}
