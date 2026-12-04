// src/components/lexo/BackBar.tsx — Lexo & Lexa bölümlerinde "önceki menüye dön" butonu (5 Aralık 2026).
// Sayfanın ALTINDA, tam genişlikte buton. Genel ScreenNavBar (24 Eylül 2026'da bilerek kaldırıldı) yerine
// yalnızca Lexo & Lexa alanında kullanılır.
// DİKKAT: (app) bir Tabs düzeni; router.back() sekme geçmişinde ilk sekmeye (dashboard) döndüğü için
// kullanılmaz. Her ekran `fallback` olarak KENDİ ÜST MENÜSÜNÜ verir ve buton doğrudan oraya gider.
import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { ChevronLeft } from 'lucide-react-native';
import { useLocale } from '@/i18n';
import { useThemeColors } from '@/hooks/useThemeColors';
import { radius, spacing } from '@/constants/theme';

const LABEL: Record<string, string> = { tr: 'Geri', en: 'Back', es: 'Atrás', fr: 'Retour', de: 'Zurück', it: 'Indietro', pt: 'Voltar', nl: 'Terug', ru: 'Назад', ja: '戻る', ko: '뒤로', zh: '返回', ar: 'رجوع' };

export function BackBar({ fallback = '/(app)/lexo-lexa-hub' }: { fallback?: string }) {
  const router = useRouter();
  const { locale } = useLocale();
  const c = useThemeColors();
  const label = LABEL[locale] ?? LABEL.en;
  return (
    <View style={{ marginTop: spacing.xl, marginBottom: spacing.lg }}>
      <Pressable
        onPress={() => router.navigate(fallback as never)}
        accessibilityRole="button"
        accessibilityLabel={label}
        style={({ pressed }) => ({
          flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: 14,
          borderRadius: radius.lg, backgroundColor: c.primary, opacity: pressed ? 0.8 : 1,
        })}
      >
        <ChevronLeft size={20} color="#FFFFFF" />
        <Text style={{ color: '#FFFFFF', fontSize: 15, fontWeight: '800' }}>{label}</Text>
      </Pressable>
    </View>
  );
}
