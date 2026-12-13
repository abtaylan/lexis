'use client';

// components/kids/KidPremiumModal.tsx — Çocuk modunda kota/premium kilidi penceresi (yetişkin PremiumLimitModal'ın çocuk karşılığı).
// Premium ANA HESABA bağlıdır (kota ve kilitleri sunucu belirler); burada çocuk diliyle bildirilir. "Ebeveyn" düğmesi PIN ister;
// doğrulanırsa çocuk modundan çıkıp Premium sayfasına gider. Çocuk modunda reklam yoktur.
import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useLocale } from '@/lib/i18n';
import { kidPremT } from '@/lib/kidPremiumStrings';
import { useKidMode } from '@/store/kidMode';
import { KidPinDialog } from '@/components/kids/KidPinDialog';

interface Detail { code: string; feature: string; min_tier?: string }

export function KidPremiumModal() {
  const { locale } = useLocale();
  const t = kidPremT(locale);
  const router = useRouter();
  const { leaveKidMode } = useKidMode();
  const [d, setD] = useState<Detail | null>(null);
  const [pin, setPin] = useState(false);
  const okRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const h = (e: Event) => setD((e as CustomEvent<Detail>).detail);
    window.addEventListener('lexis:premium-limit', h);
    return () => window.removeEventListener('lexis:premium-limit', h);
  }, []);
  useEffect(() => {
    if (!d || pin) return;
    okRef.current?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setD(null); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [d, pin]);
  const quota = d?.code === 'quota_exceeded';
  return (
    <>
      {d && !pin && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-[#080E32]/70 p-5" onClick={() => setD(null)}>
          <div role="dialog" aria-modal="true" aria-label={quota ? t.quotaTitle : t.lockTitle} onClick={(e) => e.stopPropagation()} className="w-full max-w-sm rounded-[28px] border-[3px] border-[#FFC83D] bg-[#14286E] p-6 text-center text-white">
            <div className="text-5xl" aria-hidden="true">{quota ? '⏳' : '👑'}</div>
            <h2 className="mt-1.5 text-xl font-extrabold">{quota ? t.quotaTitle : t.lockTitle}</h2>
            <p className="mt-2 text-sm leading-relaxed text-[#CFD8FF]">{quota ? t.quotaMsg : t.lockMsg}</p>
            <div className="mt-5 flex gap-2.5">
              <button ref={okRef} type="button" onClick={() => setD(null)} className="flex-1 rounded-2xl border-b-4 border-[#2E4FD0] bg-[#4C6FFF] py-3 text-[15px] font-extrabold focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#FFC83D]">{t.ok}</button>
              <button type="button" onClick={() => setPin(true)} className="flex-1 rounded-2xl border-b-4 border-[#C85F1F] bg-[#FF8A3D] py-3 text-[15px] font-extrabold focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#FFC83D]">🔒 {t.parent}</button>
            </div>
          </div>
        </div>
      )}
      {pin && (
        <KidPinDialog
          mode="verify"
          onCancel={() => setPin(false)}
          onDone={() => { setPin(false); setD(null); leaveKidMode(); router.replace('/premium'); }}
        />
      )}
    </>
  );
}
