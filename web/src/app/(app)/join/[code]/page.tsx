'use client';

// Öğrenci: davet koduyla sınıfa katılma (paylaşım onayı zorunlu).
import { useCallback, useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { teachApi } from '@/lib/teachApi';
import { getErrorMessage } from '@/lib/errors';
import { useKidMode } from '@/store/kidMode';
import { useLocale } from '@/lib/i18n';
import { teachLinkT } from '@/lib/teachLinkStrings';
import { ErrorNote, Note, Panel, fieldClass, ghostBtn, primaryBtn, useLoad, useTeachT } from '@/components/teach/ui';

export default function JoinClassPage() {
  const { code } = useParams<{ code: string }>();
  const router = useRouter();
  const { t } = useTeachT();
  const load = useCallback(() => teachApi.joinPreview(code), [code]);
  const { data, error } = useLoad(load, t.error);
  const [accept, setAccept] = useState(false);
  const [busy, setBusy] = useState(false);
  const [sendError, setSendError] = useState('');
  const { kidMode, verifyPin } = useKidMode();
  const [pin, setPin] = useState('');
  const x = teachLinkT(useLocale().locale);
  // "Uygulamada aç" yalnız telefonda anlamlı.
  const onPhone = useSyncExternalStore(() => () => {}, () => /Android|iPhone|iPad/i.test(navigator.userAgent), () => false);

  const join = async () => {
    setBusy(true);
    setSendError('');
    // Çocuk modunda katılım veli PIN'i ister.
    if (kidMode && !(await verifyPin(pin))) { setSendError(t.wrongPin); setBusy(false); return; }
    try { await teachApi.join(code, kidMode); router.push('/homework'); }
    catch (e: unknown) { setSendError(getErrorMessage(e, t.error)); setBusy(false); }
  };

  return (
    <div className="mx-auto w-full max-w-md space-y-4 p-4 md:p-6">
      <h1 className="text-xl font-bold text-slate-800 dark:text-slate-100">{t.joinTitle}</h1>
      <ErrorNote>{error}</ErrorNote>
      {!data && !error && <Note>{t.loading}</Note>}
      {data && onPhone && !data.already_joined && (
        <a href={`lexis://homework?code=${encodeURIComponent(code)}`} className={`${ghostBtn} block text-center`}>{x.openInApp}</a>
      )}
      {data && (
        <Panel>
          <p className="text-lg font-extrabold text-slate-800 dark:text-slate-100">{data.class_name}</p>
          <p className="text-sm text-slate-500">{data.org_name}</p>
          <p className="mb-3 text-sm text-slate-500">{t.teacher}: {data.teacher_username ?? '—'}</p>
          {data.already_joined ? (
            <><p className="mb-3 text-sm text-slate-600 dark:text-slate-300">{t.joined}</p><Link href="/homework" className={primaryBtn}>{t.homework}</Link></>
          ) : (
            <>
              <label className="mb-3 flex items-start gap-2 text-sm text-slate-600 dark:text-slate-300">
                <input type="checkbox" className="mt-1" checked={accept} onChange={(e) => setAccept(e.target.checked)} />
                {t.consent}
              </label>
              {kidMode && (
                <label className="mb-3 block text-sm text-slate-600 dark:text-slate-300">
                  {t.parentConsent}
                  <input type="password" inputMode="numeric" maxLength={8} autoComplete="off" className={`${fieldClass} mt-1`} value={pin} onChange={(e) => setPin(e.target.value)} placeholder={t.parentPin} />
                </label>
              )}
              <button type="button" className={primaryBtn} disabled={!accept || busy || (kidMode && !pin)} onClick={join}>{t.join}</button>
            </>
          )}
          <div className="mt-3"><ErrorNote>{sendError}</ErrorNote></div>
        </Panel>
      )}
    </div>
  );
}
