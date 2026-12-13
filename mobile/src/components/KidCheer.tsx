// mobile/src/components/KidCheer.tsx — Çocuk modu geri bildirim animasyonları (Dünya Turu).
// - CheerBurst: doğru cevapta Lexo/Lexa gülerek zıplar + yıldız/XP uçuşur; yanlışta üzgün titrer.
// - RoadMascot: yol kenarında şaklabanlık yapan maskot (zıplama / sallanma döngüsü).
// - StarRow: 1–3 yıldızlık satır (taş üstünde ve ödül kartında).
import React, { useEffect } from 'react';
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

export function StarRow({ count, size = 16, total = 3, style }: { count: number; size?: number; total?: number; style?: StyleProp<ViewStyle> }) {
  return (
    <View style={[{ flexDirection: 'row', gap: 2, alignItems: 'center' }, style]} accessibilityLabel={`${count}/${total}`}>
      {Array.from({ length: total }).map((_, i) => (
        <Star key={i} size={size} color={i < count ? '#FFC83D' : '#5B6BB0'} fill={i < count ? '#FFC83D' : 'transparent'} strokeWidth={2.2} />
      ))}
    </View>
  );
}

/** Doğru: gülen maskot zıplar, yıldızlar yükselir. Yanlış: üzgün maskot yana titrer. */
export function CheerBurst({ good, who, label }: { good: boolean; who: MascotWho; label?: string }) {
  const y = useSharedValue(0);
  const sc = useSharedValue(0.2);
  const rot = useSharedValue(0);
  const shake = useSharedValue(0);
  const star = useSharedValue(0);

  useEffect(() => {
    sc.value = withSpring(1, { damping: 7, stiffness: 160 });
    if (good) {
      y.value = withRepeat(withSequence(withTiming(-18, { duration: 220, easing: Easing.out(Easing.quad) }), withTiming(0, { duration: 220, easing: Easing.in(Easing.quad) })), 4, false);
      rot.value = withRepeat(withSequence(withTiming(-8, { duration: 200 }), withTiming(8, { duration: 200 })), 5, true);
      star.value = withDelay(80, withTiming(1, { duration: 900, easing: Easing.out(Easing.cubic) }));
    } else {
      shake.value = withSequence(withTiming(-10, { duration: 70 }), withRepeat(withSequence(withTiming(10, { duration: 100 }), withTiming(-10, { duration: 100 })), 4, true), withTiming(0, { duration: 70 }));
    }
    return () => {
      cancelAnimation(y);
      cancelAnimation(rot);
      cancelAnimation(shake);
    };
  }, [good, y, sc, rot, shake, star]);

  const mascotStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: y.value }, { translateX: shake.value }, { scale: sc.value }, { rotate: `${rot.value}deg` }],
  }));
  const s1 = useAnimatedStyle(() => ({ opacity: 1 - star.value * 0.9, transform: [{ translateY: -star.value * 70 }, { translateX: -star.value * 34 }, { scale: 0.7 + star.value * 0.5 }] }));
  const s2 = useAnimatedStyle(() => ({ opacity: 1 - star.value * 0.9, transform: [{ translateY: -star.value * 90 }, { scale: 0.8 + star.value * 0.6 }] }));
  const s3 = useAnimatedStyle(() => ({ opacity: 1 - star.value * 0.9, transform: [{ translateY: -star.value * 70 }, { translateX: star.value * 34 }, { scale: 0.7 + star.value * 0.5 }] }));

  const pose: MascotPose = good ? 'mutlu' : 'saskin';
  return (
    <View pointerEvents="none" style={{ alignItems: 'center', justifyContent: 'center', height: 130 }}>
      {good && (
        <>
          <Animated.View style={[{ position: 'absolute', top: 30 }, s1]}><Star size={22} color="#FFC83D" fill="#FFC83D" /></Animated.View>
          <Animated.View style={[{ position: 'absolute', top: 24 }, s2]}><Star size={28} color="#FFC83D" fill="#FFC83D" /></Animated.View>
          <Animated.View style={[{ position: 'absolute', top: 30 }, s3]}><Star size={22} color="#FFC83D" fill="#FFC83D" /></Animated.View>
        </>
      )}
      <Animated.View style={mascotStyle}>
        <LexoLexaMascot who={who} pose={pose} size={96} />
      </Animated.View>
      {label ? (
        <View style={{ position: 'absolute', bottom: 0, borderRadius: 12, backgroundColor: good ? '#17996B' : '#EF4444', paddingHorizontal: 12, paddingVertical: 3 }}>
          <Text style={{ fontSize: 13, fontWeight: '800', color: '#fff' }}>{label}</Text>
        </View>
      ) : null}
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
      <LexoLexaMascot who={who} pose={pose} size={size} />
    </Animated.View>
  );
}
