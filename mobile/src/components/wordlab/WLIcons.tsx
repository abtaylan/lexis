// src/components/wordlab/WLIcons.tsx — Kelime Atölyesi ikon seti (10 Aralık 2026). ÖZGÜN çizimler (Lexo/Lexa çizgi diliyle: kalın koyu kontur, yuvarlak formlar).
// Web karşılığı: web/src/components/wordlab/WLIcons.tsx (aynı çizimler, düz svg). Tek renk ikonlar `color` alır; GhostMascot/WLGhostIcon kendi renginde.
import React from 'react';
import Svg, { Circle, Ellipse, Path, Rect } from 'react-native-svg';

type IconProps = { color?: string; size?: number };
const INK = '#2B2233';

/** Küçük, sevimli hayalet karakter — Lexo ailesinden (anten, kalın kontur, allık). Özgün tasarım. */
export function GhostMascot({ size = 48 }: { size?: number }) {
  return (
    <Svg width={size} height={Math.round(size * 1.1)} viewBox="0 0 100 110" fill="none">
      <Path d="M50 17 Q53 10 50 7" stroke={INK} strokeWidth={3} strokeLinecap="round" />
      <Circle cx={50} cy={6} r={5} fill="#FBBF24" stroke={INK} strokeWidth={2.5} />
      <Ellipse cx={13} cy={66} rx={8} ry={5.5} rotation={-25} origin="13, 66" fill="#DDE3FF" stroke={INK} strokeWidth={3} />
      <Ellipse cx={87} cy={58} rx={8} ry={5.5} rotation={35} origin="87, 58" fill="#DDE3FF" stroke={INK} strokeWidth={3} />
      <Path d="M16 90 V52 C16 29 32 17 50 17 C68 17 84 29 84 52 V90 Q75.5 105 67 90 Q58.5 105 50 90 Q41.5 105 33 90 Q24.5 105 16 90 Z" fill="#E8ECFF" stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />
      <Ellipse cx={50} cy={70} rx={22} ry={15} fill="#FFFFFF" opacity={0.85} />
      <Circle cx={38} cy={46} r={9.5} fill="#FFFFFF" stroke={INK} strokeWidth={3} />
      <Circle cx={62} cy={46} r={9.5} fill="#FFFFFF" stroke={INK} strokeWidth={3} />
      <Circle cx={39.5} cy={47.5} r={4.6} fill={INK} />
      <Circle cx={63.5} cy={47.5} r={4.6} fill={INK} />
      <Circle cx={41} cy={45.5} r={1.6} fill="#FFFFFF" />
      <Circle cx={65} cy={45.5} r={1.6} fill="#FFFFFF" />
      <Ellipse cx={27} cy={61} rx={6} ry={3.6} fill="#F9A8D4" opacity={0.75} />
      <Ellipse cx={73} cy={61} rx={6} ry={3.6} fill="#F9A8D4" opacity={0.75} />
      <Path d="M43 61 Q50 70 57 61 Z" fill="#3B1D3F" stroke={INK} strokeWidth={2} strokeLinejoin="round" />
    </Svg>
  );
}

const S = { strokeWidth: 1.9, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, fill: 'none' };

/** Lexo'ya Öğret — antenli yuvarlak kafa + parıltı */
export function WLTeachIcon({ color = '#2B2233', size = 24 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" stroke={color} {...S}>
      <Path d="M12 7V4.6" />
      <Circle cx={12} cy={3.6} r={1.2} fill={color} />
      <Circle cx={11} cy={14} r={6.6} />
      <Circle cx={8.6} cy={13} r={0.9} fill={color} />
      <Circle cx={13.4} cy={13} r={0.9} fill={color} />
      <Path d="M9.2 16.2 Q11 17.8 12.8 16.2" />
      <Path d="M20 5.2 V8.2 M18.5 6.7 H21.5" />
    </Svg>
  );
}

/** Karıştırma Haritası — düğümler ve bağlantılar */
export function WLMapIcon({ color = '#2B2233', size = 24 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" stroke={color} {...S}>
      <Path d="M6.8 7.2 L16.6 8.6 M6.2 8.4 L10.8 17 M17.4 10.2 L13.2 17" />
      <Circle cx={5.2} cy={6.4} r={2.4} />
      <Circle cx={18.6} cy={8.6} r={2.4} />
      <Circle cx={12} cy={18.2} r={2.4} />
    </Svg>
  );
}

/** Hayalet Düello — karakterin kendisi (renk almaz) */
export function WLGhostIcon({ size = 24 }: IconProps) {
  return <GhostMascot size={size} />;
}

/** Haftalık Radyo — anten, kadran, hoparlör */
export function WLRadioIcon({ color = '#2B2233', size = 24 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" stroke={color} {...S}>
      <Path d="M8 8.6 L16.4 3.6" />
      <Rect x={3} y={8.6} width={18} height={11.6} rx={3.2} />
      <Circle cx={15.4} cy={14.4} r={2.6} />
      <Path d="M6.4 12.6 H9.6 M6.4 15.2 H9.6 M6.4 17.6 H9.6" />
    </Svg>
  );
}

/** Hata Kartı — kart + çarpı + paylaş oku */
export function WLCardIcon({ color = '#2B2233', size = 24 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" stroke={color} {...S}>
      <Rect x={3} y={4.6} width={18} height={14.8} rx={3.2} />
      <Path d="M7.4 9.2 L10.4 12.2 M10.4 9.2 L7.4 12.2" />
      <Path d="M7.4 16 H11" />
      <Path d="M14.4 16.4 L18 12.8 M18 12.8 H15.6 M18 12.8 V15.2" />
    </Svg>
  );
}

/** Ana başlık: Kelime Atölyesi — şişe + kıvılcım */
export function WLGroupIcon({ color = '#2B2233', size = 24 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" stroke={color} {...S}>
      <Path d="M9.4 3 H14.6 M10.4 3 V9.4 L5.2 18.2 A2 2 0 0 0 6.9 21.2 H17.1 A2 2 0 0 0 18.8 18.2 L13.6 9.4 V3" />
      <Path d="M7.6 15 H16.4" />
      <Circle cx={10.6} cy={17.8} r={0.8} fill={color} />
      <Circle cx={14} cy={18.4} r={0.6} fill={color} />
      <Path d="M19.2 4.2 V7 M17.8 5.6 H20.6" />
    </Svg>
  );
}
