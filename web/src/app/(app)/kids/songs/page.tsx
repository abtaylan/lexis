'use client';

// app/(app)/kids/songs/page.tsx — Çocuk modu "Şarkılar" (13 Aralık 2026).
// İlahi grubu ve Müzikle Öğren içerikleri hazır olana kadar "yakında" ekranı (kural: özellik bir dilde yoksa
// gizleme/kapatma değil "yakında gelecek" yaz).
import { useLocale } from '@/lib/i18n';
import { kidTourT } from '@/lib/kidTourStrings';
import { Mascot } from '@/components/Mascot';

export default function KidsSongsPage() {
  const { locale } = useLocale();
  const t = kidTourT(locale);
  return (
    <div className="mx-auto max-w-lg px-4 pb-10 pt-6 text-white">
      <h1 className="text-2xl font-extrabold">{t.songsTitle}</h1>
      <div className="mt-8 flex flex-col items-center rounded-3xl bg-[#1F3A8F] px-6 py-10 text-center">
        <div className="flex gap-2" aria-hidden="true">
          <Mascot who="lexo" pose="mutlu" size={84} />
          <Mascot who="lexa" pose="mutlu" size={84} />
        </div>
        <p className="mt-5 text-lg font-extrabold">{t.songsSoon}</p>
      </div>
    </div>
  );
}
