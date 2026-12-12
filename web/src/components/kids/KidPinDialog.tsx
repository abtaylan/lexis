'use client';

// components/kids/KidPinDialog.tsx — ebeveyn PIN penceresi (12 Aralık 2026).
// mode='create': PIN belirle + tekrar; mode='verify': çıkış için PIN sor (+ "PIN'imi unuttum").
import { useEffect, useRef, useState } from 'react';
import { useLocale } from '@/lib/i18n';
import { kidT } from '@/lib/kidStrings';
import { useKidMode } from '@/store/kidMode';
import { useAuth } from '@/store/auth';

export function KidPinDialog({ mode, onDone, onCancel }: { mode: 'create' | 'verify'; onDone: () => void; onCancel: () => void }) {
  const { locale } = useLocale();
  const t = kidT(locale);
  const { setPin, verifyPin, resetKidMode } = useKidMode();
  const { logout } = useAuth();
  const [value, setValue] = useState('');
  const [first, setFirst] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [forgotAsk, setForgotAsk] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCancel();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onCancel]);

  async function submit(v: string) {
    if (mode === 'create') {
      if (first === null) {
        setFirst(v);
        setValue('');
        return;
      }
      if (first !== v) {
        setFirst(null);
        setValue('');
        setError(t.pinMismatch);
        return;
      }
      await setPin(v);
      onDone();
      return;
    }
    if (await verifyPin(v)) {
      onDone();
    } else {
      setValue('');
      setError(t.pinWrong);
    }
  }

  function onChange(raw: string) {
    const v = raw.replace(/\D/g, '').slice(0, 4);
    setValue(v);
    setError(null);
    if (v.length === 4) void submit(v);
  }

  const title = mode === 'create' ? (first === null ? t.pinCreateTitle : t.pinConfirmTitle) : t.pinEnterTitle;
  const desc = mode === 'create' ? t.pinCreateDesc : t.pinEnterDesc;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-4" role="presentation">
      <div role="dialog" aria-modal="true" aria-labelledby="kid-pin-title" className="w-full max-w-[360px] rounded-3xl bg-white p-6 text-center text-[#14286E] shadow-2xl">
        <h2 id="kid-pin-title" className="text-lg font-extrabold">{forgotAsk ? t.forgot : title}</h2>
        {forgotAsk ? (
          <>
            <p className="mt-2 text-sm text-slate-600">{t.forgotConfirm}</p>
            <div className="mt-5 flex gap-2">
              <button type="button" onClick={() => setForgotAsk(false)} className="flex-1 rounded-xl border border-slate-200 py-2.5 text-sm font-bold text-slate-600">{t.cancel}</button>
              <button
                type="button"
                onClick={() => {
                  resetKidMode();
                  logout();
                }}
                className="flex-1 rounded-xl bg-red-500 py-2.5 text-sm font-bold text-white"
              >
                {t.logout}
              </button>
            </div>
          </>
        ) : (
          <>
            <p className="mt-1 text-sm text-slate-500">{desc}</p>
            <input
              ref={inputRef}
              autoFocus
              type="password"
              inputMode="numeric"
              autoComplete="off"
              maxLength={4}
              value={value}
              onChange={(e) => onChange(e.target.value)}
              aria-label={title}
              className="mt-4 w-full rounded-2xl border-2 border-[#4C6FFF]/40 bg-slate-50 py-3 text-center text-3xl font-extrabold tracking-[0.6em] outline-none focus:border-[#4C6FFF]"
            />
            <p role="alert" className="mt-2 min-h-[1.25rem] text-sm font-semibold text-red-500">{error}</p>
            <div className="mt-3 flex items-center justify-between gap-2">
              <button type="button" onClick={onCancel} className="rounded-xl px-3 py-2 text-sm font-bold text-slate-500 hover:bg-slate-100">{t.cancel}</button>
              {mode === 'verify' && (
                <button type="button" onClick={() => setForgotAsk(true)} className="rounded-xl px-3 py-2 text-sm font-bold text-[#4C6FFF] hover:bg-[#E8EDFF]">{t.forgot}</button>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
