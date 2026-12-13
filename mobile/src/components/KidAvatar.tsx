// mobile/src/components/KidAvatar.tsx — Lexo/Lexa İNSAN ORANLI karakter (SVG): küçük kafa, uzun gövde/kol/bacak.
// Giysi (top) ve ayakkabı (shoes) gövdeye SVG olarak çizilir; şapka/gözlük/boyun/eşya/evcil/arka plan emoji olup
// sabit çapa noktalarına (viewBox 200x340 birimi) oturur. Tüm koordinatlar tek yerde: ANCHOR.
import React from 'react';
import { Text, View } from 'react-native';
import Svg, { Circle, Ellipse, G, Line, Path, Polygon, Rect } from 'react-native-svg';
import { itemById } from '@/lib/kidWardrobe';

const OUT = '#2B2230';
const W = 200;
const H = 340;
const TOP_COLOR: Record<string, string> = { tshirt: '#EF5B5B', jacket: '#3B82F6', dress: '#F472B6', kimono: '#F1F5F9', vest: '#FBBF24', hoodie: '#8B5CF6', striped: '#FFFFFF', overalls: '#2563EB', tux: '#1F2937', sweater: '#FB923C', raincoat: '#FACC15', cape: '#EF4444' };
const SHOE: Record<string, [string, string, boolean]> = { sneaker: ['#EF4444', '#FFFFFF', false], boot: ['#8B5A2B', '#5C3A1A', true], hiking: ['#B7791F', '#3F2A0E', true], skate: ['#38BDF8', '#0C4A6E', false], sandal: ['#F59E0B', '#92400E', false], slipper: ['#F9A8D4', '#FFFFFF', false], roller: ['#A78BFA', '#4C1D95', true], rain: ['#FACC15', '#854D0E', true] };
// Emoji çapaları: [merkezX, merkezY, boyut] (viewBox birimi)
const ANCHOR = { extra: [166, 192, 46], pet: [30, 296, 52], bg: [100, 170, 230] } as const;


