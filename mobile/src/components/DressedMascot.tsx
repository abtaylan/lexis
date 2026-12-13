// mobile/src/components/DressedMascot.tsx — Lexo/Lexa + giyilen parçalar (emoji katmanı). Konumlar boyuta oranlı.
import React from 'react';
import { Text, View } from 'react-native';
import { LexoLexaMascot } from '@/components/LexoLexaMascot';
import { itemById } from '@/lib/kidWardrobe';

type Props = { who: 'lexo' | 'lexa'; size: number; pose?: 'mutlu' | 'merhaba' | 'dusunuyor'; outfit?: Record<string, string> };

export function DressedMascot({ who, size, pose = 'mutlu', outfit }: Props) {
  const f = (slot: string) => itemById(outfit?.[slot])?.emoji;
  const put = (e: string | undefined, top: number, left: number, scale: number) =>
    e ? <Text style={{ position: 'absolute', top: size * top, left: size * left, fontSize: size * scale }}>{e}</Text> : null;
  return (
    <View style={{ width: size, height: size }}>
      <LexoLexaMascot who={who} pose={pose} size={size} />
      {put(f('hat'), -0.12, 0.3, 0.38)}
      {put(f('glasses'), 0.2, 0.3, 0.38)}
      {put(f('neck'), 0.6, 0.35, 0.3)}
      {put(f('extra'), 0.55, 0.72, 0.34)}
    </View>
  );
}
