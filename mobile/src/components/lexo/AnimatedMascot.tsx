// src/components/lexo/AnimatedMascot.tsx — Lexo/Lexa maskotu + oyun animasyonları:
// 'idle' (hafif süzülme), 'bounce' (sevinç zıplaması), 'shake' (şaşkın sallanma).
// `trigger` değiştikçe animasyon yeniden oynar.
import React, { useEffect, useRef } from 'react';
import { Animated, Easing } from 'react-native';
import { LexoLexaMascot, type MascotPose, type MascotWho } from '@/components/LexoLexaMascot';

export function AnimatedMascot({ who, pose, size, anim, trigger }: { who: MascotWho; pose: MascotPose; size: number; anim: 'idle' | 'bounce' | 'shake'; trigger?: number | string }) {
  const y = useRef(new Animated.Value(0)).current;
  const x = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    y.setValue(0); x.setValue(0);
    if (anim === 'bounce') {
      Animated.sequence([
        Animated.timing(y, { toValue: -18, duration: 220, easing: Easing.out(Easing.quad), useNativeDriver: true }),
        Animated.timing(y, { toValue: 0, duration: 200, easing: Easing.in(Easing.quad), useNativeDriver: true }),
        Animated.timing(y, { toValue: -6, duration: 120, useNativeDriver: true }),
        Animated.timing(y, { toValue: 0, duration: 120, useNativeDriver: true }),
      ]).start();
      return;
    }
    if (anim === 'shake') {
      Animated.sequence([
        Animated.timing(x, { toValue: -10, duration: 70, useNativeDriver: true }),
        Animated.timing(x, { toValue: 10, duration: 100, useNativeDriver: true }),
        Animated.timing(x, { toValue: -6, duration: 90, useNativeDriver: true }),
        Animated.timing(x, { toValue: 6, duration: 90, useNativeDriver: true }),
        Animated.timing(x, { toValue: 0, duration: 70, useNativeDriver: true }),
      ]).start();
      return;
    }
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(y, { toValue: -6, duration: 1200, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(y, { toValue: 0, duration: 1200, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [anim, trigger, x, y]);

  return (
    <Animated.View style={{ transform: [{ translateY: y }, { translateX: x }] }}>
      <LexoLexaMascot who={who} pose={pose} size={size} />
    </Animated.View>
  );
}
