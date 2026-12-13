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
      {f('bg') ? <Text style={{ position: 'absolute', top: size * 0.02, left: size * 0.05, fontSize: size * 0.9, opacity: 0.35 }}>{f('bg')}</Text> : null}
      <LexoLexaMascot who={who} pose={pose} size={size} />
      {put(f('top'), 0.5, 0.33, 0.36)}
      {put(f('shoes'), 0.84, 0.3, 0.3)}
      {put(f('pet'), 0.68, -0.08, 0.34)}
      {put(f('hat'), -0.12, 0.3, 0.38)}
      {put(f('glasses'), 0.2, 0.3, 0.38)}
      {put(f('neck'), 0.62, 0.38, 0.28)}
      {put(f('extra'), 0.55, 0.72, 0.34)}
    </View>
  );
}
