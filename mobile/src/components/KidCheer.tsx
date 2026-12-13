// mobile/src/components/KidCheer.tsx — Çocuk modu geri bildirim animasyonları (Dünya Turu).
// - CheerBurst: maskot konuşma baloncuğuyla iltifat/teselli eder; "konuşurken" poz değiştirir (ağız/kol hareketi), zıplar/titrer; doğruda havai fişek.
// - Fireworks: yıldız/havai fişek patlaması (parçacıklar).
// - RoadMascot: yol kenarında şaklabanlık yapan maskot.
// - StarRow: 1–3 yıldızlık satır.
import React, { useEffect, useState } from 'react';
import { KidMascot } from '@/components/KidMascot';
import { Text, View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { Star } from 'lucide-react-native';
import { LexoLexaMascot, type MascotPose, type MascotWho } from '@/components/LexoLexaMascot';

export function StarRow({ count, size = 16, total = 3, style, onDark = true }: { count: number; size?: number; total?: number; style?: StyleProp<ViewStyle>; onDark?: boolean }) {
  return (
    <View style={[{ flexDirection: 'row', gap: 2, alignItems: 'center' }, style]} accessibilityLabel={`${count}/${total}`}>
      {Array.from({ length: total }).map((_, i) => (
        <Star key={i} size={size} color={i < count ? '#FFC83D' : onDark ? 'rgba(255,255,255,0.45)' : '#C8CFEA'} fill={i < count ? '#FFC83D' : 'transparent'} strokeWidth={2.2} />
      ))}
    </View>
  );
}

const FW_COLORS = ['#FFC83D', '#FF5C8A', '#4CE0B3', '#6EA8FF', '#FF8A3D', '#C58BFF'];

function Particle({ angle, dist, color, delay, size }: { angle: number; dist: number; color: string; delay: number; size: number }) {
  const p = useSharedValue(0);
  useEffect(() => {
    p.value = withDelay(delay, withTiming(1, { duration: 1500, easing: Easing.out(Easing.cubic) }));
    return () => cancelAnimation(p);
  }, [p, delay]);
  const st = useAnimatedStyle(() => ({
    opacity: p.value === 0 ? 0 : 1 - p.value,
    transform: [
      { translateX: Math.cos(angle) * dist * p.value },
      { translateY: Math.sin(angle) * dist * p.value + 28 * p.value * p.value },
      { scale: 1 - p.value * 0.5 },
    ],
  }));
  return <Animated.View style={[{ position: 'absolute', width: size, height: size, borderRadius: size / 2, backgroundColor: color }, st]} />;
}

/** Havai fişek: birkaç noktada art arda patlayan renkli parçacıklar. */
export function Fireworks({ bursts = 3, height = 150, fast = false }: { bursts?: number; height?: number; fast?: boolean }) {
  const spots = (fast ? [
    { x: -30, y: -10, d: 0 },
    { x: 36, y: 6, d: 350 },
  ] : [
    { x: 0, y: 0, d: 700 },
    { x: -60, y: -18, d: 1150 },
    { x: 62, y: -10, d: 1650 },
    { x: -22, y: 22, d: 2100 },
  ]).slice(0, bursts);
  return (
    <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, top: 0, height, alignItems: 'center', justifyContent: 'center' }}>
      {spots.map((s, bi) => (
        <View key={bi} style={{ position: 'absolute', left: '50%', top: '50%', marginLeft: s.x, marginTop: s.y }}>
          {Array.from({ length: 18 }).map((_, i) => (
            <Particle key={i} angle={(i / 18) * Math.PI * 2} dist={46 + (i % 3) * 14} color={FW_COLORS[(i + bi) % FW_COLORS.length]} delay={s.d} size={i % 2 ? 7 : 5} />
          ))}
        </View>
      ))}
    </View>
  );
}

