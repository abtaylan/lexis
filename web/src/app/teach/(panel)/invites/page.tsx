'use client';

// Her sınıfın davet kodu ve paylaşım bağlantısı.
import { useState } from 'react';
import { teachApi } from '@/lib/teachApi';
import { useLocale } from '@/lib/i18n';
import { teachClassT } from '@/lib/teachClassStrings';
import { getErrorMessage } from '@/lib/errors';
import { InviteQr } from '@/components/teach/InviteQr';
import { ErrorNote, Note, Panel, fmtDate, ghostBtn, useLoad, useTeachT } from '@/components/teach/ui';

const load = async () => {
  const classes = (await teachApi.classes()).filter((c) => !c.archived);
  return Promise.all(classes.map((c) => teachApi.getClass(c.id)));
};

export default function TeachInvitesPage() {
  const { t, locale } = useTeachT();
  const c = teachClassT(useLocale().locale);
  const { data, error, reload } = useLoad(load, t.error);
  const [copied, setCopied] = useState('');
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState('');

  if (error) return <ErrorNote>{error}</ErrorNote>;
  if (!data) return <Note>{t.loading}</Note>;
  if (data.length === 0) return <Panel><Note>{t.noClasses}</Note></Panel>;

  const newCode = async (id: string) => {
    setBusy(true);
    setActionError('');
    try { await teachApi.createInvite(id); setCopied(''); reload(); }
    catch (e: unknown) { setActionError(getErrorMessage(e, t.error)); }
    finally { setBusy(false); }
  };
  const copy = async (code: string) => {
    try { await navigator.clipboard.writeText(`https://www.lexiswords.com/j/${code}`); setCopied(code); }
    catch { /* pano izni yoksa kod ekranda zaten görünüyor */ }
  };

  return (
    <div className="space-y-4">
      <ErrorNote>{actionError}</ErrorNote>
      <div className="grid gap-3 md:grid-cols-2">
        {data.map((k) => (
          <Panel key={k.id} title={`${k.name} · ${k.students.length} ${t.students}`}>
            <div className="flex flex-wrap items-center gap-3">
              {k.invite ? (
                <>
                  <span className="rounded-xl bg-[#DCE6FF] px-4 py-2 font-mono text-2xl font-bold tracking-widest text-[#3B5BDB]">{k.invite.code}</span>
                  <button type="button" className={ghostBtn} onClick={() => copy(k.invite!.code)}>{copied === k.invite.code ? t.copied : t.copyLink}</button>
                  <InviteQr code={k.invite.code} />
                </>
              ) : <span className="text-sm text-slate-400">{c.noInvite}</span>}
              <button type="button" className={ghostBtn} disabled={busy} onClick={() => newCode(k.id)}>{t.newCode}</button>
              {k.invite && <span className="w-full text-xs text-slate-400">{t.validUntil}: {fmtDate(k.invite.expires_at, locale)}</span>}
            </div>
          </Panel>
        ))}
      </div>
    </div>
  );
}
