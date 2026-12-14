// src/components/exams/charts.tsx — sınav analizi grafikleri (react-native-svg); web/src/components/exams/charts.tsx ile aynı mantık.
import React from 'react';
import { Text, View } from 'react-native';
import Svg, { Circle, Line, Path, Polygon, Text as SvgText } from 'react-native-svg';

export const PALETTE = ['#378ADD', '#7B5CFA', '#10B981', '#F59E0B', '#EF4444', '#06B6D4'];

export function Delta({ value, suffix = '', muted }: { value: number | null; suffix?: string; muted: string }) {
  if (value === null || Number.isNaN(value)) return <Text style={{ color: muted, fontSize: 12 }}>–</Text>;
  if (Math.abs(value) < 0.5) return <Text style={{ color: muted, fontSize: 12, fontWeight: '700' }}>= 0{suffix}</Text>;
  const up = value > 0;
  return <Text style={{ color: up ? '#059669' : '#DC2626', fontSize: 12, fontWeight: '800' }}>{up ? '▲' : '▼'} {Math.abs(Math.round(value * 10) / 10)}{suffix}</Text>;
}

export interface Series { name: string; color: string; points: (number | null)[] }

export function LineChart({ series, labels, grid, text, height = 180 }: { series: Series[]; labels: string[]; grid: string; text: string; height?: number }) {
  const W = 320, padL = 26, padR = 8, padT = 8, padB = 20;
  const n = Math.max(labels.length, 1);
  const x = (i: number) => padL + (n === 1 ? (W - padL - padR) / 2 : (i / (n - 1)) * (W - padL - padR));
  const y = (v: number) => padT + (1 - v / 100) * (height - padT - padB);
  const every = Math.max(1, Math.ceil(n / 4));
  return (
    <Svg width="100%" height={height} viewBox={`0 0 ${W} ${height}`}>
      {[0, 25, 50, 75, 100].map((t) => (
        <React.Fragment key={t}>
          <Line x1={padL} x2={W - padR} y1={y(t)} y2={y(t)} stroke={grid} strokeWidth={1} />
          <SvgText x={padL - 4} y={y(t) + 3} fontSize={9} fill={text} textAnchor="end">{t}</SvgText>
        </React.Fragment>
      ))}
      {labels.map((l, i) => (i % every === 0 || i === n - 1 ? <SvgText key={i} x={x(i)} y={height - 5} fontSize={9} fill={text} textAnchor="middle">{l}</SvgText> : null))}
      {series.map((s) => {
        const pts = s.points.map((v, i) => (v === null ? null : { x: x(i), y: y(v) }));
        const d = pts.filter(Boolean).map((p, k) => `${k ? 'L' : 'M'}${p!.x},${p!.y}`).join(' ');
        return (
          <React.Fragment key={s.name}>
            <Path d={d} fill="none" stroke={s.color} strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round" />
            {pts.map((p, i) => (p ? <Circle key={i} cx={p.x} cy={p.y} r={3.2} fill="#fff" stroke={s.color} strokeWidth={2} /> : null))}
          </React.Fragment>
        );
      })}
    </Svg>
  );
}

export function Legend({ series, text }: { series: Series[]; text: string }) {
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginTop: 4 }}>
      {series.map((s) => (
        <View key={s.name} style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
          <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: s.color }} />
          <Text style={{ color: text, fontSize: 12 }}>{s.name}</Text>
        </View>
      ))}
    </View>
  );
}

export function Sparkline({ values, color }: { values: number[]; color: string }) {
  const w = 120, h = 34;
  if (!values.length) return null;
  const px = (i: number) => (values.length === 1 ? w / 2 : (i / (values.length - 1)) * (w - 6) + 3);
  const py = (v: number) => h - 4 - (v / 100) * (h - 8);
  const d = values.map((v, i) => `${i ? 'L' : 'M'}${px(i)},${py(v)}`).join(' ');
  return (
    <Svg width="100%" height={h} viewBox={`0 0 ${w} ${h}`}>
      <Path d={d} fill="none" stroke={color} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
      <Circle cx={px(values.length - 1)} cy={py(values[values.length - 1])} r={3} fill={color} />
    </Svg>
  );
}

export function Radar({ items, grid, text, size = 260 }: { items: { label: string; pct: number }[]; grid: string; text: string; size?: number }) {
  const n = items.length;
  if (n < 3) return null;
  const c = size / 2, r = size / 2 - 46;
  const pt = (i: number, v: number): [number, number] => {
    const a = (Math.PI * 2 * i) / n - Math.PI / 2;
    return [c + Math.cos(a) * r * (v / 100), c + Math.sin(a) * r * (v / 100)];
  };
  const ring = (v: number) => items.map((_, i) => pt(i, v).join(',')).join(' ');
  return (
    <Svg width="100%" height={size} viewBox={`0 0 ${size} ${size}`}>
      {[25, 50, 75, 100].map((v) => <Polygon key={v} points={ring(v)} fill="none" stroke={grid} strokeWidth={1} />)}
      <Polygon points={items.map((it, i) => pt(i, it.pct).join(',')).join(' ')} fill="#378ADD33" stroke="#378ADD" strokeWidth={2} />
      {items.map((it, i) => { const [lx, ly] = pt(i, 122); return <SvgText key={it.label} x={lx} y={ly} fontSize={8.5} fill={text} textAnchor="middle">{it.label.length > 14 ? `${it.label.slice(0, 13)}…` : it.label}</SvgText>; })}
    </Svg>
  );
}
