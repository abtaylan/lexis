'use client';
// web/src/components/KidAvatar.tsx — Lexo/Lexa İNSAN ORANLI karakter (SVG): küçük kafa, uzun gövde/kol/bacak.
// Giysi (top) ve ayakkabı (shoes) gövdeye SVG olarak çizilir; şapka/gözlük/boyun/eşya/evcil/arka plan emoji olup
// sabit çapa noktalarına (viewBox 200x340 birimi) oturur. Tüm koordinatlar tek yerde: ANCHOR.
import React from 'react';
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
    case 'cap': return <g><path d="M70 58 Q72 28 100 27 Q128 28 130 58 Z" fill="#EF4444" {...s} /><path d="M112 56 Q150 50 148 62 L112 62 Z" fill="#B91C1C" {...s} /><circle cx={100} cy={27} r={4} fill="#B91C1C" /></g>;
    case 'sunhat': return <g><path d="M72 52 Q74 24 100 24 Q126 24 128 52 Z" fill="#F6D88A" {...s} /><ellipse cx={100} cy={52} rx={48} ry={9} fill="#F0C65A" {...s} /><rect x={74} y={42} width={52} height={8} fill="#EF4444" /></g>;
    case 'cowboy': return <g><path d="M52 50 Q76 62 100 57 Q124 62 148 50 Q140 42 126 46 Q122 22 100 24 Q78 22 74 46 Q60 42 52 50 Z" fill="#9A6B3A" {...s} /><path d="M76 44 Q100 50 124 44" stroke="#5C3A1A" strokeWidth={4} fill="none" /></g>;
    case 'grad': return <g><path d="M80 46 L80 60 Q100 68 120 60 L120 46 Z" fill="#1F2937" {...s} /><polygon points="58,38 100,22 142,38 100,54" fill="#111827" {...s} /><path d="M100 38 L136 44 L136 62" stroke="#FACC15" strokeWidth={3.5} fill="none" /><circle cx={136} cy={64} r={4} fill="#FACC15" /></g>;
    case 'top': return <g><ellipse cx={100} cy={50} rx={42} ry={8} fill="#1F2937" {...s} /><rect x={78} y={10} width={44} height={40} rx={4} fill="#1F2937" {...s} /><rect x={78} y={38} width={44} height={9} fill="#DC2626" /></g>;
    case 'santa': return <g><path d="M70 54 Q70 24 104 22 Q124 22 130 36 Q132 46 130 54 Z" fill="#DC2626" {...s} /><rect x={64} y={46} width={72} height={13} rx={6.5} fill="#FFFFFF" {...s} /><circle cx={132} cy={32} r={8} fill="#FFFFFF" {...s} /></g>;
    case 'crown': return <g><path d="M70 56 L68 24 L86 40 L100 16 L114 40 L132 24 L130 56 Z" fill="#FACC15" {...s} /><circle cx={100} cy={44} r={5} fill="#EF4444" /><circle cx={80} cy={48} r={3.5} fill="#38BDF8" /><circle cx={120} cy={48} r={3.5} fill="#38BDF8" /></g>;
    case 'helmet': return <g><path d="M66 62 Q66 22 100 22 Q134 22 134 62 Z" fill="#6B7B3A" {...s} /><rect x={66} y={52} width={68} height={9} fill="#4A5527" /><polygon points={star5(100, 38, 9)} fill="#FACC15" /></g>;
    case 'beanie': return <g><path d="M70 54 Q72 28 100 28 Q128 28 130 54 Z" fill="#3B82F6" {...s} /><rect x={68} y={46} width={64} height={12} rx={6} fill="#1D4ED8" {...s} /><circle cx={100} cy={24} r={8} fill="#FFFFFF" {...s} /></g>;
    case 'party': return <g><path d="M82 54 L100 6 L118 54 Z" fill="#D946EF" {...s} /><path d="M88 40 L112 40 M92 28 L108 28" stroke="#FACC15" strokeWidth={4} /><circle cx={100} cy={6} r={6} fill="#FACC15" {...s} /></g>;
    case 'wizard': return <g><path d="M78 52 L106 0 L124 52 Z" fill="#6D28D9" {...s} /><ellipse cx={100} cy={52} rx={42} ry={8} fill="#5B21B6" {...s} /><polygon points={star5(104, 30, 6)} fill="#FACC15" /></g>;
    case 'catears': return <g><path d="M68 56 L72 22 L92 42 Z" fill="#FBBF24" {...s} /><path d="M132 56 L128 22 L108 42 Z" fill="#FBBF24" {...s} /><path d="M74 46 L76 32 L86 42 Z" fill="#F9A8C9" /><path d="M126 46 L124 32 L114 42 Z" fill="#F9A8C9" /></g>;
    case 'headphones': return <g><path d="M68 70 Q66 26 100 26 Q134 26 132 70" stroke="#374151" strokeWidth={7} fill="none" strokeLinecap="round" /><rect x={60} y={62} width={14} height={26} rx={6} fill="#EF4444" {...s} /><rect x={126} y={62} width={14} height={26} rx={6} fill="#EF4444" {...s} /></g>;
    case 'flowers': return <g>{[[76, 48, '#F472B6'], [88, 40, '#FACC15'], [100, 37, '#F472B6'], [112, 40, '#FACC15'], [124, 48, '#F472B6']].map(([x, y, c], i) => <g key={i}><circle cx={x as number} cy={y as number} r={8} fill={c as string} {...s} strokeWidth={2.5} /><circle cx={x as number} cy={y as number} r={3} fill="#FFFFFF" /></g>)}</g>;
    case 'pirate': return <g><path d="M68 56 Q100 30 132 56 L132 62 Q100 44 68 62 Z" fill="#1F2937" {...s} /><circle cx={100} cy={46} r={5} fill="#FFFFFF" /></g>;
    default: return null;
  }
}
function GlassesSvg({ id }: { id: string }) {
  const s = { stroke: OUT, strokeWidth: 3 };
  switch (id) {
    case 'shades': return <g><rect x={76} y={63} width={22} height={13} rx={5} fill="#111827" {...s} /><rect x={102} y={63} width={22} height={13} rx={5} fill="#111827" {...s} /><line x1={98} y1={67} x2={102} y2={67} stroke={OUT} strokeWidth={3} /></g>;
    case 'glasses': return <g><circle cx={89} cy={70} r={10} fill="rgba(190,225,255,0.4)" {...s} /><circle cx={111} cy={70} r={10} fill="rgba(190,225,255,0.4)" {...s} /><line x1={99} y1={69} x2={101} y2={69} stroke={OUT} strokeWidth={3} /></g>;
    case 'goggles': return <g><line x1={66} y1={70} x2={134} y2={70} stroke="#F97316" strokeWidth={5} /><circle cx={89} cy={70} r={11} fill="#7DD3FC" stroke="#F97316" strokeWidth={4.5} /><circle cx={111} cy={70} r={11} fill="#7DD3FC" stroke="#F97316" strokeWidth={4.5} /></g>;
    case 'heart': return <g>{[89, 111].map((x) => <path key={x} transform={`translate(${x} 69)`} d="M0 -2 C0 -9 -11 -9 -11 -1 C-11 5 0 10 0 12 C0 10 11 5 11 -1 C11 -9 0 -9 0 -2Z" fill="#F43F5E" {...s} />)}</g>;
    case 'star': return <g>{[89, 111].map((x) => <polygon key={x} points={star5(x, 70, 12)} fill="#FACC15" {...s} />)}</g>;
    case 'monocle': return <g><circle cx={111} cy={70} r={11} fill="rgba(190,225,255,0.4)" stroke="#CA8A04" strokeWidth={3.5} /><path d="M111 81 Q118 100 112 118" stroke="#CA8A04" strokeWidth={2.5} fill="none" /></g>;
    default: return null;
  }
}
function NeckSvg({ id }: { id: string }) {
  const s = { stroke: OUT, strokeWidth: 3, strokeLinejoin: 'round' as const };
  switch (id) {
    case 'bow': return <g><path d="M100 112 L80 102 L80 122 Z M100 112 L120 102 L120 122 Z" fill="#EF4444" {...s} /><circle cx={100} cy={112} r={5} fill="#B91C1C" {...s} /></g>;
    case 'scarf': return <g><rect x={78} y={102} width={44} height={13} rx={6.5} fill="#E11D48" {...s} /><rect x={108} y={110} width={13} height={34} rx={4} fill="#E11D48" {...s} /><path d="M108 124 L121 124 M108 132 L121 132" stroke="#FFFFFF" strokeWidth={3} /></g>;
    case 'ribbon': return <g><path d="M100 114 L82 106 L82 124 Z M100 114 L118 106 L118 124 Z" fill="#FACC15" {...s} /><circle cx={100} cy={114} r={4.5} fill="#CA8A04" {...s} /></g>;
    case 'beads': return <g>{[0, 1, 2, 3, 4, 5, 6].map((i) => { const a = Math.PI * (0.12 + i * 0.126); return <circle key={i} cx={100 + 24 * Math.cos(a) * -1 + 0} cy={104 + 16 * Math.sin(a)} r={4.5} fill={i % 2 ? '#38BDF8' : '#F472B6'} {...s} strokeWidth={2} />; })}</g>;
    case 'medal': return <g><path d="M84 104 L100 128 L116 104" stroke="#EF4444" strokeWidth={6} fill="none" /><circle cx={100} cy={134} r={10} fill="#FACC15" {...s} /><polygon points={star5(100, 134, 6)} fill="#CA8A04" /></g>;
    case 'tie': return <g><rect x={90} y={104} width={20} height={9} rx={3} fill="#2563EB" {...s} /><path d="M96 113 L104 113 L108 150 L100 158 L92 150 Z" fill="#2563EB" {...s} /></g>;
    case 'bandana': return <g><path d="M76 102 L124 102 L100 136 Z" fill="#DC2626" {...s} /><circle cx={92} cy={110} r={2.5} fill="#FFFFFF" /><circle cx={108} cy={110} r={2.5} fill="#FFFFFF" /><circle cx={100} cy={122} r={2.5} fill="#FFFFFF" /></g>;
    case 'lei': return <g>{[0, 1, 2, 3, 4, 5].map((i) => { const a = Math.PI * (0.1 + i * 0.16); return <circle key={i} cx={100 - 26 * Math.cos(a)} cy={106 + 18 * Math.sin(a)} r={6} fill={['#F472B6', '#FACC15', '#FB923C'][i % 3]} {...s} strokeWidth={2} />; })}</g>;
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
      <span key={slot} aria-hidden="true" style={{ position: 'absolute', left: cx * k - box / 2, top: cy * k - box / 2, width: box, height: box, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: op, pointerEvents: 'none', fontSize: sz * k * 0.9, lineHeight: 1 }}>{e}</span>
    );
  };
  return (
    <div style={{ position: 'relative', width, height }}>
      {em('bg', 0.35)}
      <svg width={width} height={height} viewBox={`0 0 ${W} ${H}`} role="img" aria-label={who}>
        {[[72, 124, 38, 196], [128, 124, 162, 196]].map(([x1, y1, x2, y2], i) => (
          <g key={`a${i}`}>
            <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={OUT} strokeWidth={22} strokeLinecap="round" />
            <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={body} strokeWidth={14} strokeLinecap="round" />
          </g>
        ))}
        {[[87, 85], [113, 115]].map(([x1, x2], i) => (
          <g key={`l${i}`}>
            <line x1={x1} y1={206} x2={x2} y2={292} stroke={OUT} strokeWidth={24} strokeLinecap="round" />
            <line x1={x1} y1={206} x2={x2} y2={292} stroke={body} strokeWidth={16} strokeLinecap="round" />
          </g>
        ))}
        {[80, 120].map((cx) => <ellipse key={`f${cx}`} cx={cx} cy={301} rx={19} ry={10} fill={body} stroke={OUT} strokeWidth={4} />)}
        {shoe && [[80, 85], [120, 115]].map(([cx, lx]) => (
          <g key={`s${cx}`}>
            {shoe[2] ? <rect x={lx - 11} y={268} width={22} height={26} rx={6} fill={shoe[0]} stroke={OUT} strokeWidth={3.5} /> : null}
            <ellipse cx={cx} cy={301} rx={21} ry={11} fill={shoe[0]} stroke={OUT} strokeWidth={3.5} />
            <rect x={cx - 21} y={305} width={42} height={5} rx={2.5} fill={shoe[1]} stroke={OUT} strokeWidth={2} />
          </g>
        ))}
        {top === 'cape' ? <path d="M72 114 L128 114 L150 250 Q100 266 50 250 Z" fill="#EF4444" stroke={OUT} strokeWidth={4} strokeLinejoin="round" /> : null}
        <rect x={68} y={108} width={64} height={104} rx={26} fill={body} stroke={OUT} strokeWidth={4} />
        <ellipse cx={100} cy={168} rx={23} ry={36} fill={light} />
        {[38, 162].map((cx) => <circle key={`h${cx}`} cx={cx} cy={198} r={11} fill={body} stroke={OUT} strokeWidth={4} />)}
        {top && top !== 'cape' && TOP_COLOR[top] ? (top === 'dress' ? (
          <g>
            <path d="M71 124 Q100 112 129 124 L142 236 Q100 250 58 236 Z" fill={TOP_COLOR[top]} stroke={OUT} strokeWidth={4} strokeLinejoin="round" />
            <path d="M72 150 Q100 160 128 150" stroke="#FFFFFF" strokeWidth={4} fill="none" opacity={0.7} />
          </g>
        ) : (
          <g>
            <rect x={67} y={112} width={66} height={top === 'jacket' ? 84 : 70} rx={18} fill={TOP_COLOR[top]} stroke={OUT} strokeWidth={4} />
            {[66, 134].map((sx) => <circle key={`m${sx}`} cx={sx} cy={124} r={13} fill={TOP_COLOR[top]} stroke={OUT} strokeWidth={4} />)}
            {top === 'jacket' ? <><line x1={100} y1={116} x2={100} y2={194} stroke={OUT} strokeWidth={3} /><circle cx={100} cy={150} r={3} fill="#FFFFFF" /></> : null}
            {top === 'kimono' ? <><rect x={67} y={160} width={66} height={12} fill="#1F2937" stroke={OUT} strokeWidth={3} /><path d="M86 114 L112 160" stroke={OUT} strokeWidth={3} /></> : null}
            {top === 'hoodie' ? <><rect x={84} y={170} width={32} height={18} rx={6} fill="#7C3AED" stroke={OUT} strokeWidth={3} /><path d="M84 114 Q100 130 116 114" stroke={OUT} strokeWidth={3} fill="none" /></> : null}
            {top === 'striped' ? <>{[124, 140, 156, 172, 188].map((yy) => <rect key={yy} x={67} y={yy} width={66} height={7} fill="#3B82F6" />)}</> : null}
            {top === 'overalls' ? <><rect x={78} y={150} width={44} height={46} rx={8} fill="#2563EB" stroke={OUT} strokeWidth={3} /><circle cx={84} cy={150} r={3.5} fill="#FACC15" /><circle cx={116} cy={150} r={3.5} fill="#FACC15" /></> : null}
            {top === 'tux' ? <><path d="M100 114 L84 150 L100 190 L116 150 Z" fill="#FFFFFF" stroke={OUT} strokeWidth={3} /><path d="M92 126 L108 126 L100 134 Z" fill="#EF4444" /></> : null}
            {top === 'sweater' ? <><rect x={67} y={176} width={66} height={10} rx={4} fill="#EA580C" /><path d="M80 140 L120 140 M80 156 L120 156" stroke="#EA580C" strokeWidth={3} /></> : null}
            {top === 'raincoat' ? <><line x1={100} y1={116} x2={100} y2={194} stroke={OUT} strokeWidth={3} /><circle cx={92} cy={150} r={3} fill="#92400E" /><circle cx={92} cy={170} r={3} fill="#92400E" /></> : null}
            {top === 'vest' ? <><rect x={67} y={150} width={66} height={8} fill="#FFFFFF" opacity={0.8} /><rect x={67} y={168} width={66} height={8} fill="#FFFFFF" opacity={0.8} /></> : null}
          </g>
        )) : null}
        <rect x={92} y={98} width={16} height={14} rx={6} fill={body} stroke={OUT} strokeWidth={3.5} />
        {id('neck') ? <NeckSvg id={id('neck') as string} /> : null}
        <line x1={100} y1={42} x2={100} y2={24} stroke="#2B2A55" strokeWidth={3.5} strokeLinecap="round" />
        <circle cx={100} cy={19} r={8} fill={ant} stroke={OUT} strokeWidth={3.5} />
        <ellipse cx={100} cy={72} rx={33} ry={31} fill={body} stroke={OUT} strokeWidth={4} />
        <ellipse cx={100} cy={80} rx={22} ry={17} fill={light} />
        <path d="M84 70 Q90 62 96 70 M104 70 Q110 62 116 70" stroke="#2B2A55" strokeWidth={3.5} fill="none" strokeLinecap="round" />
        <ellipse cx={100} cy={85} rx={7} ry={5.5} fill="#4A1D3F" />
        <ellipse cx={100} cy={87.5} rx={4} ry={2.4} fill="#F4739B" />
        <ellipse cx={80} cy={79} rx={5.5} ry={3.8} fill="#F9A8C9" opacity={0.75} />
        <ellipse cx={120} cy={79} rx={5.5} ry={3.8} fill="#F9A8C9" opacity={0.75} />
        {who === 'lexa' ? (
          <g>
            <path d="M100 48 L78 36 Q70 44 78 56 Z M100 48 L122 36 Q130 44 122 56 Z" fill="#FF5FA2" stroke={OUT} strokeWidth={3.5} strokeLinejoin="round" />
            <circle cx={100} cy={48} r={6} fill="#E0457B" stroke={OUT} strokeWidth={3} />
          </g>
        ) : null}
        {id('glasses') ? <GlassesSvg id={id('glasses') as string} /> : null}
        {id('hat') ? <HatSvg id={id('hat') as string} /> : null}
      </svg>
      {em('extra')}
      {em('pet')}
    </div>
  );
}
