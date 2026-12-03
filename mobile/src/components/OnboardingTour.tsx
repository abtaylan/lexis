// src/components/OnboardingTour.tsx — onboarding turu (24 Eylül 2026); 4 Aralık 2026'da Lexo & Lexa
// anlatıcılı sürüme çevrildi (web/src/components/layout/OnboardingTour.tsx ile AYNI 7 adım):
// her adımı bir maskot konuşma balonuyla anlatır, son iki adım Lexo & Lexa dünyasını tanıtır.
// Görüldü bilgisi mobile/src/utils/storage.ts::bulkStorage (AsyncStorage) ile saklanır.
// Metinler tr/en; diğer diller İngilizce gösterir (Lexo & Lexa içeriği İngilizce).
import React, { useEffect, useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { X, CircleHelp } from 'lucide-react-native';
import { AnimatedMascot } from '@/components/lexo/AnimatedMascot';
import type { MascotPose } from '@/components/LexoLexaMascot';
import { useLocale } from '@/i18n';
import { useThemeColors } from '@/hooks/useThemeColors';
import { radius, spacing } from '@/constants/theme';
import { bulkStorage } from '@/utils/storage';

const SEEN_KEY = 'lexis_onboarding_tour_seen';

type Who = 'lexo' | 'lexa' | 'both';
interface Step {
  who: Who;
  pose: MascotPose;
  title: Record<'tr' | 'en', string>;
  line: Record<'tr' | 'en', string>;
}

const STEPS: Step[] = [
  {
    who: 'lexo', pose: 'merhaba',
    title: { tr: "Lexis'e Hoş Geldin!", en: 'Welcome to Lexis!' },
    line: {
      tr: 'Selam! Ben Lexo. Yanımdaki de kardeşim Lexa. Dil öğrenme yolculuğuna birlikte çıkıyoruz!',
      en: "Hi! I'm Lexo, and this is my little sister Lexa. We're starting your language journey together!",
    },
  },
  {
    who: 'lexa', pose: 'mutlu',
    title: { tr: 'Kelime Listeni Oluştur', en: 'Build Your Word List' },
    line: {
      tr: 'Öğrenmek istediğin kelimeleri ekle. Ben onları CEFR seviyene göre düzenlerim!',
      en: 'Add the words you want to learn. I will sort them by your CEFR level!',
    },
  },
  {
    who: 'lexo', pose: 'dusunuyor',
    title: { tr: 'Oyunlarla Pratik Yap', en: 'Practice with Games' },
    line: {
      tr: 'Wordle, rol yapma, cümle kurma... Bir de bizim oyunlarımız var: Hazine Avı, Balon Patlat ve daha fazlası!',
      en: 'Wordle, roleplay, sentence building... and our own games too: Treasure Hunt, Balloon Pop and more!',
    },
  },
  {
    who: 'lexa', pose: 'merhaba',
    title: { tr: "Flashcard'larla Tekrar Et", en: 'Review with Flashcards' },
    line: {
      tr: 'Kartları çevir, telaffuzu dinle. Akıllı tekrar seni tam zamanında hatırlatır!',
      en: 'Flip the cards and listen to pronunciation. Smart repetition reminds you at just the right time!',
    },
  },
  {
    who: 'lexo', pose: 'mutlu',
    title: { tr: 'İlerlemeni Takip Et', en: 'Track Your Progress' },
    line: {
      tr: 'Seviye rozetin, XP’in ve çalışma takvimin gelişimini gösterir. Her gün biraz, büyük fark!',
      en: 'Your level badge, XP and activity calendar show how far you have come. A little every day makes a big difference!',
    },
  },
  {
    who: 'lexa', pose: 'mutlu',
    title: { tr: 'Bizim Dünyamız', en: 'Our World' },
    line: {
      tr: "Ana ekrandaki Lexo & Lexa kutusunda çizgi filmimizi izle, kitabımızı oku, Günlük Macera'yı oyna ve seri yap!",
      en: 'In the Lexo & Lexa tile on the home screen, watch our cartoon, read our book, play the Daily Adventure and build a streak!',
    },
  },
  {
    who: 'both', pose: 'mutlu',
    title: { tr: 'Hazır mısın?', en: 'Ready?' },
    line: {
      tr: 'Hadi başlayalım! Bol şans, yanındayız!',
      en: "Let's go! Good luck, we're right here with you!",
    },
  },
];

const UI: Record<'tr' | 'en' | 'nl' | 'ko' | 'zh', { next: string; back: string; start: string; help: string }> = {
  tr: { next: 'İleri', back: 'Geri', start: 'Başlayalım!', help: 'Tanıtım turu' },
  en: { next: 'Next', back: 'Back', start: "Let's start!", help: 'Guided tour' },
  nl: { next: 'Volgende', back: 'Terug', start: "Laten we beginnen!", help: 'Rondleiding' },
  ko: { next: '다음', back: '뒤로', start: "시작해 볼까요!", help: '가이드 투어' },
  zh: { next: '下一步', back: '返回', start: "开始吧！", help: '引导教程' },
};

const BUBBLE: Record<'lexo' | 'lexa', { bg: string; border: string; name: string }> = {
  lexo: { bg: '#F1ECFD', border: '#CBB9F5', name: '#6D4FC2' },
  lexa: { bg: '#E3F6F3', border: '#9FDDD3', name: '#1F8C80' },
};

// showTrigger: dashboard.tsx bu bileşeni showTrigger={false} ile kullanıyor — ilk ziyarette otomatik
// açılma korunur, sadece elle-yeniden-açma ikonu (helpBtn) çizilmez.
export function OnboardingTour({ showTrigger = true }: { showTrigger?: boolean }) {
  const c = useThemeColors();
  const { locale } = useLocale();
  const lang: 'tr' | 'en' = locale === 'tr' ? 'tr' : 'en';
  const ui = UI[(locale in UI ? locale : 'en') as keyof typeof UI];
  const [visible, setVisible] = useState(false);
  const [step, setStep] = useState(0);

  useEffect(() => {
    bulkStorage.getItem(SEEN_KEY).then((seen) => {
      if (!seen) setVisible(true);
    });
  }, []);

  function close() {
    bulkStorage.setItem(SEEN_KEY, '1');
    setVisible(false);
    setStep(0);
  }

  const cur = STEPS[step];
  const tone = BUBBLE[cur.who === 'both' ? 'lexa' : cur.who];
  const speaker = cur.who === 'both' ? 'Lexo & Lexa' : cur.who === 'lexo' ? 'Lexo' : 'Lexa';

  return (
    <>
      {showTrigger && (
        <Pressable
          onPress={() => {
            setStep(0);
            setVisible(true);
          }}
          style={({ pressed }) => [styles.helpBtn, { backgroundColor: c.surface, borderColor: c.border, opacity: pressed ? 0.7 : 1 }]}
          accessibilityLabel={ui.help}
        >
          <CircleHelp color={c.textMuted} size={16} />
        </Pressable>
      )}

      <Modal visible={visible} transparent animationType="fade" onRequestClose={close}>
        <View style={styles.backdrop}>
          <View style={[styles.card, { backgroundColor: c.surface }]}>
            <Pressable onPress={close} style={styles.closeBtn} hitSlop={8}>
              <X color={c.textMuted} size={16} />
            </Pressable>

            <View style={styles.center}>
              <Text style={[styles.title, { color: c.text }]}>{cur.title[lang]}</Text>

              <View style={{ flexDirection: 'row' }}>
                {cur.who === 'both' ? (
                  <>
                    <AnimatedMascot who="lexo" pose={cur.pose} size={84} anim="bounce" trigger={`a${step}`} />
                    <AnimatedMascot who="lexa" pose={cur.pose} size={84} anim="bounce" trigger={`b${step}`} />
                  </>
                ) : (
                  <AnimatedMascot who={cur.who} pose={cur.pose} size={96} anim="bounce" trigger={`s${step}`} />
                )}
              </View>

              {/* Konuşma balonu: kuyruk maskota doğru bakar */}
              <View style={[styles.bubble, { backgroundColor: tone.bg, borderColor: tone.border }]}>
                <View style={[styles.tail, { backgroundColor: tone.bg, borderColor: tone.border }]} />
                <Text style={{ color: tone.name, fontSize: 11, fontWeight: '800', textTransform: 'uppercase', marginBottom: 2 }}>{speaker}</Text>
                <Text style={{ color: '#1F2937', fontSize: 14, lineHeight: 20 }}>{cur.line[lang]}</Text>
              </View>

              <View style={styles.dots}>
                {STEPS.map((_, i) => (
                  <View key={i} style={[styles.dot, { width: i === step ? 18 : 6, backgroundColor: i === step ? c.primary : c.border }]} />
                ))}
              </View>

              <View style={styles.btnRow}>
                {step > 0 && (
                  <Pressable
                    onPress={() => setStep((s) => s - 1)}
                    style={({ pressed }) => [styles.btnOutline, { borderColor: c.border, opacity: pressed ? 0.7 : 1 }]}
                  >
                    <Text style={{ color: c.text, fontSize: 14, fontWeight: '600' }}>{ui.back}</Text>
                  </Pressable>
                )}
                <Pressable
                  onPress={() => (step === STEPS.length - 1 ? close() : setStep((s) => s + 1))}
                  style={({ pressed }) => [styles.btnFilled, { backgroundColor: c.primary, opacity: pressed ? 0.85 : 1 }]}
                >
                  <Text style={{ color: '#FFFFFF', fontSize: 14, fontWeight: '600' }}>{step === STEPS.length - 1 ? ui.start : ui.next}</Text>
                </Pressable>
              </View>
            </View>
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  helpBtn: { width: 36, height: 36, borderRadius: radius.lg, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', alignItems: 'center', justifyContent: 'center', padding: spacing.lg },
  card: { width: '100%', maxWidth: 360, borderRadius: radius.lg + 4, padding: spacing.lg },
  closeBtn: { position: 'absolute', top: spacing.md, right: spacing.md, zIndex: 1 },
  center: { alignItems: 'center', gap: spacing.sm + 2, marginTop: spacing.xs },
  title: { fontSize: 16, fontWeight: '700', textAlign: 'center' },
  bubble: { width: '100%', borderWidth: 1, borderRadius: radius.lg, paddingHorizontal: spacing.md, paddingVertical: spacing.sm + 2 },
  tail: { position: 'absolute', top: -7, alignSelf: 'center', left: '50%', marginLeft: -6, width: 12, height: 12, borderLeftWidth: 1, borderTopWidth: 1, transform: [{ rotate: '45deg' }] },
  dots: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 2 },
  dot: { height: 6, borderRadius: 3 },
  btnRow: { flexDirection: 'row', gap: spacing.sm, width: '100%', marginTop: spacing.xs },
  btnOutline: { flex: 1, borderWidth: 1, borderRadius: radius.md, paddingVertical: spacing.sm + 2, alignItems: 'center' },
  btnFilled: { flex: 1, borderRadius: radius.md, paddingVertical: spacing.sm + 2, alignItems: 'center' },
});
