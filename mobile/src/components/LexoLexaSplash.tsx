// src/components/LexoLexaSplash.tsx — Lexo & Lexa bölümüne girişte oynayan açılış (splash).
// Sahneler (≈6.4 sn, dokununca atlanır):
//  1. Lexo YUKARIDAN düşüp zıplar, Lexa AŞAĞIDAN dönerek fırlar; konuşma balonları
//  2. Müzik notaları eşliğinde ters fazlı dans
//  3. Gösteri: Lexo takla, Lexa kendi etrafında dönüş
//  4. ÇAK! — geri çekil, sıçra, çarp: şok dalgası, konfeti, ekran sarsıntısı, flaş
//  5. Çok dilli selam balonları yükselir, "Lexo & Lexa" harf harf zıplayarak belirir
// Tüm hareket tek zaman değeri `t`'den hesaplanır (bkz. lexoLexaSplashMath.ts).
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming, type SharedValue } from 'react-native-reanimated';
import { useLocale } from '@/i18n';
import { LexoLexaMascot, type MascotPose } from '@/components/LexoLexaMascot';
import { T_TOTAL, TI, backOut, charState, clamp, eo } from '@/components/lexoLexaSplashMath';

// Splash sesi (5 Aralık 2026): düşüş/iniş, balon, marimba dansı, dönüş, ÇAK!, parıltı, harf tikleri —
// zaman çizelgesiyle senkron, programatik sentezlenmiş orijinal ses (lisans gerektirmez).
// expo-audio STATİK import EDİLMEZ (bkz. lib/questSounds.ts): native modül yoksa ses sessizce kapanır.
type AudioPlayerLike = { play: () => void; pause: () => void; volume: number; remove?: () => void };
let expoAudio: { createAudioPlayer: (source: number) => AudioPlayerLike } | null = null;
try {
  expoAudio = require('expo-audio');
} catch {
  expoAudio = null;
}
const SPLASH_SOUND = require('../../assets/sounds/lexo-lexa-splash.mp3');

const SIZE = 124;
const MASCOT_H = Math.round(SIZE * 1.09);
const SCENE_SHIFT = -40; // sahne merkezi ekran ortasından biraz yukarıda

const HIGH_FIVE: Record<string, string> = { tr: 'ÇAK!', en: 'HIGH FIVE!', es: '¡CHOCA!', fr: 'TOPE LÀ !', de: 'ABKLATSCHEN!' };
const TAGLINE: Record<string, string> = {
  tr: 'Hadi birlikte eğlenerek öğrenelim!',
  en: "Let's learn and have fun together!",
  es: '¡Aprendamos y divirtámonos juntos!',
  fr: 'Apprenons en nous amusant !',
  de: 'Lass uns spielerisch lernen!',
};
const TITLE = 'Lexo & Lexa';
const CHIPS: Array<[string, number, number, string]> = [
  ['Hello', -105, -205, '#378ADD'],
  ['Hola', 110, -210, '#FF7AA2'],
  ['Bonjour', -135, -140, '#8B82E8'],
  ['こんにちは', 135, -145, '#7CE08A'],
  ['안녕하세요', -80, -262, '#FFD54A'],
  ['Merhaba', 85, -268, '#5BD1FF'],
];
const NOTES: Array<[string, number]> = [['♪', -125], ['♫', -65], ['♪', 0], ['♫', 65], ['♪', 125], ['♫', 20]];
const COLORS = ['#FFD54A', '#FF7AA2', '#5BD1FF', '#8B82E8', '#7CE08A', '#FFFFFF'];

// Yıldız tozu: [left%, top%, boyut, renk, süre, gecikme]
const DUST: Array<[number, number, number, string, number, number]> = [
  [12, 72, 3, '#378ADD', 6000, 0],
  [26, 84, 2, '#FFFFFF', 7000, 500],
  [78, 76, 3, '#8B82E8', 7600, 900],
  [86, 58, 2, '#FFFFFF', 6400, 300],
  [8, 50, 2, '#534AB7', 8600, 1200],
  [92, 80, 3, '#378ADD', 7000, 1700],
  [50, 90, 2, '#FFFFFF', 8000, 200],
  [18, 18, 2, '#378ADD', 7200, 1400],
  [82, 16, 2, '#534AB7', 8000, 800],
];

const CONFETTI = Array.from({ length: 28 }, (_, i) => ({
  angle: (i / 28) * Math.PI * 2 + (i % 2 ? 0.12 : 0),
  dist: 110 + (i % 4) * 28,
  color: COLORS[i % COLORS.length],
  round: i % 3 === 0,
  size: 7 + (i % 3) * 2,
  spin: 240 + (i % 5) * 60,
}));

