// src/components/OnboardingTour.tsx — spotlight (ışık altına alma) tanıtım turu.
// 24 Eylül 2026 ilk sürüm; 4 Aralık 2026 Lexo & Lexa anlatıcılı; 12 Aralık 2026'da "adım adım menü
// turu"na çevrildi (web/src/components/layout/OnboardingTour.tsx ile aynı akış): her adımda
// dashboard'daki BİR menü grubu vurgulanır, ekranın geri kalanı karartılır (Modal tüm dokunuşları
// yutar), "Anladım" ile sıradaki gruba animasyonlu geçilir.
//
// Hedefler: DashboardMenu her grubu lib/tourRegistry.ts'e `menu-<grup>` anahtarıyla kaydeder; tur
// hedefi ölçer (measureInWindow), gerekirse ScrollView'u kaydırıp ekrana getirir. Başlıklar
// dashboard'ın (yerelleştirilmiş) grup başlıklarından gelir; açıklamalar tr/en, diğer diller İngilizce.
// Görüldü bilgisi: utils/storage.ts::bulkStorage (AsyncStorage).
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, Modal, Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { X, CircleHelp } from 'lucide-react-native';
import { AnimatedMascot } from '@/components/lexo/AnimatedMascot';
import type { MascotPose } from '@/components/LexoLexaMascot';
import { useLocale } from '@/i18n';
import { useThemeColors } from '@/hooks/useThemeColors';
import { radius, spacing } from '@/constants/theme';
import { bulkStorage } from '@/utils/storage';
import { getTourScroller, getTourTarget } from '@/lib/tourRegistry';

const SEEN_KEY = 'lexis_onboarding_tour_v2_seen';
const PAD = 6;

interface Step {
  /** Dashboard grup anahtarı; yoksa ortada karşılama/bitiş kartı */
  group?: string;
  who: 'lexo' | 'lexa';
  pose: MascotPose;
  title?: Record<'tr' | 'en', string>;
  line: Record<'tr' | 'en', string>;
}

const STEPS: Step[] = [
  {
    who: 'lexo', pose: 'merhaba',
    title: { tr: "Lexis'e hoş geldin!", en: 'Welcome to Lexis!' },
    line: {
      tr: 'Ben Lexo, yanımdaki de kardeşim Lexa. Sana ana ekrandaki menüleri adım adım gezdireceğiz.',
      en: "I'm Lexo, and this is my sister Lexa. We'll walk you through the home screen menus, one step at a time.",
    },
  },
  {
    group: 'start', who: 'lexa', pose: 'merhaba',
    line: {
      tr: 'Kelime ekle, oyun ya da quiz başlat. Hızlıca çalışmaya başlamak için.',
      en: 'Add a word, start a game or a quiz. The quickest way to start studying.',
    },
  },
  {
    group: 'learn', who: 'lexo', pose: 'dusunuyor',
    line: {
      tr: 'Diyalog, makaleler, görsel tarama, notlar ve kelime kartları burada.',
      en: 'Dialogues, articles, image scan, notes and word cards are here.',
    },
  },
  {
    group: 'wordlab', who: 'lexa', pose: 'mutlu',
    line: {
      tr: 'Yanlış yaptığın kelimeleri farklı oyun ve kartlarla pekiştirirsin.',
      en: 'Reinforce the words you got wrong with different games and cards.',
    },
  },
  {
    group: 'compete', who: 'lexo', pose: 'mutlu',
    line: {
      tr: 'Düello, lig, görevler ve arkadaşların. Yarışmak öğrenmeyi eğlenceli yapar.',
      en: 'Duels, leagues, quests and your friends. Competing makes learning fun.',
    },
  },
  {
    group: 'lexolexa', who: 'lexa', pose: 'merhaba',
    line: {
      tr: 'Çizgi filmimiz, dijital kitabımız, oyunlarımız ve çıkartmalar burada.',
      en: 'Our cartoon, digital book, games and stickers are here.',
    },
  },
  {
    group: 'exam', who: 'lexo', pose: 'bekliyor',
    line: {
      tr: 'YDS ve YÖKDİL gibi sınavlara hazırlık, yol haritası ve çalışma programı.',
      en: 'Exam preparation such as YDS and YÖKDİL, your roadmap and study schedule.',
    },
  },
  {
    group: 'progress', who: 'lexa', pose: 'mutlu',
    line: {
      tr: 'Raporların, istatistiklerin ve ödüllerin. Her gün biraz, büyük fark!',
      en: 'Your reports, stats and rewards. A little every day makes a big difference!',
    },
  },
  {
    who: 'lexo', pose: 'mutlu',
    title: { tr: 'Hazırsın!', en: "You're ready!" },
    line: {
      tr: 'Hadi başlayalım! Takıldığında ayarlardan turu yeniden başlatabilirsin.',
      en: "Let's go! You can restart this tour from settings any time.",
    },
  },
];

