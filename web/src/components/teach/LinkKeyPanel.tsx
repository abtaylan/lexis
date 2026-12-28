'use client';

// Ders Takip bağlantısı: sınıfa özel anahtar üret / kaldır.
import { useCallback, useState } from 'react';
import { teachApi } from '@/lib/teachApi';
import { useLocale } from '@/lib/i18n';
import { teachLinkT } from '@/lib/teachLinkStrings';
import { getErrorMessage } from '@/lib/errors';
import { ErrorNote, Panel, fmtDate, ghostBtn, primaryBtn, useLoad, useTeachT } from '@/components/teach/ui';

export function LinkKeyPanel({ classId }: { classId: string }) {
  const { t, locale } = useTeachT();
  const x = teachLinkT(useLocale().locale);
  const load = useCallback(() => teachApi.linkStatus(classId), [classId]);
  const { data, error, reload } = useLoad(load, t.error);
  const [key, setKey] = useState('');
  const [copied, setCopied] = useState(false);
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState('');

  const run = async (fn: () => Promise<void>) => {
    setBusy(true);
    setActionError('');
    try { await fn(); reload(); }
    catch (e: unknown) { setActionError(getErrorMessage(e, t.error)); }
    finally { setBusy(false); }
  };
  const create = () => {
    if (data?.linked && !window.confirm(t.confirm)) return;
    run(async () => { setKey(await teachApi.createLinkKey(classId)); setCopied(false); });
  };
  const remove = () => {
    if (!window.confirm(t.confirm)) return;
    run(async () => { await teachApi.deleteLinkKey(classId); setKey(''); });
  };
  const copy = async () => {
    try { await navigator.clipboard.writeText(key); setCopied(true); } catch { /* anahtar ekranda görünüyor */ }
  };

  return (
    <Panel title={x.linkTitle}>
      <p className="mb-3 text-sm text-slate-500">{x.linkHint}</p>
      <ErrorNote>{error || actionError}</ErrorNote>
      {key && (
        <div className="mb-3">
          <p className="break-all rounded-xl bg-[#DCE6FF] px-3 py-2 font-mono text-sm font-bold text-[#3B5BDB]">{key}</p>
          <p className="mt-1 text-xs font-semibold text-amber-600">{x.linkOnce}</p>
          <button type="button" className={`${ghostBtn} mt-2`} onClick={() => { copy(); }}>{copied ? t.copied : x.copyKey}</button>
        </div>
      )}
      {data && (
        <div className="flex flex-wrap items-center gap-3">
          {data.linked && <span className="text-sm font-semibold text-emerald-600">✓ {x.linkActive}{data.last_used_at ? ` · ${x.linkLast}: ${fmtDate(data.last_used_at, locale)}` : ''}</span>}
          <button type="button" className={data.linked ? ghostBtn : primaryBtn} disabled={busy} onClick={create}>{data.linked ? x.linkNew : x.linkCreate}</button>
          {data.linked && <button type="button" className="text-xs font-semibold text-red-500" disabled={busy} onClick={remove}>{x.linkRemove}</button>}
        </div>
      )}
    </Panel>
  );
}
