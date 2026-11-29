// src/components/AgeGateScreen.tsx — nötr yaş ekranı (neutral age screen).
//
// 18 Kasım 2026 — Google Play Aile Politikası / COPPA uyumu (bkz.
// lib/adsInit.ts + lib/ageGate.ts'teki aynı tarihli notlar): uygulama ilk
// açıldığında, auth durumundan BAĞIMSIZ olarak (bkz. app/_layout.tsx) bir
// kere gösterilir. Cevap AsyncStorage'a kaydedilir, reklam SDK'si buna göre
// çocuk-yönelimli ya da normal modda başlatılır.
//
// Google'ın rehberliğine uygun olarak soru nötr tutuldu: "13 yaşından
// büyük müsünüz?" gibi doğru cevabı ima eden bir ifade yerine doğum yılı
// soruluyor.
//
// 29 Kasım 2026 (3. düzeltme, tablet/yatay klavye) -- KeyboardAvoidingView
// TAMAMEN KALDIRILDI. Önceki iki deneme (behavior='height', sonra
// ScrollView içine sarma) tablette yatay modda işe yaramadı: KAV bir
// ScrollView'ın İÇİNDE olunca kendi yüksekliğini küçültüyor ama
// ScrollView'ın görünür alanı klavyenin arkasına kadar uzanmaya devam
// ediyor; içerik sığmayınca ortalanmış içerik hem üstten hem alttan
// taşıyor ve TextField klavyenin arkasında kalıyordu. Ayrıca Expo SDK 57
// edge-to-edge'de Android pencereyi klavye için küçültmüyor.
//
// Yeni yaklaşım (platformdan/edge-to-edge'den bağımsız, deterministik):
// klavye açıldığında, ekranın GERÇEKTE klavyeyle ne kadar örtüştüğünü
// (container'ın penceredeki alt kenarı - klavyenin üst kenarı) ölçüp
// ScrollView içeriğine o kadar alt boşluk ekliyoruz ve en alta
// kaydırıyoruz -- böylece yıl alanı + Devam Et butonu her zaman klavyenin
// hemen üstünde görünüyor. Pencere zaten küçülmüşse (eski Android) örtüşme
// 0 çıkıyor, çift boşluk oluşmuyor. Klavye açıkken 🎂 emojisi gizlenip üst
// boşluk küçültülüyor (yatay tablette dikey alan çok kısıtlı).
//
// Ekranın en altına küçük bir "JS sürümü" etiketi eklendi: hangi OTA
// paketinin cihazda gerçekten çalıştığını görebilmek için (gömülü paket mi,
// yoksa indirilen güncelleme mi). Böylece "düzeltme cihaza ulaştı mı?"
// sorusu tahmine kalmıyor.
import React, { useEffect, useRef, useState } from 'react';
import {
  Keyboard,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type KeyboardEvent,
} from 'react-native';
import * as SplashScreen from 'expo-splash-screen';
import * as Updates from 'expo-updates';
import { useLocale } from '@/i18n';
import { useThemeColors } from '@/hooks/useThemeColors';
import { spacing } from '@/constants/theme';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { TextField } from '@/components/ui/TextField';
import { Button } from '@/components/ui/Button';
import { setAgeGateAnswer } from '@/lib/ageGate';

interface AgeGateScreenProps {
  onAnswered: (isChild: boolean) => void;
}

const MIN_YEAR = 1920;

function getJsBundleLabel(): string {
  try {
    if (!Updates.isEnabled) return 'dev';
    if (Updates.isEmbeddedLaunch || !Updates.createdAt) return 'gömülü';
    const d = Updates.createdAt;
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${pad(d.getDate())}.${pad(d.getMonth() + 1)} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
  } catch {
    return '?';
  }
}

