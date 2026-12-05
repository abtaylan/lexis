// src/components/ui/NavActions.tsx — ikon boyutu standardı (5 Aralık 2026).
// !! 6 Aralık 2026 GERİ BUTONU KURALI: ekranlarda geri butonu için artık components/lexo/BackBar.tsx kullanılır
// (MAVİ tam genişlik kutu, sayfanın ALTINDA, ÖNCEKİ ekrana döner). Üstte beyaz "Geri" hapı konmaz.
// Bu dosyadaki BackButton yalnızca eski ekranlarda kalmıştır; yeni ekranlarda kullanma.
// Kullanıcı isteği: "Mobil uygulamada tüm geri ve ana menü iconları standart hale gelmeli ve
// profesyonel gösterim de olmalı." Daha önce her ekran kendi ikonunu/boyutunu/rengini kullanıyordu
// (ArrowLeft 16/18/20/22, Home 16/20, "← Geri" metni). Artık hepsi buradan gelir:
//   <BackButton onPress={...} />            -> 40x40 yuvarlak, ChevronLeft 22 (ikon-only; başlık satırları için)
//   <HomeButton />                          -> 40x40 yuvarlak, Home 20, dashboard'a gider
//   <BackButton onPress={...} withLabel />  -> ikon + "Geri" yazılı hap (akış içi / boş-hata durumları için)
// NOT: ScreenNavBar (24 Eylül 2026'da bilerek kaldırıldı) geri getirilmedi; bu butonlar yalnızca
// ekranların zaten sahip olduğu geri/ana menü noktalarında kullanılır.
import React from 'react';
import { Pressable, StyleSheet, Text, type StyleProp, type ViewStyle } from 'react-native';
import { useRouter } from 'expo-router';
import { ChevronLeft, Home } from 'lucide-react-native';
import { useLocale } from '@/i18n';
import { useThemeColors } from '@/hooks/useThemeColors';
import { radius, spacing } from '@/constants/theme';

const BACK_LABEL: Record<string, string> = {
  tr: 'Geri', en: 'Back', es: 'Atrás', fr: 'Retour', de: 'Zurück', it: 'Indietro', pt: 'Voltar',
  nl: 'Terug', ru: 'Назад', ja: '戻る', ko: '뒤로', zh: '返回', ar: 'رجوع',
};
const HOME_LABEL: Record<string, string> = {
  tr: 'Ana Menü', en: 'Home', es: 'Inicio', fr: 'Accueil', de: 'Startseite', it: 'Home', pt: 'Início',
  nl: 'Start', ru: 'Главная', ja: 'ホーム', ko: '홈', zh: '主页', ar: 'الرئيسية',
};

interface NavButtonProps {
  onPress?: () => void;
  /** true ise ikonun yanında yazı da gösterilir (hap görünümü). */
  withLabel?: boolean;
  /** true (withLabel ile) ise buton satırın tüm genişliğine yayılır (sonuç/hata kartlarındaki alt butonlar). */
  fullWidth?: boolean;
  /** withLabel için özel yazı (verilmezse yerel dildeki "Geri" / "Ana Menü"). */
  label?: string;
  style?: StyleProp<ViewStyle>;
}

function NavButton({
  icon: Icon, iconSize, defaultLabel, onPress, withLabel, fullWidth, label, style,
}: NavButtonProps & { icon: typeof ChevronLeft; iconSize: number; defaultLabel: string }) {
  const c = useThemeColors();
  const text = label ?? defaultLabel;
  return (
    <Pressable
      onPress={onPress}
      hitSlop={8}
      accessibilityRole="button"
      accessibilityLabel={text}
      style={({ pressed }) => [
        withLabel ? styles.pill : styles.round,
        withLabel && fullWidth ? styles.pillFull : null,
        { backgroundColor: c.surface, borderColor: c.border, opacity: pressed ? 0.7 : 1 },
        style,
      ]}
    >
      <Icon size={iconSize} color={c.textSecondary} strokeWidth={2.2} />
      {withLabel ? <Text style={[styles.pillText, { color: c.textSecondary }]}>{text}</Text> : null}
    </Pressable>
  );
}

export function BackButton({ onPress, ...rest }: NavButtonProps) {
  const router = useRouter();
  const { locale } = useLocale();
  return (
    <NavButton
      icon={ChevronLeft}
      iconSize={22}
      defaultLabel={BACK_LABEL[locale] ?? BACK_LABEL.en}
      onPress={onPress ?? (() => router.back())}
      {...rest}
    />
  );
}

export function HomeButton({ onPress, ...rest }: NavButtonProps) {
  const router = useRouter();
  const { locale } = useLocale();
  return (
    <NavButton
      icon={Home}
      iconSize={20}
      defaultLabel={HOME_LABEL[locale] ?? HOME_LABEL.en}
      onPress={onPress ?? (() => router.replace('/(app)/dashboard'))}
      {...rest}
    />
  );
}

const styles = StyleSheet.create({
  round: {
    width: 40, height: 40, borderRadius: 20, borderWidth: 1,
    alignItems: 'center', justifyContent: 'center',
  },
  pill: {
    flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', gap: spacing.xs,
    height: 40, paddingHorizontal: spacing.md, borderRadius: radius.lg, borderWidth: 1,
  },
  pillFull: { alignSelf: 'stretch', justifyContent: 'center' },
  pillText: { fontSize: 13, fontWeight: '700' },
});
