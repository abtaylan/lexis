'use client';

// Sınıf detayı: davet kodu, öğrenci listesi, arşivleme.
import { useCallback, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { teachApi } from '@/lib/teachApi';
import { getErrorMessage } from '@/lib/errors';
import { InviteQr } from '@/components/teach/InviteQr';
import { LinkKeyPanel } from '@/components/teach/LinkKeyPanel';
import { ErrorNote, Note, Panel, fmtDate, ghostBtn, primaryBtn, useLoad, useTeachT } from '@/components/teach/ui';

export default function TeachClassPage() {
  const { classId } = useParams<{ classId: string }>();
  const router = useRouter();
  const { t, locale } = useTeachT();
  const load = useCallback(() => teachApi.getClass(classId), [classId]);
  const { data: c, error, reload } = useLoad(load, t.error);
  const [actionError, setActionError] = useState('');
  const [copied, setCopied] = useState(false);
  const [busy, setBusy] = useState(false);

  const run = async (fn: () => Promise<unknown>, after: () => void = reload) => {
    setBusy(true);
    setActionError('');
    try { await fn(); after(); }
    catch (e: unknown) { setActionError(getErrorMessage(e, t.error)); }
    finally { setBusy(false); }
  };

  if (error) return <ErrorNote>{error}</ErrorNote>;
  if (!c) return <Note>{t.loading}</Note>;

  const copy = async (path: string) => {
    try {
      await navigator.clipboard.writeText(`https://www.lexiswords.com/j/${path.split('/').pop()}`);
      setCopied(true);
    } catch { /* pano izni yoksa kod ekranda zaten görünüyor */ }
  };

  return (
    <div className="space-y-4">
      <p className="text-lg font-bold text-slate-800 dark:text-slate-100">{c.name}</p>
      <ErrorNote>{actionError}</ErrorNote>
      <Panel title={t.inviteCode}>
        {c.invite ? (
          <div className="flex flex-wrap items-center gap-3">
            <span className="rounded-xl bg-[#DCE6FF] px-4 py-2 font-mono text-2xl font-bold tracking-widest text-[#3B5BDB]">{c.invite.code}</span>
            <span className="text-xs text-slate-400">{t.validUntil}: {fmtDate(c.invite.expires_at, locale)}</span>
            <button type="button" className={ghostBtn} onClick={() => copy(c.invite!.path)}>{copied ? t.copied : t.copyLink}</button>
            <button type="button" className={ghostBtn} disabled={busy} onClick={() => run(() => teachApi.createInvite(classId), () => { setCopied(false); reload(); })}>{t.newCode}</button>
            <InviteQr code={c.invite.code} />
          </div>
        ) : (
          <button type="button" className={primaryBtn} disabled={busy} onClick={() => run(() => teachApi.createInvite(classId))}>{t.newCode}</button>
        )}
      </Panel>
      <Panel title={`${t.students} (${c.students.length})`}>
        {c.students.length === 0 ? <Note>{t.noStudents}</Note> : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="text-left text-xs text-slate-400"><th className="py-2">{t.username}</th><th>XP</th><th>{t.lastSeen}</th><th /></tr></thead>
              <tbody>
                {c.students.map((s) => (
                  <tr key={s.user_id} className="border-t border-slate-100 text-slate-700 dark:border-slate-800 dark:text-slate-300">
                    <td className="py-2 font-semibold">{s.username ?? '—'}</td>
                    <td>{s.total_xp}</td>
                    <td>{fmtDate(s.last_seen_at, locale)}</td>
                    <td className="text-right">
                      <button type="button" className="text-xs font-semibold text-red-500" disabled={busy}
                        onClick={() => { if (window.confirm(t.confirm)) run(() => teachApi.removeStudent(classId, s.user_id)); }}>{t.remove}</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>
      <LinkKeyPanel classId={classId} />
      <button type="button" className={ghostBtn} disabled={busy}
        onClick={() => { if (window.confirm(t.confirm)) run(() => teachApi.updateClass(classId, { archived: true }), () => router.push('/teach/classes')); }}>{t.archive}</button>
    </div>
  );
}