function Dust({ t, left, top, size, color, speed }: { t: SharedValue<number>; left: number; top: number; size: number; color: string; speed: number }) {
  const st = useAnimatedStyle(() => {
    const p = ((t.value * speed) % 6) / 6;
    return { opacity: 0.8 * Math.sin(Math.PI * p), transform: [{ translateY: -110 * p }] };
  });
  return <Animated.View style={[{ position: 'absolute', borderRadius: 999, left: `${left}%`, top: `${top}%`, width: size, height: size, backgroundColor: color }, st]} />;
}

function Glow({ t }: { t: SharedValue<number> }) {
  const st = useAnimatedStyle(() => {
    const pulse = t.value > TI ? 1 - clamp((t.value - TI) / 0.6) : 0;
    return {
      opacity: 0.13 * clamp((t.value - 0.5) / 0.5) + 0.22 * pulse,
      transform: [{ scale: 0.85 + 0.06 * Math.sin(t.value * 2.4) + 0.35 * pulse }],
    };
  });
  return <Animated.View style={[styles.glow, st]} />;
}

function Shadow({ t, side, H }: { t: SharedValue<number>; side: number; H: number }) {
  const st = useAnimatedStyle(() => {
    const c = charState(side, t.value, H);
    const h = Math.max(0, -c.y);
    const k = 1 - Math.min(1, h / 110) * 0.55;
    return {
      opacity: 0.35 * k * clamp((t.value - (side < 0 ? 0.8 : 1.1)) / 0.1),
      transform: [{ translateX: c.x }, { translateY: MASCOT_H * 0.46 }, { scaleX: k }],
    };
  });
  return <Animated.View style={[styles.shadow, st]} />;
}

function Dancer({ t, side, H, who, pose }: { t: SharedValue<number>; side: number; H: number; who: 'lexo' | 'lexa'; pose: MascotPose }) {
  const st = useAnimatedStyle(() => {
    const c = charState(side, t.value, H);
    return { transform: [{ translateX: c.x }, { translateY: c.y }, { rotate: `${c.rot}deg` }, { scaleX: c.sx }, { scaleY: c.sy }] };
  });
  return (
    <Animated.View style={[styles.abs, st]}>
      <LexoLexaMascot who={who} pose={pose} size={SIZE} />
    </Animated.View>
  );
}

function Bubble({ t, text, x, from, side }: { t: SharedValue<number>; text: string; x: number; from: number; side: number }) {
  const st = useAnimatedStyle(() => {
    const s = t.value < from + 0.7 ? backOut((t.value - from) / 0.35) : 1 - eo((t.value - (from + 0.7)) / 0.2);
    return { opacity: s > 0.01 ? 1 : 0, transform: [{ translateX: x }, { translateY: -MASCOT_H * 0.78 }, { scale: Math.max(0, s) }, { rotate: `${side * 4}deg` }] };
  });
  return (
    <Animated.View style={[styles.abs, st]}>
      <View style={styles.bubble}>
        <Text style={styles.bubbleText}>{text}</Text>
      </View>
      <View style={[styles.bubbleTail, { left: side < 0 ? 26 : undefined, right: side > 0 ? 26 : undefined }]} />
    </Animated.View>
  );
}

function Note({ t, glyph, x, i }: { t: SharedValue<number>; glyph: string; x: number; i: number }) {
  const st = useAnimatedStyle(() => {
    const u = (t.value - (2.3 + 0.18 * i)) / 1.1;
    const on = u > 0 && u < 1;
    return { opacity: on ? Math.sin(Math.PI * u) : 0, transform: [{ translateX: x + 12 * Math.sin(6 * u) }, { translateY: -80 - 90 * u }, { rotate: `${Math.sin(5 * u) * 14}deg` }] };
  });
  return <Animated.Text style={[styles.abs, styles.note, st]}>{glyph}</Animated.Text>;
}

function Ring({ t, at }: { t: SharedValue<number>; at: number }) {
  const st = useAnimatedStyle(() => {
    const r = clamp((t.value - at) / 0.7);
    return { opacity: t.value < at ? 0 : 0.9 * (1 - eo(r)), transform: [{ scale: 0.3 + eo(r) * 3.4 }] };
  });
  return <Animated.View style={[styles.abs, styles.ring, st]} />;
}

