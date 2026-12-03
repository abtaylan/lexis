// src/components/LexoMascot.tsx — Lexo & Lexa serisinin karakteri Lexo'nun
// ruh haline göre görseli (web/src/components/layout/LexoMascot.tsx ile aynı).
import React from 'react';
import { Image } from 'react-native';
import type { MascotMood } from './Mascot';

const IMAGES: Record<MascotMood, number> = {
  idle: require('../../assets/lexo/lexo-idle.png'),
  happy: require('../../assets/lexo/lexo-happy.png'),
  sad: require('../../assets/lexo/lexo-sad.png'),
  celebrate: require('../../assets/lexo/lexo-celebrate.png'),
};

export function LexoMascot({ mood = 'idle', size = 48 }: { mood?: MascotMood; size?: number }) {
  return <Image source={IMAGES[mood]} style={{ width: size, height: size }} resizeMode="contain" />;
}
