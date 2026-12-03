// src/components/Mascot.tsx — Lexo & Lexa maskot görselleri (assets/mascots/*.png).
// Metro static require ister, bu yüzden harita elle yazıldı.
// Pozlar: merhaba | mutlu | saskin | uykulu | bekliyor | dusunuyor
import React from 'react';
import { Image, type ImageStyle, type StyleProp } from 'react-native';

export type MascotWho = 'lexo' | 'lexa';
export type MascotPose = 'merhaba' | 'mutlu' | 'saskin' | 'uykulu' | 'bekliyor' | 'dusunuyor';

const SRC = {
  'lexo-merhaba': require('../../assets/mascots/lexo-merhaba.png'),
  'lexo-mutlu': require('../../assets/mascots/lexo-mutlu.png'),
  'lexo-saskin': require('../../assets/mascots/lexo-saskin.png'),
  'lexo-uykulu': require('../../assets/mascots/lexo-uykulu.png'),
  'lexo-bekliyor': require('../../assets/mascots/lexo-bekliyor.png'),
  'lexo-dusunuyor': require('../../assets/mascots/lexo-dusunuyor.png'),
  'lexa-merhaba': require('../../assets/mascots/lexa-merhaba.png'),
  'lexa-mutlu': require('../../assets/mascots/lexa-mutlu.png'),
  'lexa-saskin': require('../../assets/mascots/lexa-saskin.png'),
  'lexa-uykulu': require('../../assets/mascots/lexa-uykulu.png'),
  'lexa-bekliyor': require('../../assets/mascots/lexa-bekliyor.png'),
  'lexa-dusunuyor': require('../../assets/mascots/lexa-dusunuyor.png'),
} as const;

export function LexoLexaMascot({ who, pose = 'merhaba', size = 96, style }: { who: MascotWho; pose?: MascotPose; size?: number; style?: StyleProp<ImageStyle> }) {
  return <Image source={SRC[`${who}-${pose}` as keyof typeof SRC]} style={[{ width: size, height: Math.round(size * 1.09) }, style]} resizeMode="contain" />;
}

/** ActionTile'ın beklediği ikon-bileşeni imzası (color/size yok sayılır). */
export function LexoTileIcon({ size }: { color?: string; size?: number }) {
  return <LexoLexaMascot who="lexo" pose="merhaba" size={(size ?? 22) + 6} />;
}