function Confetto({ t, p }: { t: SharedValue<number>; p: (typeof CONFETTI)[number] }) {
  const st = useAnimatedStyle(() => {
    const k = eo((t.value - TI) / 1.1);
    return {
      opacity: t.value < TI ? 0 : 1 - k * k,
      transform: [
        { translateX: Math.cos(p.angle) * p.dist * k },
        { translateY: Math.sin(p.angle) * p.dist * k + 70 * k * k },
        { rotate: `${k * p.spin}deg` },
        { scale: 1 - k * 0.4 },
      ],
    };
  });
  return <Animated.View style={[styles.abs, { width: p.size, height: p.round ? p.size : p.size * 1.6, borderRadius: p.round ? p.size : 2, backgroundColor: p.color }, st]} />;
}

function FiveText({ t, label }: { t: SharedValue<number>; label: string }) {
  const st = useAnimatedStyle(() => {
    const v = t.value - TI;
    const s = v < 0 ? 0 : v < 0.35 ? 1.2 * backOut(v / 0.35) : v < 1.0 ? 1.2 : 1.2 * (1 - clamp((v - 1.0) / 0.25));
    return { opacity: s > 0.01 ? 1 : 0, transform: [{ translateY: -MASCOT_H * 0.95 }, { scale: Math.max(0, s) }] };
  });
  return <Animated.Text style={[styles.abs, styles.five, st]}>{label}</Animated.Text>;
}

function Chip({ t, text, x, y, color, start }: { t: SharedValue<number>; text: string; x: number; y: number; color: string; start: number }) {
  const st = useAnimatedStyle(() => {
    const u = (t.value - start) / 0.35;
    return { opacity: clamp(u * 2), transform: [{ translateX: x }, { translateY: y - 22 * clamp((t.value - start) / 1.3) }, { scale: Math.max(0, backOut(u)) }] };
  });
  return (
    <Animated.View style={[styles.abs, styles.chip, { borderColor: color }, st]}>
      <Text style={styles.chipText}>{text}</Text>
    </Animated.View>
  );
}

function Letter({ t, ch, i }: { t: SharedValue<number>; ch: string; i: number }) {
  const st = useAnimatedStyle(() => {
    const u = (t.value - (4.95 + 0.05 * i)) / 0.35;
    return { opacity: clamp(u * 2), transform: [{ translateY: 18 * (1 - eo(u)) }, { scale: Math.max(0, backOut(u)) }, { rotate: `${-22 * (1 - eo(u))}deg` }] };
  });
  return <Animated.Text style={[styles.letter, st]}>{ch === ' ' ? ' ' : ch}</Animated.Text>;
}

function Tagline({ t, text }: { t: SharedValue<number>; text: string }) {
  const st = useAnimatedStyle(() => ({ opacity: clamp((t.value - 5.6) / 0.35), transform: [{ translateY: 8 * (1 - clamp((t.value - 5.6) / 0.35)) }] }));
  return <Animated.Text style={[styles.tagline, st]}>{text}</Animated.Text>;
}

