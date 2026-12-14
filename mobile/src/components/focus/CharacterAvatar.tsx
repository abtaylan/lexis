// Karakterim — mobil 2D (SVG) karakter. Web'deki 3D karakterle aynı CharacterConfig'i kullanır (lib/character.ts).
// AvatarShape 100x120 koordinatında çizer; oda görünümü onu <G> içinde ölçekleyip yerleştirir.
import React from 'react';
import Svg, { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';
import { HAIR, SKIN, TOP, resolveConfig } from '@/lib/character';

const hex = (n: number) => '#' + n.toString(16).padStart(6, '0');
const shade = (n: number, k: number) => {
  const r = Math.round(((n >> 16) & 255) * k), g = Math.round(((n >> 8) & 255) * k), b = Math.round((n & 255) * k);
  return `rgb(${r},${g},${b})`;
};

export function AvatarShape({ name, outfit, state = 'focus' }: { name: string; outfit?: unknown; state?: 'focus' | 'break' }) {
  const cfg = resolveConfig(name, outfit);
  const skin = hex(SKIN[+cfg.skin % SKIN.length]);
  const hairN = HAIR[+cfg.hairColor % HAIR.length];
  const hair = hex(hairN);
  const topN = TOP[+cfg.topColor % TOP.length];
  const top = hex(topN);
  const dark = shade(topN, 0.62);
  const jacketLike = cfg.topStyle === 'jacket' || cfg.topStyle === 'vest';
  const body = jacketLike ? dark : top;
  const sleeve = cfg.topStyle === 'vest' ? '#F1F5F9' : body;
  const hatOn = cfg.hat !== 'none';
  const closed = state === 'break';
  return (
    <G>
      {/* arka saç */}
      {cfg.hairStyle === 'long' && <Rect x={25} y={22} width={50} height={44} rx={22} fill={hair} />}
      {cfg.hairStyle === 'twin' && <Rect x={42} y={28} width={16} height={46} rx={8} fill={hair} />}
      {/* gövde + kollar */}
      <Rect x={14} y={70} width={72} height={50} rx={24} fill={body} />
      <Rect x={6} y={74} width={18} height={40} rx={9} fill={sleeve} />
      <Rect x={76} y={74} width={18} height={40} rx={9} fill={sleeve} />
      {cfg.topStyle === 'hoodie' && <Path d="M30 72 Q50 92 70 72 L66 70 Q50 82 34 70 Z" fill={dark} />}
      {cfg.topStyle === 'sweater' && <Rect x={34} y={68} width={32} height={8} rx={4} fill={dark} />}
      {jacketLike && <Path d="M50 74 L50 118" stroke="#F1F5F9" strokeWidth={9} />}
      {cfg.topStyle === 'jacket' && <Path d="M50 74 L38 96 M50 74 L62 96" stroke={shade(topN, 0.45)} strokeWidth={5} strokeLinecap="round" />}
      {/* boyun + kulaklar */}
      <Rect x={43} y={62} width={14} height={12} rx={5} fill={skin} />
      <Circle cx={22} cy={44} r={5} fill={skin} />
      <Circle cx={78} cy={44} r={5} fill={skin} />
      {/* kafa */}
      <Ellipse cx={50} cy={40} rx={28} ry={29} fill={skin} />
      {/* ön saç */}
      {!hatOn && cfg.hairStyle !== 'bald' && (
        <Path d="M22 38 Q22 10 50 10 Q78 10 78 38 Q70 24 50 24 Q30 24 22 38 Z" fill={hair} />
      )}
      {cfg.hairStyle === 'bun' && <Circle cx={50} cy={hatOn ? 12 : 6} r={9} fill={hair} />}
      {cfg.hairStyle === 'curly' && [28, 38, 50, 62, 72].map((x, i) => <Circle key={x} cx={x} cy={i % 2 ? 15 : 18} r={9} fill={hair} />)}
      {/* yüz */}
      {closed ? (
        <G>
          <Path d="M36 42 Q41 45 46 42" stroke="#111827" strokeWidth={2} fill="none" strokeLinecap="round" />
          <Path d="M54 42 Q59 45 64 42" stroke="#111827" strokeWidth={2} fill="none" strokeLinecap="round" />
        </G>
      ) : (
        <G>
          <Ellipse cx={41} cy={42} rx={3} ry={4} fill="#111827" />
          <Ellipse cx={59} cy={42} rx={3} ry={4} fill="#111827" />
          <Circle cx={42} cy={40.5} r={1} fill="#fff" />
          <Circle cx={60} cy={40.5} r={1} fill="#fff" />
        </G>
      )}
      <Circle cx={33} cy={51} r={4} fill="#FF9AA8" opacity={0.5} />
      <Circle cx={67} cy={51} r={4} fill="#FF9AA8" opacity={0.5} />
      <Path d="M44 54 Q50 59 56 54" stroke="#7C2D12" strokeWidth={2} fill="none" strokeLinecap="round" />
      {/* gözlük */}
      {cfg.glasses === 'round' && <G stroke="#1F2937" strokeWidth={1.8} fill="none"><Circle cx={41} cy={42} r={8} /><Circle cx={59} cy={42} r={8} /><Path d="M49 42 L51 42" /></G>}
      {cfg.glasses === 'square' && <G stroke="#1F2937" strokeWidth={1.8} fill="none"><Rect x={32} y={36} width={17} height={13} rx={2} /><Rect x={51} y={36} width={17} height={13} rx={2} /><Path d="M49 41 L51 41" /></G>}
      {cfg.glasses === 'shades' && <G><Circle cx={41} cy={42} r={8.5} fill="#1F2937" opacity={0.9} /><Circle cx={59} cy={42} r={8.5} fill="#1F2937" opacity={0.9} /><Path d="M49 41 L51 41" stroke="#0B0F19" strokeWidth={2} /></G>}
      {/* şapka */}
      {cfg.hat === 'cap' && <G fill="#1F2A44"><Path d="M22 28 Q22 8 50 8 Q78 8 78 28 Z" /><Rect x={50} y={24} width={36} height={6} rx={3} /></G>}
      {cfg.hat === 'beanie' && <G><Path d="M22 30 Q22 6 50 6 Q78 6 78 30 Z" fill="#475569" /><Rect x={21} y={25} width={58} height={9} rx={4} fill="#334155" /></G>}
      {cfg.hat === 'sunhat' && <G fill="#C9B79A"><Ellipse cx={50} cy={24} rx={40} ry={7} /><Path d="M28 24 Q28 4 50 4 Q72 4 72 24 Z" /></G>}
      {cfg.hat === 'crown' && <G><Path d="M50 4 L90 14 L50 24 L10 14 Z" fill="#111827" /><Path d="M32 18 L32 28 Q50 34 68 28 L68 18 Z" fill="#111827" /><Path d="M84 15 L84 30" stroke="#D4A017" strokeWidth={2} /><Circle cx={84} cy={32} r={3} fill="#D4A017" /></G>}
      {/* kulaklık */}
      {cfg.ears === 'headphones' && <G><Path d="M20 42 Q20 8 50 8 Q80 8 80 42" stroke="#1F2937" strokeWidth={4} fill="none" /><Rect x={14} y={36} width={10} height={18} rx={5} fill="#1F2937" /><Rect x={76} y={36} width={10} height={18} rx={5} fill="#1F2937" /></G>}
      {cfg.ears === 'catears' && <G fill="#F8FAFC"><Ellipse cx={20} cy={52} rx={3} ry={4} /><Ellipse cx={80} cy={52} rx={3} ry={4} /><Rect x={19} y={53} width={2.5} height={8} rx={1.2} /><Rect x={78.5} y={53} width={2.5} height={8} rx={1.2} /></G>}
    </G>
  );
}

export function CharacterAvatar({ name, outfit, state, size = 96 }: { name: string; outfit?: unknown; state?: 'focus' | 'break'; size?: number }) {
  return (
    <Svg width={size} height={(size * 120) / 100} viewBox="0 0 100 120">
      <AvatarShape name={name} outfit={outfit} state={state} />
    </Svg>
  );
}