// ── SVG aksesuarlar (kafa/yüz/boyuna tam oturur) ─────────────────────────────────────────────
const star5 = (cx: number, cy: number, r: number) => Array.from({ length: 10 }, (_, i) => { const a = (Math.PI / 5) * i - Math.PI / 2; const rr = i % 2 ? r * 0.45 : r; return `${(cx + rr * Math.cos(a)).toFixed(1)},${(cy + rr * Math.sin(a)).toFixed(1)}`; }).join(' ');
function HatSvg({ id }: { id: string }) {
  const s = { stroke: OUT, strokeWidth: 3.5, strokeLinejoin: 'round' as const };
  switch (id) {
    case 'cap': return <G><Path d="M70 58 Q72 28 100 27 Q128 28 130 58 Z" fill="#EF4444" {...s} /><Path d="M112 56 Q150 50 148 62 L112 62 Z" fill="#B91C1C" {...s} /><Circle cx={100} cy={27} r={4} fill="#B91C1C" /></G>;
    case 'sunhat': return <G><Path d="M72 52 Q74 24 100 24 Q126 24 128 52 Z" fill="#F6D88A" {...s} /><Ellipse cx={100} cy={52} rx={48} ry={9} fill="#F0C65A" {...s} /><Rect x={74} y={42} width={52} height={8} fill="#EF4444" /></G>;
    case 'cowboy': return <G><Path d="M52 50 Q76 62 100 57 Q124 62 148 50 Q140 42 126 46 Q122 22 100 24 Q78 22 74 46 Q60 42 52 50 Z" fill="#9A6B3A" {...s} /><Path d="M76 44 Q100 50 124 44" stroke="#5C3A1A" strokeWidth={4} fill="none" /></G>;
    case 'grad': return <G><Path d="M80 46 L80 60 Q100 68 120 60 L120 46 Z" fill="#1F2937" {...s} /><Polygon points="58,38 100,22 142,38 100,54" fill="#111827" {...s} /><Path d="M100 38 L136 44 L136 62" stroke="#FACC15" strokeWidth={3.5} fill="none" /><Circle cx={136} cy={64} r={4} fill="#FACC15" /></G>;
    case 'top': return <G><Ellipse cx={100} cy={50} rx={42} ry={8} fill="#1F2937" {...s} /><Rect x={78} y={10} width={44} height={40} rx={4} fill="#1F2937" {...s} /><Rect x={78} y={38} width={44} height={9} fill="#DC2626" /></G>;
    case 'santa': return <G><Path d="M70 54 Q70 24 104 22 Q124 22 130 36 Q132 46 130 54 Z" fill="#DC2626" {...s} /><Rect x={64} y={46} width={72} height={13} rx={6.5} fill="#FFFFFF" {...s} /><Circle cx={132} cy={32} r={8} fill="#FFFFFF" {...s} /></G>;
    case 'crown': return <G><Path d="M70 56 L68 24 L86 40 L100 16 L114 40 L132 24 L130 56 Z" fill="#FACC15" {...s} /><Circle cx={100} cy={44} r={5} fill="#EF4444" /><Circle cx={80} cy={48} r={3.5} fill="#38BDF8" /><Circle cx={120} cy={48} r={3.5} fill="#38BDF8" /></G>;
    case 'helmet': return <G><Path d="M66 62 Q66 22 100 22 Q134 22 134 62 Z" fill="#6B7B3A" {...s} /><Rect x={66} y={52} width={68} height={9} fill="#4A5527" /><Polygon points={star5(100, 38, 9)} fill="#FACC15" /></G>;
    case 'beanie': return <G><Path d="M70 54 Q72 28 100 28 Q128 28 130 54 Z" fill="#3B82F6" {...s} /><Rect x={68} y={46} width={64} height={12} rx={6} fill="#1D4ED8" {...s} /><Circle cx={100} cy={24} r={8} fill="#FFFFFF" {...s} /></G>;
    case 'party': return <G><Path d="M82 54 L100 6 L118 54 Z" fill="#D946EF" {...s} /><Path d="M88 40 L112 40 M92 28 L108 28" stroke="#FACC15" strokeWidth={4} /><Circle cx={100} cy={6} r={6} fill="#FACC15" {...s} /></G>;
    case 'wizard': return <G><Path d="M78 52 L106 0 L124 52 Z" fill="#6D28D9" {...s} /><Ellipse cx={100} cy={52} rx={42} ry={8} fill="#5B21B6" {...s} /><Polygon points={star5(104, 30, 6)} fill="#FACC15" /></G>;
    case 'catears': return <G><Path d="M68 56 L72 22 L92 42 Z" fill="#FBBF24" {...s} /><Path d="M132 56 L128 22 L108 42 Z" fill="#FBBF24" {...s} /><Path d="M74 46 L76 32 L86 42 Z" fill="#F9A8C9" /><Path d="M126 46 L124 32 L114 42 Z" fill="#F9A8C9" /></G>;
    case 'headphones': return <G><Path d="M68 70 Q66 26 100 26 Q134 26 132 70" stroke="#374151" strokeWidth={7} fill="none" strokeLinecap="round" /><Rect x={60} y={62} width={14} height={26} rx={6} fill="#EF4444" {...s} /><Rect x={126} y={62} width={14} height={26} rx={6} fill="#EF4444" {...s} /></G>;
    case 'flowers': return <G>{[[76, 48, '#F472B6'], [88, 40, '#FACC15'], [100, 37, '#F472B6'], [112, 40, '#FACC15'], [124, 48, '#F472B6']].map(([x, y, c], i) => <G key={i}><Circle cx={x as number} cy={y as number} r={8} fill={c as string} {...s} strokeWidth={2.5} /><Circle cx={x as number} cy={y as number} r={3} fill="#FFFFFF" /></G>)}</G>;
    case 'pirate': return <G><Path d="M68 56 Q100 30 132 56 L132 62 Q100 44 68 62 Z" fill="#1F2937" {...s} /><Circle cx={100} cy={46} r={5} fill="#FFFFFF" /></G>;
    default: return null;
  }
}
function GlassesSvg({ id }: { id: string }) {
  const s = { stroke: OUT, strokeWidth: 3 };
  switch (id) {
    case 'shades': return <G><Rect x={76} y={63} width={22} height={13} rx={5} fill="#111827" {...s} /><Rect x={102} y={63} width={22} height={13} rx={5} fill="#111827" {...s} /><Line x1={98} y1={67} x2={102} y2={67} stroke={OUT} strokeWidth={3} /></G>;
    case 'glasses': return <G><Circle cx={89} cy={70} r={10} fill="rgba(190,225,255,0.4)" {...s} /><Circle cx={111} cy={70} r={10} fill="rgba(190,225,255,0.4)" {...s} /><Line x1={99} y1={69} x2={101} y2={69} stroke={OUT} strokeWidth={3} /></G>;
    case 'goggles': return <G><Line x1={66} y1={70} x2={134} y2={70} stroke="#F97316" strokeWidth={5} /><Circle cx={89} cy={70} r={11} fill="#7DD3FC" stroke="#F97316" strokeWidth={4.5} /><Circle cx={111} cy={70} r={11} fill="#7DD3FC" stroke="#F97316" strokeWidth={4.5} /></G>;
    case 'heart': return <G>{[89, 111].map((x) => <Path key={x} transform={`translate(${x} 69)`} d="M0 -2 C0 -9 -11 -9 -11 -1 C-11 5 0 10 0 12 C0 10 11 5 11 -1 C11 -9 0 -9 0 -2Z" fill="#F43F5E" {...s} />)}</G>;
    case 'star': return <G>{[89, 111].map((x) => <Polygon key={x} points={star5(x, 70, 12)} fill="#FACC15" {...s} />)}</G>;
    case 'monocle': return <G><Circle cx={111} cy={70} r={11} fill="rgba(190,225,255,0.4)" stroke="#CA8A04" strokeWidth={3.5} /><Path d="M111 81 Q118 100 112 118" stroke="#CA8A04" strokeWidth={2.5} fill="none" /></G>;
    default: return null;
  }
}
function NeckSvg({ id }: { id: string }) {
  const s = { stroke: OUT, strokeWidth: 3, strokeLinejoin: 'round' as const };
  switch (id) {
    case 'bow': return <G><Path d="M100 112 L80 102 L80 122 Z M100 112 L120 102 L120 122 Z" fill="#EF4444" {...s} /><Circle cx={100} cy={112} r={5} fill="#B91C1C" {...s} /></G>;
    case 'scarf': return <G><Rect x={78} y={102} width={44} height={13} rx={6.5} fill="#E11D48" {...s} /><Rect x={108} y={110} width={13} height={34} rx={4} fill="#E11D48" {...s} /><Path d="M108 124 L121 124 M108 132 L121 132" stroke="#FFFFFF" strokeWidth={3} /></G>;
    case 'ribbon': return <G><Path d="M100 114 L82 106 L82 124 Z M100 114 L118 106 L118 124 Z" fill="#FACC15" {...s} /><Circle cx={100} cy={114} r={4.5} fill="#CA8A04" {...s} /></G>;
    case 'beads': return <G>{[0, 1, 2, 3, 4, 5, 6].map((i) => { const a = Math.PI * (0.12 + i * 0.126); return <Circle key={i} cx={100 + 24 * Math.cos(a) * -1 + 0} cy={104 + 16 * Math.sin(a)} r={4.5} fill={i % 2 ? '#38BDF8' : '#F472B6'} {...s} strokeWidth={2} />; })}</G>;
    case 'medal': return <G><Path d="M84 104 L100 128 L116 104" stroke="#EF4444" strokeWidth={6} fill="none" /><Circle cx={100} cy={134} r={10} fill="#FACC15" {...s} /><Polygon points={star5(100, 134, 6)} fill="#CA8A04" /></G>;
    case 'tie': return <G><Rect x={90} y={104} width={20} height={9} rx={3} fill="#2563EB" {...s} /><Path d="M96 113 L104 113 L108 150 L100 158 L92 150 Z" fill="#2563EB" {...s} /></G>;
    case 'bandana': return <G><Path d="M76 102 L124 102 L100 136 Z" fill="#DC2626" {...s} /><Circle cx={92} cy={110} r={2.5} fill="#FFFFFF" /><Circle cx={108} cy={110} r={2.5} fill="#FFFFFF" /><Circle cx={100} cy={122} r={2.5} fill="#FFFFFF" /></G>;
    case 'lei': return <G>{[0, 1, 2, 3, 4, 5].map((i) => { const a = Math.PI * (0.1 + i * 0.16); return <Circle key={i} cx={100 - 26 * Math.cos(a)} cy={106 + 18 * Math.sin(a)} r={6} fill={['#F472B6', '#FACC15', '#FB923C'][i % 3]} {...s} strokeWidth={2} />; })}</G>;
    default: return null;
  }
}

