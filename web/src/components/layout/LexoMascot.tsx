// components/layout/LexoMascot.tsx — Lexo & Lexa serisinin karakteri Lexo'nun
// (şeffaf PNG, çizgi film motorundan render edildi) ruh haline göre görseli.
// Dashboard karşılama kartında eski mavi maskotun yerine kullanılır.
/* eslint-disable @next/next/no-img-element */
import type { MascotMood } from './Mascot';

export function LexoMascot({ mood = 'idle', size = 52, className }: { mood?: MascotMood; size?: number; className?: string }) {
  return (
    <img
      src={`/images/lexo/lexo-${mood}.png`}
      alt="Lexo"
      width={size}
      height={size}
      className={className}
      style={{ objectFit: 'contain' }}
      draggable={false}
    />
  );
}
