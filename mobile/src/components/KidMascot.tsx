// mobile/src/components/KidMascot.tsx — Çocuk modunda her yerde GİYDİRİLMİŞ Lexo/Lexa (insan oranlı SVG). LexoLexaMascot (yuvarlak PNG) yerine
// kullanılır; giyilen parçalar kidWardrobe'dan okunur. size ≈ eski görsel genişliği; yükseklik size*1.45. pose yok sayılır (uyumluluk için kabul edilir).
import React from 'react';
import { useWardrobe } from '@/lib/kidWardrobe';
import { DressedMascot } from '@/components/DressedMascot';
import type { MascotPose, MascotWho } from '@/components/LexoLexaMascot';

export function KidMascot({ who, size = 56 }: { who: MascotWho; size?: number; pose?: MascotPose; style?: unknown }) {
  const { outfits } = useWardrobe();
  return <DressedMascot who={who} size={size} outfit={outfits[who]} />;
}
