// mobile/src/components/KidAvatar.tsx — Lexo/Lexa İNSAN ORANLI karakter (SVG): küçük kafa, uzun gövde/kol/bacak.
// Giysi (top) ve ayakkabı (shoes) gövdeye SVG olarak çizilir; şapka/gözlük/boyun/eşya/evcil/arka plan emoji olup
// sabit çapa noktalarına (viewBox 200x340 birimi) oturur. Tüm koordinatlar tek yerde: ANCHOR.
import React from 'react';
import { Text, View } from 'react-native';
import Svg, { Circle, Ellipse, G, Line, Path, Rect } from 'react-native-svg';
import { itemById } from '@/lib/kidWardrobe';

const OUT = '#2B2230';
const W = 200;
const H = 340;
const TOP_COLOR: Record<string, string> = { tshirt: '#EF5B5B', jacket: '#3B82F6', dress: '#F472B6', kimono: '#F1F5F9', vest: '#FBBF24' };
const SHOE: Record<string, [string, string, boolean]> = { sneaker: ['#EF4444', '#FFFFFF', false], boot: ['#8B5A2B', '#5C3A1A', true], hiking: ['#B7791F', '#3F2A0E', true], skate: ['#38BDF8', '#0C4A6E', false] };
// Emoji çapaları: [merkezX, merkezY, boyut] (viewBox birimi)
const ANCHOR = { hat: [100, 41, 54], glasses: [100, 73, 50], neck: [100, 111, 30], extra: [166, 192, 46], pet: [30, 296, 52], bg: [100, 170, 230] } as const;

