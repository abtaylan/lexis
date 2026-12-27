'use client';

// Kurum > Öğretmenler: öğretmen ekleme / çıkarma (yalnız owner ve admin).
import { useCallback, useState } from 'react';
import { organizationsApi } from '@/lib/api';
import { teachApi } from '@/lib/teachApi';
import { useAuth } from '@/store/auth';
import { useLocale } from '@/lib/i18n';
import { teachShell } from '@/lib/teachShellStrings';
import { getErrorMessage } from '@/lib/errors';
import { ErrorNote, Note, Panel, fieldClass, ghostBtn, primaryBtn, useLoad, useTeachT } from '@/components/teach/ui';

export default function TeachTeamPage() {
  const { t } = useTeachT();
  const s = teachShell(useLocale().locale);
  const { user } = useAuth();
  const load = useCallback(async () => {
    const me = await teachApi.me();
    const managed = me.organizations.filter((o) => o.role === 'owner' || o.role === 'admin');
    return Promise.all(managed.map(async (o) => ({ ...o, members: (await organizationsApi.listMembers(o.id)).filter((m) => m.role !== 'member') })));
  }, []);
  const { data, error, reload } = useLoad(load, t.error);
  const [email, setEmail] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState('');

  const run = async (fn: () => Promise<unknown>) => {
    setBusy(true);
    setActionError('');
    try { await fn(); reload(); }
    catch (e: unknown) { setActionError(getErrorMessage(e, t.error)); }
    finally { setBusy(false); }
  };

  if (error) return <ErrorNote>{error}</ErrorNote>;
  if (!data) return <Note>{t.loading}</Note>;

  return (
    <div className="space-y-4">
      <ErrorNote>{actionError}</ErrorNote>
      {data.map((o) => (
        <Panel key={o.id} title={o.name}>
          <ul className="mb-4 divide-y divide-slate-100 dark:divide-slate-800">
            {o.members.map((m) => (
              <li key={m.user_id} className="flex flex-wrap items-center justify-between gap-2 py-2 text-sm">
                <span className="text-slate-700 dark:text-slate-200">{m.username ?? '—'} <span className="text-slate-400">· {m.email ?? ''}</span></span>
                <span className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-slate-400">{m.role === 'teacher' ? t.roleTeacher : m.role}</span>
                  {m.role === 'teacher' && m.user_id !== user?.id && (
                    <button type="button" className={ghostBtn} disabled={busy}
                      onClick={() => { if (window.confirm(t.confirm)) void run(() => organizationsApi.removeMember(o.id, m.user_id)); }}>{t.remove}</button>
                  )}
                </span>
              </li>
            ))}
          </ul>
          <form className="flex flex-wrap gap-2" onSubmit={(e) => {
            e.preventDefault();
            void run(async () => {
              await organizationsApi.inviteMember(o.id, (email[o.id] ?? '').trim(), 'teacher');
              setEmail((x) => ({ ...x, [o.id]: '' }));
            });
          }}>
            <input type="email" required placeholder="e-mail" className={`${fieldClass} max-w-xs`} value={email[o.id] ?? ''}
              onChange={(e) => setEmail((x) => ({ ...x, [o.id]: e.target.value }))} />
            <button type="submit" className={primaryBtn} disabled={busy}>{s.addTeacher}</button>
          </form>
          <p className="mt-2 text-xs text-slate-400">{s.teacherHint}</p>
        </Panel>
      ))}
    </div>
  );
}
