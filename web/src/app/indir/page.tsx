'use client';

// /indir — QR kodun hedefi: iPhone → App Store, Android → Google Play; masaüstünde iki bağlantı da gösterilir.
import { useEffect, useState } from 'react';

const APP_STORE = 'https://apps.apple.com/app/id6806612758';
const PLAY_STORE = 'https://play.google.com/store/apps/details?id=app.lexis.mobile';

export default function DownloadPage() {
  const [auto, setAuto] = useState(true);
  useEffect(() => {
    const ua = navigator.userAgent;
    if (/iPhone|iPad|iPod/i.test(ua)) window.location.replace(APP_STORE);
    else if (/Android/i.test(ua)) window.location.replace(PLAY_STORE);
    else setAuto(false);
  }, []);
  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 p-6">
      <div className="max-w-sm w-full text-center space-y-4">
        <h1 className="text-2xl font-extrabold text-blue-600">Lexis</h1>
        <p className="text-slate-600">{auto ? 'Mağazaya yönlendiriliyorsun…' : 'Uygulamayı indir'}</p>
        <a href={APP_STORE} className="block rounded-xl bg-slate-900 py-3 font-bold text-white">App Store</a>
        <a href={PLAY_STORE} className="block rounded-xl bg-blue-600 py-3 font-bold text-white">Google Play</a>
      </div>
    </div>
  );
}
