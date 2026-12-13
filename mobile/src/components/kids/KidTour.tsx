// src/components/kids/KidTour.tsx — Çocuk modu tanıtım turu (13 Aralık 2026). Yetişkin turuyla (OnboardingTour.tsx) aynı mekanizma:
// alt sekme çubuğundaki YALNIZ o menü ışık altında ve tıklanabilir görünür, geri kalan karartılır (Modal dokunuşları yutar),
// "Anladım" ile sıradaki menüye animasyonlu geçilir. Hedefler KidTabBar'da lib/tourRegistry.ts'e `kidtab-<ad>` ile kaydedilir.
// Görüldü bilgisi: bulkStorage 'lexis_kid_tour_seen_v1'. Metinler 13 dilde: lib/kidOnboardStrings.ts.
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, DeviceEventEmitter, Animated, Easing, Modal, Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { X } from 'lucide-react-native';
import { AnimatedMascot } from '@/components/lexo/AnimatedMascot';
import type { MascotPose } from '@/components/LexoLexaMascot';
import { useLocale } from '@/i18n';
import { bulkStorage } from '@/utils/storage';
import { getTourTarget } from '@/lib/tourRegistry';
import { kidOnboardT } from '@/lib/kidOnboardStrings';
import { kidTourT } from '@/lib/kidTourStrings';
import { kidT } from '@/lib/kidStrings';

const SEEN_KEY = 'lexis_kid_tour_seen_v1';
const PAD = 4;
interface Box { x: number; y: number; w: number; h: number }
interface Step { target?: string; who: 'lexo' | 'lexa'; pose: MascotPose }
const STEPS: Step[] = [
  { who: 'lexo', pose: 'merhaba' },
  { target: 'kids', who: 'lexa', pose: 'mutlu' },
  { target: 'kids-cartoon', who: 'lexo', pose: 'merhaba' },
  { target: 'kids-reinforce', who: 'lexa', pose: 'mutlu' },
  { target: 'kids-songs', who: 'lexo', pose: 'mutlu' },
  { target: 'kids-me', who: 'lexa', pose: 'dusunuyor' },
  { target: 'parent', who: 'lexo', pose: 'bekliyor' },
  { who: 'lexa', pose: 'mutlu' },
];

const REPLAY = 'lexis:kid-tour-replay';
/** Ben sayfasındaki "turu yeniden izle" düğmesi bunu çağırır. */
export const replayKidTour = () => DeviceEventEmitter.emit(REPLAY);