export function KidAvatar({ who, height, outfit }: { who: 'lexo' | 'lexa'; height: number; outfit?: Record<string, string> }) {
  const body = who === 'lexo' ? '#7A5BDB' : '#2FB5A0';
  const light = who === 'lexo' ? '#A58BF0' : '#96E8DA';
  const ant = who === 'lexo' ? '#FFB020' : '#FF5FA2';
  const k = height / H;
  const width = W * k;
  const id = (slot: string) => outfit?.[slot];
  const top = id('top');
  const shoe = id('shoes') ? SHOE[id('shoes') as string] : undefined;
  const em = (slot: 'extra' | 'pet' | 'bg', op = 1) => {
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
        {top === 'cape' ? <Path d="M72 114 L128 114 L150 250 Q100 266 50 250 Z" fill="#EF4444" stroke={OUT} strokeWidth={4} strokeLinejoin="round" /> : null}
        <Rect x={68} y={108} width={64} height={104} rx={26} fill={body} stroke={OUT} strokeWidth={4} />
        <Ellipse cx={100} cy={168} rx={23} ry={36} fill={light} />
        {[38, 162].map((cx) => <Circle key={`h${cx}`} cx={cx} cy={198} r={11} fill={body} stroke={OUT} strokeWidth={4} />)}
        {top && top !== 'cape' && TOP_COLOR[top] ? (top === 'dress' ? (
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
            {top === 'hoodie' ? <><Rect x={84} y={170} width={32} height={18} rx={6} fill="#7C3AED" stroke={OUT} strokeWidth={3} /><Path d="M84 114 Q100 130 116 114" stroke={OUT} strokeWidth={3} fill="none" /></> : null}
            {top === 'striped' ? <>{[124, 140, 156, 172, 188].map((yy) => <Rect key={yy} x={67} y={yy} width={66} height={7} fill="#3B82F6" />)}</> : null}
            {top === 'overalls' ? <><Rect x={78} y={150} width={44} height={46} rx={8} fill="#2563EB" stroke={OUT} strokeWidth={3} /><Circle cx={84} cy={150} r={3.5} fill="#FACC15" /><Circle cx={116} cy={150} r={3.5} fill="#FACC15" /></> : null}
            {top === 'tux' ? <><Path d="M100 114 L84 150 L100 190 L116 150 Z" fill="#FFFFFF" stroke={OUT} strokeWidth={3} /><Path d="M92 126 L108 126 L100 134 Z" fill="#EF4444" /></> : null}
            {top === 'sweater' ? <><Rect x={67} y={176} width={66} height={10} rx={4} fill="#EA580C" /><Path d="M80 140 L120 140 M80 156 L120 156" stroke="#EA580C" strokeWidth={3} /></> : null}
            {top === 'raincoat' ? <><Line x1={100} y1={116} x2={100} y2={194} stroke={OUT} strokeWidth={3} /><Circle cx={92} cy={150} r={3} fill="#92400E" /><Circle cx={92} cy={170} r={3} fill="#92400E" /></> : null}
            {top === 'vest' ? <><Rect x={67} y={150} width={66} height={8} fill="#FFFFFF" opacity={0.8} /><Rect x={67} y={168} width={66} height={8} fill="#FFFFFF" opacity={0.8} /></> : null}
          </G>
        )) : null}
        <Rect x={92} y={98} width={16} height={14} rx={6} fill={body} stroke={OUT} strokeWidth={3.5} />
        {id('neck') ? <NeckSvg id={id('neck') as string} /> : null}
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
        {id('glasses') ? <GlassesSvg id={id('glasses') as string} /> : null}
        {id('hat') ? <HatSvg id={id('hat') as string} /> : null}
      </Svg>
      {em('extra')}
      {em('pet')}
    </View>
  );
}
