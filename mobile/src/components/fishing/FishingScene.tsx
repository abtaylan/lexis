// mobile/src/components/fishing/FishingScene.tsx — Olta Düellosu sahnesi (web FishingScene.tsx'in mobil karşılığı).
// Statik arka plan react-native-svg ile (360x190 viewBox), hareketli balık reanimated ile
// ayrı bir Animated.View katmanında (SVG içi animasyon yerine: sürümler arası güvenli).
// Soldaki = sen, sağdaki = rakip. İlk doğru cevapta balık yakalayanın iskelesine çıkar.
import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Defs, Ellipse, G, Line, LinearGradient, Path, Polygon, Rect, Stop, Text as SvgText } from 'react-native-svg';
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import type { FishKind } from '@/api/types';

export type ScenePhase = 'idle' | 'me-catch' | 'opp-catch' | 'gone' | 'tangled';

const FISH_COLORS: Record<FishKind, { body: string; fin: string }> = {
  small: { body: '#7FB3E8', fin: '#4F8CC9' },
  medium: { body: '#5BA66B', fin: '#3B7D4B' },
  big: { body: '#E8963C', fin: '#C2701C' },
  golden: { body: '#F5C518', fin: '#D9A400' },
};
const FISH_SCALE: Record<FishKind, number> = { small: 0.8, medium: 1, big: 1.25, golden: 1.15 };

const VB_W = 360;
const VB_H = 190;

function FishShape({ kind }: { kind: FishKind }) {
  const c = FISH_COLORS[kind];
  return (
    <Svg width="100%" height="100%" viewBox="-30 -20 60 40">
      <G scale={FISH_SCALE[kind]}>
        {kind === 'golden' && <Circle r="20" fill="#FFF3B0" opacity={0.6} />}
        <Polygon points="-12,0 -22,-8 -22,8" fill={c.fin} />
        <Ellipse rx="14" ry="8" fill={c.body} />
        <Path d="M-2,-8 Q4,-14 8,-7" fill={c.fin} />
        <Circle cx="7" cy="-2" r="2" fill="#fff" />
        <Circle cx="7.6" cy="-2" r="1" fill="#1b2a3a" />
      </G>
    </Svg>
  );
}

function Fisher({ x, color, initial }: { x: number; color: string; initial: string }) {
  return (
    <G translateX={x}>
      <Rect x={-9} y={78} width={18} height={22} rx={5} fill={color} />
      <Circle cx={0} cy={68} r={10} fill="#FFD9B3" />
      <SvgText x={0} y={72} textAnchor="middle" fontSize="11" fontWeight="bold" fill="#5b3b1a">
        {initial}
      </SvgText>
    </G>
  );
}

interface Props {
  phase: ScenePhase;
  fishKind: FishKind;
  roundKey: number;
  myInitial: string;
  oppInitial: string;
  myScore: number;
  oppScore: number;
}

