'use client';

// Davet bağlantısının QR kodu (tarayıcıda üretilir, dış servise gitmez).
import { useState } from 'react';
import QRCode from 'qrcode';
import { useLocale } from '@/lib/i18n';
import { teachLinkT } from '@/lib/teachLinkStrings';
import { ghostBtn } from '@/components/teach/ui';

export function InviteQr({ code }: { code: string }) {
  const x = teachLinkT(useLocale().locale);
  const [qr, setQr] = useState<{ code: string; src: string } | null>(null);
  const shown = qr?.code === code;

  const toggle = async () => {
    if (shown) { setQr(null); return; }
    const src = await QRCode.toDataURL(`https://www.lexiswords.com/j/${code}`, { width: 512, margin: 2 });
    setQr({ code, src });
  };

  return (
    <>
      <button type="button" className={ghostBtn} onClick={() => { toggle(); }}>{shown ? x.hideQr : x.showQr}</button>
      {qr && shown && (
        <div className="w-full">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={qr.src} alt={code} className="h-64 w-64 rounded-xl bg-white p-2" />
          <p className="mt-1 text-xs text-slate-400">{x.qrHint}</p>
        </div>
      )}
    </>
  );
}
