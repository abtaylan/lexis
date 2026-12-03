import { NextRequest, NextResponse } from 'next/server';
import { APP_STORE_URL, PLAY_STORE_URL, SITE_URL } from '@/lib/config';

// Akıllı indirme bağlantısı: lexiswords.com/app (QR kodu, sosyal medya bio'ları, bildirimler).
// iPhone/iPad -> App Store, Android -> Google Play, diğerleri (bilgisayar) -> landing'deki
// "Lexis cebinde" bölümü (#download).
export function GET(req: NextRequest) {
  const ua = req.headers.get('user-agent') ?? '';
  let target = `${SITE_URL}/#download`;
  if (/iPhone|iPad|iPod/i.test(ua)) target = APP_STORE_URL;
  else if (/Android/i.test(ua)) target = PLAY_STORE_URL;
  const res = NextResponse.redirect(target, 307);
  res.headers.set('Cache-Control', 'no-store');
  res.headers.set('Vary', 'User-Agent');
  return res;
}
