'use client';

// Bildirim ayarları (öğretmen).
import { useState } from 'react';
import { teachApi, type TeachNotifyPrefs } from '@/lib/teachApi';
import { useLocale } from '@/lib/i18n';
import { teachLiveT } from '@/lib/teachLiveStrings';
import { getErrorMessage } from '@/lib/errors';
import { ErrorNote, Note, Panel, useLoad, useTeachT } from '@/components/teach/ui';

export default function TeachNotificationsPage() {
  const { t } = useTeachT();
  const x = teachLiveT(useLocale().locale);
  const { data, error } = useLoad(teachApi.notifyPrefs, t.error);
  const [edited, setEdited] = useState<TeachNotifyPrefs | null>(null);
  const [status, setStatus] = useState('');
  const [actionError, setActionError] = useState('');
  if (error) return <ErrorNote>{error}</ErrorNote>;
  const prefs = edited ?? data;
  if (!prefs) return <Note>{t.loading}</Note>;

  const toggle = async (key: keyof TeachNotifyPrefs) => {
    const next = { ...prefs, [key]: !prefs[key] };
    setEdited(next);
    setStatus('');
    setActionError('');
    try { await teachApi.saveNotifyPrefs(next); setStatus(t.saved); }
    catch (e: unknown) { setEdited(prefs); setActionError(getErrorMessage(e, t.error)); }
  };
  const rows: [keyof TeachNotifyPrefs, string][] = [
    ['on_question', x.npQuestion], ['on_submission', x.npSubmission],
    ['tell_assignment', x.npAssignment], ['tell_announcement', x.npAnnouncement],
  ];

  return (
    <div className="max-w-xl space-y-3">
      <Panel>
        <div className="space-y-3">
          {rows.map(([key, label]) => (
            <label key={key} className="flex items-center justify-between gap-4 text-sm font-semibold text-slate-700 dark:text-slate-200">
              {label}
              <input type="checkbox" className="h-5 w-5" checked={prefs[key]} onChange={() => void toggle(key)} />
            </label>
          ))}
        </div>
      </Panel>
      <ErrorNote>{actionError}</ErrorNote>
      {status && <p className="text-sm font-semibold text-emerald-600">{status}</p>}
      <p className="text-xs text-slate-400">{x.npNote}</p>
    </div>
  );
}