export function KidAvatar({ who, height, outfit }: { who: 'lexo' | 'lexa'; height: number; outfit?: Record<string, string> }) {
  const body = who === 'lexo' ? '#7A5BDB' : '#2FB5A0';
  const light = who === 'lexo' ? '#A58BF0' : '#96E8DA';
  const ant = who === 'lexo' ? '#FFB020' : '#FF5FA2';
  const k = height / H;
  const width = W * k;
  const id = (slot: string) => outfit?.[slot];
  const top = id('top');
  const shoe = id('shoes') ? SHOE[id('shoes') as string] : undefined;
  const em = (slot: 'hat' | 'glasses' | 'neck' | 'extra' | 'pet' | 'bg', op = 1) => {
    const e = itemById(id(slot))?.emoji;
    if (!e) return null;
    const [cx, cy, sz] = ANCHOR[slot];
    const box = sz * k * 1.3;
    return (
      <View key={slot} pointerEvents="none" style={{ position: 'absolute', left: cx * k - box / 2, top: cy * k - box / 2, width: box, height: box, alignItems: 'center', justifyContent: 'center', opacity: op }}>
        <Text style={{ fontSize: sz * k * 0.9, lineHeight: sz * k * 1.15, includeFontPadding: false, textAlign: 'center' }}>{e}</Text>
      </View>
    );
  };
  return (
    <View style={{ width, height }}>
      {em('bg', 0.35)}
      <Svg width={width} height={height} viewBox={`0 0 ${W} ${H}`}>
        {[[72, 124, 38, 196], [128, 124, 162, 196]].map(([x1, y1, x2, y2], i) => (
          <G key={`a${i}`}>
            <Line x1={x1} y1={y1} x2={x2} y2={y2} stroke={OUT} strokeWidth={22} strokeLinecap="round" />
            <Line x1={x1} y1={y1} x2={x2} y2={y2} stroke={body} strokeWidth={14} strokeLinecap="round" />
          </G>
        ))}
        {[[87, 85], [113, 115]].map(([x1, x2], i) => (
          <G key={`l${i}`}>
            <Line x1={x1} y1={206} x2={x2} y2={292} stroke={OUT} strokeWidth={24} strokeLinecap="round" />
            <Line x1={x1} y1={206} x2={x2} y2={292} stroke={body} strokeWidth={16} strokeLinecap="round" />
          </G>
        ))}
        {[80, 120].map((cx) => <Ellipse key={`f${cx}`} cx={cx} cy={301} rx={19} ry={10} fill={body} stroke={OUT} strokeWidth={4} />)}
        {shoe && [[80, 85], [120, 115]].map(([cx, lx]) => (
          <G key={`s${cx}`}>
            {shoe[2] ? <Rect x={lx - 11} y={268} width={22} height={26} rx={6} fill={shoe[0]} stroke={OUT} strokeWidth={3.5} /> : null}
            <Ellipse cx={cx} cy={301} rx={21} ry={11} fill={shoe[0]} stroke={OUT} strokeWidth={3.5} />
            <Rect x={cx - 21} y={305} width={42} height={5} rx={2.5} fill={shoe[1]} stroke={OUT} strokeWidth={2} />
          </G>
        ))}
        <Rect x={68} y={108} width={64} height={104} rx={26} fill={body} stroke={OUT} strokeWidth={4} />
        <Ellipse cx={100} cy={168} rx={23} ry={36} fill={light} />
        {[38, 162].map((cx) => <Circle key={`h${cx}`} cx={cx} cy={198} r={11} fill={body} stroke={OUT} strokeWidth={4} />)}
        {top && TOP_COLOR[top] ? (top === 'dress' ? (
          <G>
            <Path d="M71 124 Q100 112 129 124 L142 236 Q100 250 58 236 Z" fill={TOP_COLOR[top]} stroke={OUT} strokeWidth={4} strokeLinejoin="round" />
            <Path d="M72 150 Q100 160 128 150" stroke="#FFFFFF" strokeWidth={4} fill="none" opacity={0.7} />
          </G>
        ) : (
          <G>
            <Rect x={67} y={112} width={66} height={top === 'jacket' ? 84 : 70} rx={18} fill={TOP_COLOR[top]} stroke={OUT} strokeWidth={4} />
            {[66, 134].map((sx) => <Circle key={`m${sx}`} cx={sx} cy={124} r={13} fill={TOP_COLOR[top]} stroke={OUT} strokeWidth={4} />)}
            {top === 'jacket' ? <><Line x1={100} y1={116} x2={100} y2={194} stroke={OUT} strokeWidth={3} /><Circle cx={100} cy={150} r={3} fill="#FFFFFF" /></> : null}
            {top === 'kimono' ? <><Rect x={67} y={160} width={66} height={12} fill="#1F2937" stroke={OUT} strokeWidth={3} /><Path d="M86 114 L112 160" stroke={OUT} strokeWidth={3} /></> : null}
            {top === 'vest' ? <><Rect x={67} y={150} width={66} height={8} fill="#FFFFFF" opacity={0.8} /><Rect x={67} y={168} width={66} height={8} fill="#FFFFFF" opacity={0.8} /></> : null}
          </G>
        )) : null}
        <Rect x={92} y={98} width={16} height={14} rx={6} fill={body} stroke={OUT} strokeWidth={3.5} />
        <Line x1={100} y1={42} x2={100} y2={24} stroke="#2B2A55" strokeWidth={3.5} strokeLinecap="round" />
        <Circle cx={100} cy={19} r={8} fill={ant} stroke={OUT} strokeWidth={3.5} />
        <Ellipse cx={100} cy={72} rx={33} ry={31} fill={body} stroke={OUT} strokeWidth={4} />
        <Ellipse cx={100} cy={80} rx={22} ry={17} fill={light} />
        <Path d="M84 70 Q90 62 96 70 M104 70 Q110 62 116 70" stroke="#2B2A55" strokeWidth={3.5} fill="none" strokeLinecap="round" />
        <Ellipse cx={100} cy={85} rx={7} ry={5.5} fill="#4A1D3F" />
        <Ellipse cx={100} cy={87.5} rx={4} ry={2.4} fill="#F4739B" />
        <Ellipse cx={80} cy={79} rx={5.5} ry={3.8} fill="#F9A8C9" opacity={0.75} />
        <Ellipse cx={120} cy={79} rx={5.5} ry={3.8} fill="#F9A8C9" opacity={0.75} />
        {who === 'lexa' ? (
          <G>
            <Path d="M100 48 L78 36 Q70 44 78 56 Z M100 48 L122 36 Q130 44 122 56 Z" fill="#FF5FA2" stroke={OUT} strokeWidth={3.5} strokeLinejoin="round" />
            <Circle cx={100} cy={48} r={6} fill="#E0457B" stroke={OUT} strokeWidth={3} />
          </G>
        ) : null}
      </Svg>
      {em('glasses')}
      {em('neck')}
      {em('hat')}
      {em('extra')}
      {em('pet')}
    </View>
  );
}