const UI: Record<'tr' | 'en' | 'nl' | 'ko' | 'zh', { ok: string; back: string; skip: string; start: string; done: string; help: string }> = {
  tr: { ok: 'Anladım', back: 'Geri', skip: 'Atla', start: 'Turu başlat', done: 'Bitir', help: 'Tanıtım turu' },
  en: { ok: 'Got it', back: 'Back', skip: 'Skip', start: 'Start tour', done: 'Finish', help: 'Guided tour' },
  nl: { ok: 'Begrepen', back: 'Terug', skip: 'Overslaan', start: 'Start rondleiding', done: 'Klaar', help: 'Rondleiding' },
  ko: { ok: '알겠어요', back: '뒤로', skip: '건너뛰기', start: '투어 시작', done: '완료', help: '가이드 투어' },
  zh: { ok: '明白了', back: '返回', skip: '跳过', start: '开始导览', done: '完成', help: '引导教程' },
};

const BUBBLE: Record<'lexo' | 'lexa', { bg: string; border: string; name: string }> = {
  lexo: { bg: '#F1ECFD', border: '#CBB9F5', name: '#6D4FC2' },
  lexa: { bg: '#E3F6F3', border: '#9FDDD3', name: '#1F8C80' },
};

interface Box { x: number; y: number; w: number; h: number }

