'use client';

// Sınıf dosyaları: öğretmen yükler, sınıftaki öğrenciler indirir.
import { useCallback, useState } from 'react';
import { teachApi } from '@/lib/teachApi';
import { useLocale } from '@/lib/i18n';
import { teachLiveT } from '@/lib/teachLiveStrings';
import { getErrorMessage } from '@/lib/errors';
import { ClassPicker } from '@/components/teach/ClassPicker';
import { ErrorNote, Note, Panel, fmtDate, primaryBtn, useLoad, useTeachT } from '@/components/teach/ui';

const ACCEPT = '.pdf,.png,.jpg,.jpeg,.webp,.docx,.pptx,.xlsx,.txt,.mp3';

function Files({ classId }: { classId: string }) {
  const { t, locale } = useTeachT();
  const x = teachLiveT(useLocale().locale);
  const load = useCallback(() => teachApi.files(classId), [classId]);
  const { data, error, reload } = useLoad(load, t.error);
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState('');

  const run = async (fn: () => Promise<unknown>) => {
    setBusy(true);
    setActionError('');
    try { await fn(); reload(); }
    catch (e: unknown) { setActionError(getErrorMessage(e, t.error)); }
    finally { setBusy(false); }
  };
  const upload = (file: File | undefined) => {
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) { setActionError(x.fBad); return; }
    void run(() => teachApi.uploadFile(classId, file));
  };
  const open = async (id: string) => {
    try { window.location.assign(await teachApi.fileUrl(id)); }
    catch (e: unknown) { setActionError(getErrorMessage(e, t.error)); }
  };

  return (
    <div className="space-y-4">
      <Panel>
        <label className={`${primaryBtn} inline-block cursor-pointer ${busy ? 'opacity-50' : ''}`}>
          {busy ? t.loading : x.fUpload}
          <input type="file" className="hidden" accept={ACCEPT} disabled={busy} onChange={(e) => { upload(e.target.files?.[0]); e.target.value = ''; }} />
        </label>
        <p className="mt-2 text-xs text-slate-400">{x.fHint}</p>
      </Panel>
      <ErrorNote>{error || actionError}</ErrorNote>
      {!data ? (!error && <Note>{t.loading}</Note>) : data.length === 0 ? <Panel><Note>{x.fNone}</Note></Panel> : (
        <Panel>
          <ul className="divide-y divide-slate-100 dark:divide-slate-800">
            {data.map((f) => (
              <li key={f.id} className="flex flex-wrap items-center justify-between gap-2 py-2 text-sm">
                <span className="font-semibold text-slate-700 dark:text-slate-200">{f.name}
                  <span className="ml-2 text-xs font-normal text-slate-400">{Math.max(1, Math.round(f.size / 1024))} KB · {fmtDate(f.created_at, locale)}</span>
                </span>
                <span className="flex gap-3">
                  <button type="button" className="text-xs font-semibold text-[#3B5BDB]" onClick={() => void open(f.id)}>{x.fDownload}</button>
                  <button type="button" className="text-xs font-semibold text-red-500" disabled={busy}
                    onClick={() => { if (window.confirm(t.confirm)) void run(() => teachApi.removeFile(f.id)); }}>{t.delete}</button>
                </span>
              </li>
            ))}
          </ul>
        </Panel>
      )}
    </div>
  );
}

export default function TeachFilesPage() {
  return <ClassPicker>{(classId) => <Files key={classId} classId={classId} />}</ClassPicker>;
}
