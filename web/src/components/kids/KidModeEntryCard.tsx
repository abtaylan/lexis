'use client';

// components/kids/KidModeEntryCard.tsx — yetişkin dashboard'ında "Çocuk modu" giriş kartı (12 Aralık 2026).
// İlk açışta ebeveyn PIN'i belirlenir; sonraki açışlarda doğrudan geçilir (PIN yalnızca çıkışta sorulur).
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useLocale } from '@/lib/i18n';
import { kidT } from '@/lib/kidStrings';
import { useKidMode } from '@/store/kidMode';
import { Mascot } from '@/components/Mascot';
import { KidPinDialog } from '@/components/kids/KidPinDialog';

export function KidModeEntryCard() {
  const { locale } = useLocale();
  const t = kidT(locale);
  const router = useRouter();
  const { hasPin, enterKidMode } = useKidMode();
  const [pinOpen, setPinOpen] = useState(false);

  function start() {
    enterKidMode();
    router.push('/kids');
  }

  return (
    <>
      <div className="flex flex-col items-start gap-3 rounded-2xl border border-[#4C6FFF]/20 bg-white p-4 shadow-sm sm:flex-row sm:items-center dark:border-slate-700 dark:bg-slate-800">
        <div className="flex -space-x-3" aria-hidden="true">
          <Mascot who="lexo" pose="mutlu" size={52} />
          <Mascot who="lexa" pose="merhaba" size={52} />
        </div>
        <div className="min-w-0 flex-1">
          <h2 className="text-base font-extrabold text-[#14286E] dark:text-white">{t.modeName}</h2>
          <p className="text-sm text-gray-500 dark:text-slate-400">{t.entryDesc}</p>
        </div>
        <button
          type="button"
          onClick={() => (hasPin ? start() : setPinOpen(true))}
          className="shrink-0 rounded-xl bg-[#FF8A3D] px-4 py-2.5 text-sm font-extrabold text-white transition active:translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4C6FFF]"
          style={{ boxShadow: '0 4px 0 #C85F1F' }}
        >
          {t.entryBtn}
        </button>
      </div>
      {pinOpen && (
        <KidPinDialog
          mode="create"
          onCancel={() => setPinOpen(false)}
          onDone={() => {
            setPinOpen(false);
            start();
          }}
        />
      )}
    </>
  );
}