export function LexoLexaSplash({ onFinish }: { onFinish: () => void }) {
  const { locale } = useLocale();
  const { width, height: H } = useWindowDimensions();
  const pick = (m: Record<string, string>) => m[locale] ?? m.en;

  const [pose, setPose] = useState<MascotPose>('merhaba');
  const [visible, setVisible] = useState(true);
  const done = useRef(false);
  const t = useSharedValue(0);

  // onFinish her render'da yeni bir fonksiyon olabilir; efekt (ses + zamanlayıcılar) yeniden
  // başlamasın diye ref üzerinden çağrılır.
  const onFinishRef = useRef(onFinish);
  onFinishRef.current = onFinish;
  const finish = useCallback(() => {
    if (done.current) return;
    done.current = true;
    setVisible(false);
    onFinishRef.current();
  }, []);

  useEffect(() => {
    t.value = withTiming(T_TOTAL, { duration: T_TOTAL * 1000, easing: Easing.linear });
    let player: AudioPlayerLike | null = null;
    try {
      if (expoAudio) {
        player = expoAudio.createAudioPlayer(SPLASH_SOUND);
        player.volume = 0.7;
        player.play();
      }
    } catch {
      player = null;
    }
    const tp = setTimeout(() => setPose('mutlu'), TI * 1000);
    const tf = setTimeout(finish, T_TOTAL * 1000);
    return () => {
      clearTimeout(tp);
      clearTimeout(tf);
      try {
        player?.pause();
        player?.remove?.();
      } catch {
        /* ses kapatılamadıysa sessizce geç */
      }
    };
  }, [finish, t]);

  const rootStyle = useAnimatedStyle(() => ({ opacity: 1 - clamp((t.value - (T_TOTAL - 0.3)) / 0.3) }));
  const sceneStyle = useAnimatedStyle(() => {
    const v = t.value - TI;
    const shake = v > 0 && v < 0.3 ? Math.sin(v * 110) * 7 * (1 - v / 0.3) : 0;
    return { transform: [{ translateX: shake }, { translateY: SCENE_SHIFT }] };
  });
  const flashStyle = useAnimatedStyle(() => ({ opacity: t.value < TI ? 0 : 0.45 * (1 - clamp((t.value - TI) / 0.12)) }));

  return (
    <Modal visible={visible} transparent animationType="none" statusBarTranslucent onRequestClose={finish}>
      <Pressable style={styles.container} onPress={finish}>
        <Animated.View style={[StyleSheet.absoluteFill, rootStyle]}>
          {DUST.map(([l, tp, s, c, d], i) => (
            <Dust key={i} t={t} left={l} top={tp} size={s} color={c} speed={6000 / d + 0.2} />
          ))}

          <Animated.View style={[styles.layer, sceneStyle]} pointerEvents="none">
            <Glow t={t} />
            <Shadow t={t} side={-1} H={H} />
            <Shadow t={t} side={1} H={H} />
            <Dancer t={t} side={-1} H={H} who="lexo" pose={pose} />
            <Dancer t={t} side={1} H={H} who="lexa" pose={pose} />
            <Bubble t={t} text="Merhaba!" x={-74} from={1.4} side={-1} />
            <Bubble t={t} text="Hello!" x={74} from={1.6} side={1} />
            {NOTES.map(([g, x], i) => (
              <Note key={i} t={t} glyph={g} x={x} i={i} />
            ))}
            <Ring t={t} at={TI} />
            <Ring t={t} at={TI + 0.12} />
            {CONFETTI.map((p, i) => (
              <Confetto key={i} t={t} p={p} />
            ))}
            <FiveText t={t} label={pick(HIGH_FIVE)} />
            {CHIPS.map(([txt, x, y, col], i) => (
              <Chip key={i} t={t} text={txt} x={x} y={y} color={col} start={4.7 + 0.12 * i} />
            ))}
          </Animated.View>

          <View style={[styles.titleWrap, { top: H * 0.6, width }]} pointerEvents="none">
            <View style={styles.letters}>
              {TITLE.split('').map((ch, i) => (
                <Letter key={i} t={t} ch={ch} i={i} />
              ))}
            </View>
            <Tagline t={t} text={pick(TAGLINE)} />
          </View>

          <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: '#FFFFFF' }, flashStyle]} pointerEvents="none" />
        </Animated.View>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#071D45' },
  layer: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' },
  abs: { position: 'absolute' },
  glow: { position: 'absolute', width: 340, height: 340, borderRadius: 170, backgroundColor: '#378ADD' },
  shadow: { position: 'absolute', width: SIZE * 0.7, height: 14, borderRadius: 7, backgroundColor: '#000' },
  bubble: { backgroundColor: '#FFFFFF', borderRadius: 16, paddingHorizontal: 14, paddingVertical: 8 },
  bubbleText: { color: '#071D45', fontSize: 15, fontWeight: '800' },
  bubbleTail: { position: 'absolute', bottom: -5, width: 12, height: 12, backgroundColor: '#FFFFFF', transform: [{ rotate: '45deg' }] },
  note: { color: '#FFD54A', fontSize: 28, fontWeight: '800' },
  ring: { width: 90, height: 90, borderRadius: 45, borderWidth: 4, borderColor: '#FFD54A' },
  five: {
    color: '#FFD54A',
    fontSize: 36,
    fontWeight: '900',
    letterSpacing: 2,
    textShadowColor: 'rgba(0,0,0,0.45)',
    textShadowOffset: { width: 0, height: 3 },
    textShadowRadius: 6,
  },
  chip: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 999, borderWidth: 1.5, backgroundColor: 'rgba(255,255,255,0.10)' },
  chipText: { color: '#FFFFFF', fontSize: 14, fontWeight: '700' },
  titleWrap: { position: 'absolute', left: 0, alignItems: 'center', paddingHorizontal: 24 },
  letters: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  letter: { color: '#FFFFFF', fontSize: 38, fontWeight: '900', letterSpacing: 0.5 },
  tagline: { color: 'rgba(255,255,255,0.7)', fontSize: 14, marginTop: 10, textAlign: 'center' },
});