export function KidTour({ ready }: { ready: boolean }) {
  const { locale } = useLocale();
  const s = kidOnboardT(locale);
  const tt = kidTourT(locale);
  const t = kidT(locale);
  const insets = useSafeAreaInsets();
  const { width: W, height: H } = useWindowDimensions();
  const [visible, setVisible] = useState(false);
  const [idx, setIdx] = useState(0);
  const [box, setBox] = useState<Box | null>(null);
  const reduced = useRef(false);
  const ax = useRef(new Animated.Value(W / 2)).current;
  const ay = useRef(new Animated.Value(H / 2)).current;
  const aw = useRef(new Animated.Value(0)).current;
  const ah = useRef(new Animated.Value(0)).current;
  const fade = useRef(new Animated.Value(0)).current;
  const cur = STEPS[idx];

  useEffect(() => {
    const sub = DeviceEventEmitter.addListener(REPLAY, () => { setIdx(0); setBox(null); setVisible(true); });
    return () => sub.remove();
  }, []);
  useEffect(() => { AccessibilityInfo.isReduceMotionEnabled().then((v) => { reduced.current = v; }); }, []);
  useEffect(() => {
    if (!ready) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let cancelled = false;
    bulkStorage.getItem(SEEN_KEY).then((seen) => { if (!seen && !cancelled) timer = setTimeout(() => setVisible(true), 1200); });
    return () => { cancelled = true; if (timer) clearTimeout(timer); };
  }, [ready]);

  const close = useCallback(() => { bulkStorage.setItem(SEEN_KEY, '1'); setVisible(false); setIdx(0); setBox(null); }, []);

  const animateTo = useCallback((b: Box | null) => {
    const to = b ? { x: b.x - PAD, y: b.y - PAD, w: b.w + PAD * 2, h: b.h + PAD * 2 } : { x: W / 2, y: H / 2, w: 0, h: 0 };
    const dur = reduced.current ? 0 : 450;
    Animated.parallel(
      ([[ax, to.x], [ay, to.y], [aw, to.w], [ah, to.h]] as [Animated.Value, number][]).map(([v, val]) =>
        Animated.timing(v, { toValue: val, duration: dur, easing: Easing.out(Easing.cubic), useNativeDriver: false }),
      ),
    ).start();
    setBox(b);
  }, [ax, ay, aw, ah, W, H]);

  useEffect(() => {
    if (!visible || !cur) return;
    fade.setValue(0);
    Animated.timing(fade, { toValue: 1, duration: reduced.current ? 0 : 320, useNativeDriver: true }).start();
    if (!cur.target) { animateTo(null); return; }
    const node = getTourTarget(`kidtab-${cur.target}`);
    if (!node) { animateTo(null); return; }
    let cancelled = false;
    node.measureInWindow((x, y, w, h) => { if (!cancelled) animateTo(w > 0 && h > 0 ? { x, y, w, h } : null); });
    return () => { cancelled = true; };
  }, [visible, idx, cur, animateTo, fade]);

  if (!visible || !cur) return null;
  const last = idx >= STEPS.length - 1;
  const first = idx === 0;
  const labels: Record<string, string> = { kids: tt.menuTour, 'kids-cartoon': tt.menuCartoon, 'kids-reinforce': tt.menuPark, 'kids-songs': tt.menuSongs, 'kids-me': tt.menuMe, parent: t.menuParent };
  const title = first ? s.wt : last ? s.ft : labels[cur.target ?? ''];
  const line = first ? s.wl : last ? s.fl : s.l[idx - 1];
  const dim = 'rgba(6,12,40,0.78)';

  return (
    <Modal visible transparent animationType="fade" statusBarTranslucent onRequestClose={close}>
      <View style={StyleSheet.absoluteFill} pointerEvents="auto">
        <Animated.View style={{ position: 'absolute', top: 0, left: 0, right: 0, height: ay, backgroundColor: dim }} />
        <Animated.View style={{ position: 'absolute', top: Animated.add(ay, ah), left: 0, right: 0, bottom: 0, backgroundColor: dim }} />
        <Animated.View style={{ position: 'absolute', top: ay, height: ah, left: 0, width: ax, backgroundColor: dim }} />
        <Animated.View style={{ position: 'absolute', top: ay, height: ah, left: Animated.add(ax, aw), right: 0, backgroundColor: dim }} />
        <Animated.View style={{ position: 'absolute', left: ax, top: ay, width: aw, height: ah, borderRadius: 16, borderWidth: box ? 3 : 0, borderColor: '#FFC83D' }} />

        <View style={[styles.cardWrap, box ? { top: insets.top + 24 } : { top: 0, bottom: 0, justifyContent: 'center' }]} pointerEvents="box-none">
          <Animated.View style={[styles.card, { opacity: fade }]}>
            <Pressable onPress={close} style={styles.closeBtn} hitSlop={8} accessibilityLabel={s.skip}><X color="#AEBBEA" size={18} /></Pressable>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <AnimatedMascot who={cur.who} pose={cur.pose} size={64} anim="bounce" trigger={`k${idx}`} />
              <View style={{ flex: 1, paddingRight: 20 }}>
                <Text style={{ color: '#FFC83D', fontSize: 12, fontWeight: '800' }}>{cur.who === 'lexo' ? 'Lexo' : 'Lexa'} · {idx + 1}/{STEPS.length}</Text>
                <Text style={{ color: '#fff', fontSize: 18, fontWeight: '800', marginTop: 2 }}>{title}</Text>
              </View>
            </View>
            <View style={styles.bubble}>
              <Text style={{ color: '#14286E', fontSize: 15, lineHeight: 21, fontWeight: '600' }}>{line}</Text>
            </View>
            <View style={styles.btnRow}>
              {!first && (
                <Pressable onPress={() => setIdx((i) => i - 1)} style={({ pressed }) => [styles.btnOutline, { opacity: pressed ? 0.7 : 1 }]}>
                  <Text style={{ color: '#fff', fontSize: 14, fontWeight: '700' }}>{s.back}</Text>
                </Pressable>
              )}
              <Pressable onPress={close} style={{ paddingVertical: 8, paddingHorizontal: 8 }}>
                <Text style={{ color: '#AEBBEA', fontSize: 14, fontWeight: '700' }}>{s.skip}</Text>
              </Pressable>
              <Pressable onPress={() => (last ? close() : setIdx((i) => i + 1))} style={({ pressed }) => [styles.btnFilled, { opacity: pressed ? 0.85 : 1 }]}>
                <Text style={{ color: '#14286E', fontSize: 15, fontWeight: '900' }}>{last ? s.done : first ? s.start : s.ok}</Text>
              </Pressable>
            </View>
          </Animated.View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  cardWrap: { position: 'absolute', left: 16, right: 16, alignItems: 'center' },
  card: { width: '100%', maxWidth: 380, borderRadius: 24, padding: 16, gap: 10, backgroundColor: '#1F3A8F', borderBottomWidth: 5, borderBottomColor: '#0D1B4F' },
  closeBtn: { position: 'absolute', top: 10, right: 10, zIndex: 1 },
  bubble: { borderRadius: 16, backgroundColor: '#FFF6E5', paddingHorizontal: 14, paddingVertical: 10 },
  btnRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 4 },
  btnOutline: { borderWidth: 2, borderColor: '#4C6FFF', borderRadius: 14, paddingVertical: 8, paddingHorizontal: 14 },
  btnFilled: { flex: 1, borderRadius: 14, paddingVertical: 11, alignItems: 'center', backgroundColor: '#FFC83D', borderBottomWidth: 4, borderBottomColor: '#C99A10' },
});