export function FishingScene({ phase, fishKind, roundKey, myInitial, oppInitial, myScore, oppScore }: Props) {
  const [w, setW] = useState(0);
  const s = w / VB_W;
  const p = useSharedValue(0);
  const sc = useSharedValue(s || 1);

  useEffect(() => {
    sc.value = s || 1;
  }, [s, sc]);

  useEffect(() => {
    cancelAnimation(p);
    p.value = 0;
    if (phase === 'idle' || phase === 'tangled') {
      p.value = withRepeat(withTiming(1, { duration: 2600, easing: Easing.inOut(Easing.quad) }), -1, true);
    } else if (phase === 'gone') {
      p.value = withTiming(1, { duration: 1000, easing: Easing.in(Easing.quad) });
    } else {
      p.value = withTiming(1, { duration: 900, easing: Easing.out(Easing.cubic) });
    }
  }, [phase, roundKey, p]);

  const fishStyle = useAnimatedStyle(() => {
    const k = sc.value;
    const t = p.value;
    let x = 180;
    let y = 146;
    let scale = 1;
    let opacity = 1;
    let rot = 0;
    if (phase === 'idle' || phase === 'tangled') {
      x = 146 + 68 * t;
      y = 146 + 5 * t;
    } else if (phase === 'gone') {
      x = 180 + 80 * t;
      y = 146 + 8 * t;
      opacity = 1 - t;
    } else {
      const dir = phase === 'me-catch' ? -1 : 1;
      x = 180 + dir * 30 + dir * 96 * t;
      y = 128 - 66 * t - 24 * Math.sin(Math.PI * t);
      scale = 0.7 + 0.35 * t;
      rot = dir * 25 * Math.sin(Math.PI * t);
    }
    return {
      opacity,
      transform: [
        { translateX: (x - 30) * k },
        { translateY: (y - 20) * k },
        { scale },
        { rotate: `${rot}deg` },
      ],
    };
  });

  const missed = phase === 'me-catch' || phase === 'opp-catch';

  return (
    <View style={styles.wrap} onLayout={(e) => setW(e.nativeEvent.layout.width)}>
      <View style={{ width: '100%', aspectRatio: VB_W / VB_H }}>
        <Svg width="100%" height="100%" viewBox={`0 0 ${VB_W} ${VB_H}`}>
          <Defs>
            <LinearGradient id="fd-sky" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor="#BFE3FF" />
              <Stop offset="1" stopColor="#EAF6FF" />
            </LinearGradient>
            <LinearGradient id="fd-water" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor="#4BA3E0" />
              <Stop offset="1" stopColor="#2A6FB0" />
            </LinearGradient>
          </Defs>
          <Rect width={VB_W} height={112} fill="url(#fd-sky)" />
          <Circle cx={180} cy={28} r={14} fill="#FFE27A" opacity={0.9} />
          <Rect y={108} width={VB_W} height={82} fill="url(#fd-water)" />
          {Array.from({ length: 7 }).map((_, i) => (
            <Path key={i} d={`M${i * 60 - 10},126 q15,-8 30,0 t30,0`} stroke="#fff" strokeWidth={2} fill="none" opacity={0.3} />
          ))}
          {Array.from({ length: 7 }).map((_, i) => (
            <Path key={`b${i}`} d={`M${i * 60 + 20},152 q15,-8 30,0 t30,0`} stroke="#fff" strokeWidth={2} fill="none" opacity={0.3} />
          ))}
          {/* iskeleler */}
          <Rect x={0} y={100} width={92} height={9} fill="#9C6B3A" />
          <Rect x={14} y={108} width={6} height={40} fill="#7B5129" />
          <Rect x={66} y={108} width={6} height={40} fill="#7B5129" />
          <Rect x={268} y={100} width={92} height={9} fill="#9C6B3A" />
          <Rect x={288} y={108} width={6} height={40} fill="#7B5129" />
          <Rect x={340} y={108} width={6} height={40} fill="#7B5129" />
          <Fisher x={48} color="#2F7BEA" initial={myInitial} />
          <Fisher x={312} color="#E8832E" initial={oppInitial} />
          {/* oltalar */}
          <Line x1={58} y1={84} x2={124} y2={40} stroke="#5b3b1a" strokeWidth={2.5} strokeLinecap="round" />
          <Line x1={302} y1={84} x2={236} y2={40} stroke="#5b3b1a" strokeWidth={2.5} strokeLinecap="round" />
          {phase === 'tangled' ? (
            <Path d="M124,40 L136,70 L120,86 L142,104 L128,120 L150,126" stroke="#444" strokeWidth={1.4} fill="none" />
          ) : (
            <Line x1={124} y1={40} x2={150} y2={124} stroke="#444" strokeWidth={1.2} />
          )}
          <Line x1={236} y1={40} x2={210} y2={124} stroke="#444" strokeWidth={1.2} />
          <Circle cx={150} cy={126} r={4.5} fill="#E24B4A" stroke="#fff" strokeWidth={1.5} />
          <Circle cx={210} cy={126} r={4.5} fill="#E24B4A" stroke="#fff" strokeWidth={1.5} />
          {/* sepet kutuları */}
          <Rect x={6} y={150} width={46} height={26} rx={8} fill="#fff" opacity={0.9} />
          <Rect x={308} y={150} width={46} height={26} rx={8} fill="#fff" opacity={0.9} />
        </Svg>

        {/* balık katmanı */}
        {s > 0 && (
          <Animated.View
            pointerEvents="none"
            style={[styles.fish, { width: 60 * s, height: 40 * s }, fishStyle]}
          >
            <FishShape kind={fishKind} />
          </Animated.View>
        )}

        {/* skorlar (emoji SVG metninde güvenilmez: RN Text katmanı) */}
        {s > 0 && (
          <>
            <Text style={[styles.score, { left: 6 * s, top: 150 * s, width: 46 * s, height: 26 * s, lineHeight: 26 * s, fontSize: 14 * s, color: '#2F7BEA' }]}>
              🧺 {myScore}
            </Text>
            <Text style={[styles.score, { left: 308 * s, top: 150 * s, width: 46 * s, height: 26 * s, lineHeight: 26 * s, fontSize: 14 * s, color: '#E8832E' }]}>
              🧺 {oppScore}
            </Text>
            {missed && (
              <Text
                style={[
                  styles.score,
                  {
                    left: (phase === 'me-catch' ? 300 : 36) * s,
                    top: 34 * s,
                    width: 24 * s,
                    height: 26 * s,
                    lineHeight: 26 * s,
                    fontSize: 20 * s,
                  },
                ]}
              >
                💨
              </Text>
            )}
          </>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { width: '100%', borderRadius: 16, overflow: 'hidden' },
  fish: { position: 'absolute', left: 0, top: 0 },
  score: { position: 'absolute', textAlign: 'center', fontWeight: '700' },
});
