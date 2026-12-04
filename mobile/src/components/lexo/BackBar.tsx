// src/components/lexo/BackBar.tsx — Lexo & Lexa bölümlerinde "önceki menüye dön" butonu (5 Aralık 2026).
// Kullanıcı: "bu ekranlardan bir önceki menüye dönüş için buton yok, sürekli ana sayfa iconuna basıyoruz".
// Genel ScreenNavBar (24 Eylül 2026'da tüm ekranlardan bilerek kaldırıldı) YERİNE yalnızca Lexo & Lexa
// alanında kullanılır. Geçmiş varsa router.back(); yoksa (doğrudan açıldıysa) `fallback` rotasına gider.
import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { ChevronLeft } from 'lucide-react-native';
import { useLocale } from '@/i18n';
import { useThemeColors } from '@/hooks/useThemeColors';
import { spacing } from '@/constants/theme';

const LABEL: Record<string, string> = { tr: 'Geri', en: 'Back', es: 'Atrás', fr: 'Retour', de: 'Zurück', it: 'Indietro', pt: 'Voltar', nl: 'Terug', ru: 'Назад', ja: '戻る', ko: '뒤로', zh: '返回', ar: 'رجوع' };

export function BackBar({ fallback = '/(app)/lexo-lexa-hub' }: { fallback?: string }) {
  const router = useRouter();
  const { locale } = useLocale();
  const c = useThemeColors();
  const onPress = () => {
    if (router.canGoBack()) router.back();
    else router.replace(fallback as never);
  };
  return (
    <View style={{ flexDirection: 'row', marginBottom: spacing.sm }}>
      <Pressable
        onPress={onPress}
        hitSlop={10}
        accessibilityRole="button"
        accessibilityLabel={LABEL[locale] ?? LABEL.en}
        style={({ pressed }) => ({
          flexDirection: 'row', alignItems: 'center', gap: 2, paddingVertical: 6, paddingLeft: 6, paddingRight: 12,
          borderRadius: 999, backgroundColor: c.surface, borderWidth: 1, borderColor: c.border, opacity: pressed ? 0.6 : 1,
        })}
      >
        <ChevronLeft size={18} color={c.text} />
        <Text style={{ color: c.text, fontSize: 13, fontWeight: '700' }}>{LABEL[locale] ?? LABEL.en}</Text>
      </Pressable>
    </View>
  );
}
