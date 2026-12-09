// components/wordlab/WLIcons.tsx — Kelime Atölyesi ikon seti (10 Aralık 2026). ÖZGÜN çizimler (Lexo/Lexa çizgi diliyle: kalın koyu kontur, yuvarlak formlar).
// Mobil karşılığı: mobile/src/components/wordlab/WLIcons.tsx (aynı çizimler, react-native-svg). Tek renk ikonlar `color` alır; GhostMascot/WLGhostIcon kendi renginde.
import React from 'react';

type IconProps = { color?: string; size?: number; className?: string };
const INK = '#2B2233';

/** Küçük, sevimli hayalet karakter — Lexo ailesinden (anten, kalın kontur, allık). Özgün tasarım. */
export function GhostMascot({ size = 48, className }: { size?: number; className?: string }) {
  return (
    <svg width={className ? undefined : size} height={className ? undefined : Math.round(size * 1.1)} className={className} viewBox="0 0 100 110" fill="none">
      <path d="M50 17 Q53 10 50 7" stroke={INK} strokeWidth={3} strokeLinecap="round" />
      <circle cx={50} cy={6} r={5} fill="#FBBF24" stroke={INK} strokeWidth={2.5} />
      <ellipse cx={13} cy={66} rx={8} ry={5.5} transform="rotate(-25 13 66)" fill="#DDE3FF" stroke={INK} strokeWidth={3} />
      <ellipse cx={87} cy={58} rx={8} ry={5.5} transform="rotate(35 87 58)" fill="#DDE3FF" stroke={INK} strokeWidth={3} />
      <path d="M16 90 V52 C16 29 32 17 50 17 C68 17 84 29 84 52 V90 Q75.5 105 67 90 Q58.5 105 50 90 Q41.5 105 33 90 Q24.5 105 16 90 Z" fill="#E8ECFF" stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />
      <ellipse cx={50} cy={70} rx={22} ry={15} fill="#FFFFFF" opacity={0.85} />
      <circle cx={38} cy={46} r={9.5} fill="#FFFFFF" stroke={INK} strokeWidth={3} />
      <circle cx={62} cy={46} r={9.5} fill="#FFFFFF" stroke={INK} strokeWidth={3} />
      <circle cx={39.5} cy={47.5} r={4.6} fill={INK} />
      <circle cx={63.5} cy={47.5} r={4.6} fill={INK} />
      <circle cx={41} cy={45.5} r={1.6} fill="#FFFFFF" />
      <circle cx={65} cy={45.5} r={1.6} fill="#FFFFFF" />
      <ellipse cx={27} cy={61} rx={6} ry={3.6} fill="#F9A8D4" opacity={0.75} />
      <ellipse cx={73} cy={61} rx={6} ry={3.6} fill="#F9A8D4" opacity={0.75} />
      <path d="M43 61 Q50 70 57 61 Z" fill="#3B1D3F" stroke={INK} strokeWidth={2} strokeLinejoin="round" />
    </svg>
  );
}

const S = { strokeWidth: 1.9, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, fill: 'none' };

/** Lexo'ya Öğret — antenli yuvarlak kafa + parıltı */
export function WLTeachIcon({ color = 'currentColor', size = 24, className }: IconProps) {
  return (
    <svg width={className ? undefined : size} height={className ? undefined : size} className={className} viewBox="0 0 24 24" stroke={color} {...S}>
      <path d="M12 7V4.6" />
      <circle cx={12} cy={3.6} r={1.2} fill={color} />
      <circle cx={11} cy={14} r={6.6} />
      <circle cx={8.6} cy={13} r={0.9} fill={color} />
      <circle cx={13.4} cy={13} r={0.9} fill={color} />
      <path d="M9.2 16.2 Q11 17.8 12.8 16.2" />
      <path d="M20 5.2 V8.2 M18.5 6.7 H21.5" />
    </svg>
  );
}

/** Karıştırma Haritası — düğümler ve bağlantılar */
export function WLMapIcon({ color = 'currentColor', size = 24, className }: IconProps) {
  return (
    <svg width={className ? undefined : size} height={className ? undefined : size} className={className} viewBox="0 0 24 24" stroke={color} {...S}>
      <path d="M6.8 7.2 L16.6 8.6 M6.2 8.4 L10.8 17 M17.4 10.2 L13.2 17" />
      <circle cx={5.2} cy={6.4} r={2.4} />
      <circle cx={18.6} cy={8.6} r={2.4} />
      <circle cx={12} cy={18.2} r={2.4} />
    </svg>
  );
}

/** Hayalet Düello — karakterin kendisi (renk almaz) */
export function WLGhostIcon({ size = 24, className }: IconProps) {
  return <GhostMascot size={size} className={className} />;
}

/** Haftalık Radyo — anten, kadran, hoparlör */
export function WLRadioIcon({ color = 'currentColor', size = 24, className }: IconProps) {
  return (
    <svg width={className ? undefined : size} height={className ? undefined : size} className={className} viewBox="0 0 24 24" stroke={color} {...S}>
      <path d="M8 8.6 L16.4 3.6" />
      <rect x={3} y={8.6} width={18} height={11.6} rx={3.2} />
      <circle cx={15.4} cy={14.4} r={2.6} />
      <path d="M6.4 12.6 H9.6 M6.4 15.2 H9.6 M6.4 17.6 H9.6" />
    </svg>
  );
}

/** Hata Kartı — kart + çarpı + paylaş oku */
export function WLCardIcon({ color = 'currentColor', size = 24, className }: IconProps) {
  return (
    <svg width={className ? undefined : size} height={className ? undefined : size} className={className} viewBox="0 0 24 24" stroke={color} {...S}>
      <rect x={3} y={4.6} width={18} height={14.8} rx={3.2} />
      <path d="M7.4 9.2 L10.4 12.2 M10.4 9.2 L7.4 12.2" />
      <path d="M7.4 16 H11" />
      <path d="M14.4 16.4 L18 12.8 M18 12.8 H15.6 M18 12.8 V15.2" />
    </svg>
  );
}

/** Ana başlık: Kelime Atölyesi — şişe + kıvılcım */
export function WLGroupIcon({ color = 'currentColor', size = 24, className }: IconProps) {
  return (
    <svg width={className ? undefined : size} height={className ? undefined : size} className={className} viewBox="0 0 24 24" stroke={color} {...S}>
      <path d="M9.4 3 H14.6 M10.4 3 V9.4 L5.2 18.2 A2 2 0 0 0 6.9 21.2 H17.1 A2 2 0 0 0 18.8 18.2 L13.6 9.4 V3" />
      <path d="M7.6 15 H16.4" />
      <circle cx={10.6} cy={17.8} r={0.8} fill={color} />
      <circle cx={14} cy={18.4} r={0.6} fill={color} />
      <path d="M19.2 4.2 V7 M17.8 5.6 H20.6" />
    </svg>
  );
}
