// Birlikte Çalış — mobil oda görünümü (2D SVG): yazı tahtası, öğretmen masası, öğrenci masaları (boş masalar dahil).
// Web'deki 3D oda ile aynı düzen mantığı; 3D (expo-gl) yerine native modül gerektirmeyen çizim kullanır.
import React from 'react';
import Svg, { Circle, G, Path, Rect, Text as SvgText } from 'react-native-svg';
import { AvatarShape } from './CharacterAvatar';
import type { FocusSeat } from '@/api/focus';

const W = 360;
export function RoomView({ seats, capacity, you, dark }: { seats: FocusSeat[]; capacity: number; you: string; dark?: boolean }) {
  const cap = Math.max(capacity, seats.length, 1);
  const cols = cap <= 4 ? 2 : 4;
  const rows = Math.ceil(cap / cols);
  const cellW = W / cols, cellH = 128;
  const top = 128;
  const H = top + rows * cellH + 8;
  const bySeat = new Map<number, FocusSeat>();
  seats.forEach((s, i) => bySeat.set(s.seat ?? i, s));
  const wall = dark ? '#2a3354' : '#f3e9d6', floor = dark ? '#3a3250' : '#d9b98c', wood = '#b88a5e', woodD = '#8a6440';
  return (
    <Svg width="100%" height={undefined} viewBox={`0 0 ${W} ${H}`} style={{ aspectRatio: W / H }}>
      <Rect x={0} y={0} width={W} height={H} fill={floor} />
      <Rect x={0} y={0} width={W} height={top - 22} fill={wall} />
      {/* yazı tahtası */}
      <Rect x={78} y={10} width={204} height={64} rx={4} fill="#6b4a2f" />
      <Rect x={84} y={16} width={192} height={52} rx={2} fill={dark ? '#1f3a2e' : '#2f5d46'} />
      <SvgText x={180} y={40} fill="#fff" fontSize={20} fontWeight="bold" textAnchor="middle">Lexis</SvgText>
      <SvgText x={180} y={58} fill="#ffffffbb" fontSize={10} textAnchor="middle">a  b  c  ·  1 + 2 = 3  ✓</SvgText>
      <Rect x={84} y={69} width={192} height={3} fill="#6b4a2f" />
      {/* öğretmen masası */}
      <G>
        <Rect x={128} y={80} width={104} height={20} rx={3} fill={wood} />
        <Rect x={128} y={98} width={104} height={5} fill={woodD} />
        <Rect x={140} y={73} width={22} height={7} rx={1} fill="#2563eb" />
        <Rect x={141} y={70} width={20} height={4} rx={1} fill="#f59e0b" />
        <Circle cx={212} cy={77} r={4.5} fill="#dc2626" />
        <Circle cx={190} cy={75} r={6} fill="#3b82f6" />
      </G>
      {/* öğrenci masaları */}
      {Array.from({ length: cap }).map((_, i) => {
        const col = i % cols, row = Math.floor(i / cols);
        const cx = col * cellW + cellW / 2, y0 = top + row * cellH;
        const s = bySeat.get(i);
        const sc = cap <= 4 ? 0.62 : 0.46;
        const aw = 100 * sc, ah = 120 * sc;
        const dw = Math.min(cellW - 14, cap <= 4 ? 120 : 78);
        return (
          <G key={i}>
            {s ? (
              <G transform={`translate(${cx - aw / 2} ${y0 + 6}) scale(${sc})`}>
                <AvatarShape name={s.nickname} outfit={s.outfit} state={s.state} />
              </G>
            ) : (
              <Rect x={cx - 14} y={y0 + 18} width={28} height={30} rx={8} fill={dark ? '#475569' : '#94a3b8'} opacity={0.6} />
            )}
            <Rect x={cx - dw / 2} y={y0 + 6 + ah * 0.62} width={dw} height={ah * 0.36} rx={4} fill={wood} />
            <Rect x={cx - dw / 2} y={y0 + 6 + ah * 0.62 + ah * 0.3} width={dw} height={4} fill={woodD} />
            {s && s.state === 'focus' && <Rect x={cx - dw * 0.22} y={y0 + 6 + ah * 0.62 + 2} width={dw * 0.44} height={ah * 0.2} rx={2} fill="#cbd5e1" />}
            {s && s.state === 'break' && <Circle cx={cx + dw * 0.25} cy={y0 + 6 + ah * 0.62 + 4} r={4} fill="#fff" />}
            {s?.is_me && <Path d={`M${cx - dw / 2} ${y0 + 6 + ah + 6} h${dw}`} stroke="#4C6FFF" strokeWidth={3} strokeLinecap="round" />}
            <SvgText x={cx} y={y0 + 6 + ah + 18} fontSize={11} fontWeight="bold" textAnchor="middle" fill={dark ? '#e2e8f0' : '#1f2937'}>
              {s ? (s.is_me ? `★ ${you}` : s.nickname.length > 11 ? s.nickname.slice(0, 10) + '…' : s.nickname) : ''}
            </SvgText>
          </G>
        );
      })}
    </Svg>
  );
}