/** Maskot + konuşma baloncuğu. good: gülen/zıplayan + havai fişek; değilse üzgün/titreyen + teselli. */
export function CheerBurst({ good, who, text, fireworks = true, big = false }: { good: boolean; who: MascotWho; text?: string; fireworks?: boolean; big?: boolean }) {
  const y = useSharedValue(0);
  const sc = useSharedValue(0.2);
  const rot = useSharedValue(0);
  const shake = useSharedValue(0);
  const bubble = useSharedValue(0);
  const [talk, setTalk] = useState(0);

  // "Konuşma": poz çifti arasında hızlı geçiş (ağız açık/kapalı + kol değişimi)
  useEffect(() => {
    const h = setInterval(() => setTalk((n) => n + 1), 210);
    const stop = setTimeout(() => clearInterval(h), 1500);
    return () => {
      clearInterval(h);
      clearTimeout(stop);
    };
  }, []);

  useEffect(() => {
    sc.value = withSpring(1, { damping: 7, stiffness: 160 });
    bubble.value = withDelay(120, withSpring(1, { damping: 9, stiffness: 180 }));
    if (good) {
      y.value = withRepeat(withSequence(withTiming(-18, { duration: 220, easing: Easing.out(Easing.quad) }), withTiming(0, { duration: 220, easing: Easing.in(Easing.quad) })), 4, false);
      rot.value = withRepeat(withSequence(withTiming(-9, { duration: 200 }), withTiming(9, { duration: 200 })), 5, true);
    } else {
      shake.value = withSequence(withTiming(-10, { duration: 70 }), withRepeat(withSequence(withTiming(10, { duration: 100 }), withTiming(-10, { duration: 100 })), 4, true), withTiming(0, { duration: 70 }));
    }
    return () => {
      cancelAnimation(y);
      cancelAnimation(rot);
      cancelAnimation(shake);
    };
  }, [good, y, sc, rot, shake, bubble]);

  const mascotStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: y.value }, { translateX: shake.value }, { scale: sc.value }, { rotate: `${rot.value}deg` }],
  }));
  const bubbleStyle = useAnimatedStyle(() => ({ opacity: bubble.value, transform: [{ scale: 0.6 + 0.4 * bubble.value }, { translateY: (1 - bubble.value) * 12 }] }));

  const open = talk % 2 === 0;
  const pose: MascotPose = good ? (open ? 'mutlu' : 'merhaba') : open ? 'saskin' : 'dusunuyor';
  const size = big ? 120 : 84;
  return (
    <View pointerEvents="none" style={{ alignItems: 'center', justifyContent: 'flex-end', height: big ? 190 : 150, alignSelf: 'stretch' }}>
      {good && fireworks ? (big ? <Fireworks height={190} /> : <Fireworks bursts={2} fast height={150} />) : null}
      {text ? (
        <Animated.View style={[{ maxWidth: '92%', marginBottom: 2, borderRadius: 16, backgroundColor: good ? '#FFF6D6' : '#EAF0FF', borderWidth: 2, borderColor: good ? '#FFC83D' : '#9DB2F5', paddingHorizontal: 12, paddingVertical: 5 }, bubbleStyle]}>
          <Text style={{ fontSize: 14, fontWeight: '800', color: '#14286E', textAlign: 'center' }}>{text}</Text>
          <View style={{ position: 'absolute', bottom: -7, alignSelf: 'center', width: 12, height: 12, backgroundColor: good ? '#FFF6D6' : '#EAF0FF', borderRightWidth: 2, borderBottomWidth: 2, borderColor: good ? '#FFC83D' : '#9DB2F5', transform: [{ rotate: '45deg' }] }} />
        </Animated.View>
      ) : null}
      <Animated.View style={mascotStyle}>
        <LexoLexaMascot who={who} pose={pose} size={size} />
      </Animated.View>
    </View>
  );
}

/** Yol kenarındaki oyuncu maskot: zıplar, sallanır, ara sıra poz değiştirir. */
export function RoadMascot({ who, pose = 'merhaba', size = 56, variant = 0, style }: { who: MascotWho; pose?: MascotPose; size?: number; variant?: number; style?: StyleProp<ViewStyle> }) {
  const t = useSharedValue(0);
  useEffect(() => {
    const dur = 650 + (variant % 3) * 160;
    t.value = withDelay((variant % 4) * 180, withRepeat(withSequence(withTiming(1, { duration: dur, easing: Easing.inOut(Easing.quad) }), withTiming(0, { duration: dur, easing: Easing.inOut(Easing.quad) })), -1, false));
    return () => cancelAnimation(t);
  }, [t, variant]);
  const st = useAnimatedStyle(() => {
    const k = variant % 3;
    if (k === 0) return { transform: [{ translateY: -14 * t.value }] }; // zıpla
    if (k === 1) return { transform: [{ rotate: `${-14 + 28 * t.value}deg` }] }; // salla
    return { transform: [{ scale: 0.92 + 0.18 * t.value }, { rotate: `${-6 + 12 * t.value}deg` }] }; // nefes + kıvrıl
  });
  return (
    <Animated.View pointerEvents="none" style={[{ position: 'absolute' }, style, st]}>
      <KidMascot who={who} size={size} />
    </Animated.View>
  );
}