export function AgeGateScreen({ onAnswered }: AgeGateScreenProps) {
  const { mt } = useLocale();
  const c = useThemeColors();
  const [year, setYear] = useState('');
  const [error, setError] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [keyboardPad, setKeyboardPad] = useState(0);
  const [keyboardOpen, setKeyboardOpen] = useState(false);
  const containerRef = useRef<View>(null);
  const scrollRef = useRef<ScrollView>(null);

  // 29 Kasım 2026 -- native splash'i app/_layout.tsx'teki ageGateStatus
  // geçişinde DEĞİL, burada (bu ekran gerçekten mount olup boyandığında)
  // kapatıyoruz. Bu ekran ThemeProvider/LocaleProvider'ın İÇİNDE render
  // oluyor ve o ikisi kendi AsyncStorage okumaları bitene kadar `null`
  // döndürüyor; splash erken kapanırsa 1-3 sn boş/beyaz ekran görünüyordu.
  useEffect(() => {
    SplashScreen.hideAsync().catch(() => {});
  }, []);

  useEffect(() => {
    const showEvent = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hideEvent = Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';

    const onShow = (e: KeyboardEvent) => {
      const keyboardTop = e.endCoordinates.screenY;
      const keyboardHeight = e.endCoordinates.height;
      setKeyboardOpen(true);
      const node = containerRef.current;
      if (!node) {
        setKeyboardPad(keyboardHeight);
        return;
      }
      node.measureInWindow((_x, y, _w, h) => {
        let overlap = keyboardHeight;
        if (typeof y === 'number' && typeof h === 'number' && h > 0) {
          overlap = Math.max(0, y + h - keyboardTop);
        }
        setKeyboardPad(overlap > 0 ? overlap + spacing.md : 0);
        setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 60);
      });
    };

    const onHide = () => {
      setKeyboardOpen(false);
      setKeyboardPad(0);
    };

    const showSub = Keyboard.addListener(showEvent, onShow);
    const hideSub = Keyboard.addListener(hideEvent, onHide);
    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  const handleSubmit = async () => {
    const currentYear = new Date().getFullYear();
    const parsed = parseInt(year, 10);
    if (!parsed || parsed < MIN_YEAR || parsed > currentYear) {
      setError(true);
      return;
    }
    setError(false);
    setSubmitting(true);
    try {
      const answer = await setAgeGateAnswer(parsed);
      Keyboard.dismiss();
      onAnswered(answer.isChild);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    // 20 Kasım 2026 notu hâlâ geçerli: ScreenContainer'da `scroll={false}`
    // kullanılıyorsa `padded={false}` da ZORUNLU (aksi halde Yoga'da
    // belirsiz boyutlandırma -> metinler görünmüyordu). Kaydırma artık bu
    // bileşenin kendi ScrollView'ı ile yapılıyor.
    <ScreenContainer scroll={false} padded={false}>
      <View ref={containerRef} style={styles.flex} collapsable={false}>
        <ScrollView
          ref={scrollRef}
          style={styles.flex}
          contentContainerStyle={[styles.scrollContent, { paddingBottom: keyboardPad }]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={[styles.wrap, { paddingTop: keyboardOpen ? spacing.md : spacing.xxl }]}>
            {!keyboardOpen && <Text style={styles.emoji}>🎂</Text>}
            <Text style={[styles.title, { color: c.text }]}>{mt('ageGateTitle')}</Text>
            <Text style={[styles.desc, { color: c.textSecondary }]}>{mt('ageGateDesc')}</Text>

            <View style={styles.form}>
              <TextField
                label={mt('ageGateYearLabel')}
                placeholder={mt('ageGateYearPlaceholder')}
                keyboardType="number-pad"
                maxLength={4}
                value={year}
                onChangeText={(v) => {
                  setYear(v.replace(/[^0-9]/g, ''));
                  setError(false);
                }}
                error={error ? mt('ageGateInvalidYear') : undefined}
                onSubmitEditing={handleSubmit}
              />
              <Button
                title={mt('continueBtn')}
                onPress={handleSubmit}
                loading={submitting}
                disabled={year.length === 0}
              />
            </View>

            {!keyboardOpen && (
              <Text style={[styles.version, { color: c.textSecondary }]}>JS {getJsBundleLabel()}</Text>
            )}
          </View>
        </ScrollView>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  scrollContent: { flexGrow: 1 },
  wrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.lg,
  },
  emoji: { fontSize: 56, marginBottom: spacing.lg },
  title: { fontSize: 20, fontWeight: '700', textAlign: 'center' },
  desc: { fontSize: 14, textAlign: 'center', marginTop: spacing.sm, lineHeight: 20 },
  form: { width: '100%', maxWidth: 480, marginTop: spacing.xl },
  version: { fontSize: 10, marginTop: spacing.lg, opacity: 0.6 },
});