// showTrigger: dashboard.tsx bu bileşeni showTrigger={false} ile kullanıyor — ilk ziyarette otomatik
// açılma korunur, sadece elle-yeniden-açma ikonu (helpBtn) çizilmez.
// groups: dashboard'ın görünür menü grupları ({ key, title }); yalnız bunlar için adım üretilir.
export function OnboardingTour({
  showTrigger = true,
  groups = [],
}: {
  showTrigger?: boolean;
  groups?: { key: string; title: string }[];
}) {
  const c = useThemeColors();
  const { locale } = useLocale();
  const insets = useSafeAreaInsets();
  const { width: W, height: H } = useWindowDimensions();
  const lang: 'tr' | 'en' = locale === 'tr' ? 'tr' : 'en';
  const ui = UI[(locale in UI ? locale : 'en') as keyof typeof UI];
  const [visible, setVisible] = useState(false);
  const [idx, setIdx] = useState(0);
  const [box, setBox] = useState<Box | null>(null);
  const reduced = useRef(false);

  const ax = useRef(new Animated.Value(W / 2)).current;
  const ay = useRef(new Animated.Value(H / 2)).current;
  const aw = useRef(new Animated.Value(0)).current;
  const ah = useRef(new Animated.Value(0)).current;
  const fade = useRef(new Animated.Value(0)).current;

  // Gerçekten ekranda olan gruplar için adım listesi (başlık dashboard'dan gelir)
  const steps = STEPS.filter((s) => !s.group || groups.some((g) => g.key === s.group));
  const cur = steps[Math.min(idx, steps.length - 1)];
  const groupTitle = cur?.group ? groups.find((g) => g.key === cur.group)?.title ?? '' : '';

  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then((v) => {
      reduced.current = v;
    });
  }, []);

  // Dashboard her odaklandığında (ilk açılış + profilden "Turu yeniden başlat" sonrası dönüş)
  // bayrağı yeniden kontrol et; yoksa menü yerleşince turu aç.
  useFocusEffect(
    useCallback(() => {
      let timer: ReturnType<typeof setTimeout> | undefined;
      let cancelled = false;
      bulkStorage.getItem(SEEN_KEY).then((seen) => {
        if (!seen && !cancelled) timer = setTimeout(() => setVisible(true), 900);
      });
      return () => {
        cancelled = true;
        if (timer) clearTimeout(timer);
      };
    }, []),
  );

  const close = useCallback(() => {
    bulkStorage.setItem(SEEN_KEY, '1');
    setVisible(false);
    setIdx(0);
    setBox(null);
  }, []);

  const animateTo = useCallback(
    (b: Box | null) => {
      const target = b
        ? { x: b.x - PAD, y: b.y - PAD, w: b.w + PAD * 2, h: b.h + PAD * 2 }
        : { x: W / 2, y: H / 2, w: 0, h: 0 };
      const dur = reduced.current ? 0 : 450;
      Animated.parallel([
        ...[
          [ax, target.x],
          [ay, target.y],
          [aw, target.w],
          [ah, target.h],
        ].map(([v, to]) =>
          Animated.timing(v as Animated.Value, { toValue: to as number, duration: dur, easing: Easing.out(Easing.cubic), useNativeDriver: false }),
        ),
      ]).start();
      setBox(b);
    },
    [ax, ay, aw, ah, W, H],
  );

  // Adım değişince: hedefi bul, kaydırıp ekrana getir, ölç, ışığı oraya kaydır
  useEffect(() => {
    if (!visible || !cur) return;
    fade.setValue(0);
    Animated.timing(fade, { toValue: 1, duration: reduced.current ? 0 : 320, useNativeDriver: true }).start();

    if (!cur.group) {
      animateTo(null);
      return;
    }
    const node = getTourTarget(`menu-${cur.group}`);
    if (!node) {
      animateTo(null);
      return;
    }
    let cancelled = false;
    const measure = () => {
      if (cancelled) return;
      node.measureInWindow((x, y, w, h) => {
        if (cancelled) return;
        animateTo(w > 0 && h > 0 ? { x, y, w, h } : null);
      });
    };
    const scroller = getTourScroller();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const inner = (scroller as any)?.getInnerViewRef?.();
    if (scroller && inner) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (node as any).measureLayout(
        inner,
        (_x: number, y: number) => {
          scroller.scrollTo({ y: Math.max(0, y - insets.top - 90), animated: !reduced.current });
          setTimeout(measure, reduced.current ? 60 : 480);
        },
        measure,
      );
    } else {
      measure();
    }
    return () => {
      cancelled = true;
    };
  }, [visible, idx, cur, animateTo, fade, insets.top]);

  if (!cur) return null;
  const last = idx >= steps.length - 1;
  const first = idx === 0;
  const tone = BUBBLE[cur.who];
  const speaker = cur.who === 'lexo' ? 'Lexo' : 'Lexa';
  const title = cur.title ? cur.title[lang] : groupTitle;
  // Kart, vurgulanan alanın karşı yarısında durur
  const cardAtBottom = !box || box.y + box.h / 2 < H * 0.5;

  const dim = 'rgba(6,12,40,0.74)';

  return (
    <>
      {showTrigger && (
        <Pressable
          onPress={() => {
            setIdx(0);
            setVisible(true);
          }}
          style={({ pressed }) => [styles.helpBtn, { backgroundColor: c.surface, borderColor: c.border, opacity: pressed ? 0.7 : 1 }]}
          accessibilityLabel={ui.help}
        >
          <CircleHelp color={c.textMuted} size={16} />
        </Pressable>
      )}

      <Modal visible={visible} transparent animationType="fade" statusBarTranslucent onRequestClose={close}>
        <View style={StyleSheet.absoluteFill} pointerEvents="auto">
          {/* Karartma: vurgulanan dikdörtgenin dört yanı (ışık animasyonla kayar) */}
          <Animated.View style={{ position: 'absolute', top: 0, left: 0, right: 0, height: ay, backgroundColor: dim }} />
          <Animated.View style={{ position: 'absolute', top: Animated.add(ay, ah), left: 0, right: 0, bottom: 0, backgroundColor: dim }} />
          <Animated.View style={{ position: 'absolute', top: ay, height: ah, left: 0, width: ax, backgroundColor: dim }} />
          <Animated.View style={{ position: 'absolute', top: ay, height: ah, left: Animated.add(ax, aw), right: 0, backgroundColor: dim }} />
          {/* Vurgu çerçevesi (aynı zamanda alana dokunmayı engeller) */}
          <Animated.View
            style={{ position: 'absolute', left: ax, top: ay, width: aw, height: ah, borderRadius: 14, borderWidth: box ? 2 : 0, borderColor: '#4C6FFF' }}
          />

          <View
            style={[styles.cardWrap, cardAtBottom ? { bottom: insets.bottom + spacing.md } : { top: insets.top + spacing.md }, !box && styles.cardCenter]}
            pointerEvents="box-none"
          >
            <Animated.View style={[styles.card, { backgroundColor: c.surface, opacity: fade }]}>
              <Pressable onPress={close} style={styles.closeBtn} hitSlop={8} accessibilityLabel={ui.skip}>
                <X color={c.textMuted} size={16} />
              </Pressable>

              <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
                <AnimatedMascot who={cur.who} pose={cur.pose} size={56} anim="bounce" trigger={`s${idx}`} />
                <View style={{ flex: 1, paddingRight: 20 }}>
                  <Text style={{ color: tone.name, fontSize: 11, fontWeight: '800', textTransform: 'uppercase' }}>
                    {speaker} · {idx + 1}/{steps.length}
                  </Text>
                  <Text style={{ color: c.text, fontSize: 16, fontWeight: '700', marginTop: 2 }}>{title}</Text>
                </View>
              </View>

              <View style={[styles.bubble, { backgroundColor: tone.bg, borderColor: tone.border }]}>
                <Text style={{ color: '#1F2937', fontSize: 14, lineHeight: 20 }}>{cur.line[lang]}</Text>
              </View>

              <View style={styles.btnRow}>
                {!first && (
                  <Pressable
                    onPress={() => setIdx((i) => i - 1)}
                    style={({ pressed }) => [styles.btnOutline, { borderColor: c.border, opacity: pressed ? 0.7 : 1 }]}
                  >
                    <Text style={{ color: c.text, fontSize: 14, fontWeight: '600' }}>{ui.back}</Text>
                  </Pressable>
                )}
                <Pressable onPress={close} style={styles.btnGhost}>
                  <Text style={{ color: c.textMuted, fontSize: 14, fontWeight: '600' }}>{ui.skip}</Text>
                </Pressable>
                <Pressable
                  onPress={() => (last ? close() : setIdx((i) => i + 1))}
                  style={({ pressed }) => [styles.btnFilled, { backgroundColor: '#4C6FFF', opacity: pressed ? 0.85 : 1 }]}
                >
                  <Text style={{ color: '#FFFFFF', fontSize: 14, fontWeight: '700' }}>{last ? ui.done : first ? ui.start : ui.ok}</Text>
                </Pressable>
              </View>
            </Animated.View>
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  helpBtn: { width: 36, height: 36, borderRadius: radius.lg, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  cardWrap: { position: 'absolute', left: spacing.md, right: spacing.md, alignItems: 'center' },
  cardCenter: { top: 0, bottom: 0, justifyContent: 'center' },
  card: { width: '100%', maxWidth: 380, borderRadius: radius.lg + 4, padding: spacing.md, gap: spacing.sm },
  closeBtn: { position: 'absolute', top: spacing.sm, right: spacing.sm, zIndex: 1 },
  bubble: { borderWidth: 1, borderRadius: radius.lg, paddingHorizontal: spacing.md, paddingVertical: spacing.sm },
  btnRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginTop: spacing.xs },
  btnOutline: { borderWidth: 1, borderRadius: radius.md, paddingVertical: spacing.sm, paddingHorizontal: spacing.md, alignItems: 'center' },
  btnGhost: { paddingVertical: spacing.sm, paddingHorizontal: spacing.sm },
  btnFilled: { flex: 1, borderRadius: radius.md, paddingVertical: spacing.sm + 2, alignItems: 'center' },
});
