// mobile/src/components/DressedMascot.tsx — Lexo/Lexa (insan oranlı SVG karakter) + giyilen parçalar.
// size = eski görsel genişliği gibi düşünülür; yükseklik size*1.45 (karakter uzun).
import React from 'react';
import { KidAvatar } from '@/components/KidAvatar';

type Props = { who: 'lexo' | 'lexa'; size: number; pose?: 'mutlu' | 'merhaba' | 'dusunuyor'; outfit?: Record<string, string> };

export function DressedMascot({ who, size, outfit }: Props) {
  return <KidAvatar who={who} height={Math.round(size * 1.45)} outfit={outfit} />;
}
