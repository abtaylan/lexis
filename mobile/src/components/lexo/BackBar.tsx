// src/components/lexo/BackBar.tsx — MOBİL STANDART GERİ BUTONU (güncelleme: 6 Aralık 2026).
// KURAL (mobilde HER YERDE): geri butonu MAVİ (c.primary; ÇOCUK MODUNDA turuncu — tema mavisiyle karışmasın, 13 Aralık 2026), tam genişlikte kutu; sayfanın ALTINDA durur
// (üstte ayrı beyaz "Geri" hapı/ikon konmaz); basınca ANA MENÜYE değil, gelinen ÖNCEKİ EKRANA döner
// (ör. kitap okuyucu → sezon bölüm listesi). Önceki ekran parametre gerektiriyorsa `fallback` nesne olarak verilir:
// { pathname, params }. Yeni ekranlarda NavActions.tsx'deki BackButton/HomeButton kullanılmaz, BackBar kullanılır.
// 12 Aralık 2026: Geri = bir ÜST EKRAN (lib/navParent.ts). `fallback` verilmezse otomatik hesaplanır.
// DİKKAT: (app) bir Tabs düzeni; router.back() sekme geçmişinde ilk sekmeye (dashboard) döndüğü için
// kullanılmaz. Her ekran `fallback` olarak KENDİ ÜST MENÜSÜNÜ verir ve buton doğrudan oraya gider.
import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { useRouter, usePathname } from 'expo-router';
import { ChevronLeft } from 'lucide-react-native';
import { useLocale } from '@/i18n';
import { useThemeColors } from '@/hooks/useThemeColors';
import { radius, spacing } from '@/constants/theme';
import { getParentRoute, getKidParentRoute } from '@/lib/navParent';
import { runBackHandler } from '@/lib/navBack';
import { useIsKidMode } from '@/store/kidMode';

const LABEL: Record<string, string> = { tr: 'Geri', en: 'Back', es: 'Atrás', fr: 'Retour', de: 'Zurück', it: 'Indietro', pt: 'Voltar', nl: 'Terug', ru: 'Назад', ja: '戻る', ko: '뒤로', zh: '返回', ar: 'رجوع' };

export type BackTarget = string | { pathname: string; params?: Record<string, string> };

export function BackBar({ fallback, onPress }: { fallback?: BackTarget; onPress?: () => void }) {
  const router = useRouter();
  const pathname = usePathname();
  const { locale } = useLocale();
  const c = useThemeColors();
  const kid = useIsKidMode(); // çocuk modunda tema mavisiyle karışmasın diye turuncu
  const label = LABEL[locale] ?? LABEL.en;
  return (
    <View style={{ marginTop: spacing.xl, marginBottom: spacing.lg }}>
      <Pressable
        onPress={() => {
          if (onPress) return onPress();
          // Ekran içi bir üst aşama varsa önce o (ekran değişmez); yoksa bir ÜST EKRAN.
          if (runBackHandler()) return;
          if (kid) {
            // Çocuk modunda yetişkin rotasına asla gitme: fallback çocuk ekranı değilse çocuk hiyerarşisinden bir üst ekran.
            const f = typeof fallback === 'string' ? fallback : fallback?.pathname;
            router.navigate((f && f.startsWith('/(app)/kids') ? fallback : getKidParentRoute(pathname)) as never);
            return;
          }
          router.navigate((fallback ?? getParentRoute(pathname)) as never);
        }}
        accessibilityRole="button"
        accessibilityLabel={label}
        style={({ pressed }) => ({
          flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: 14,
          borderRadius: radius.lg, backgroundColor: kid ? '#FF8A3D' : c.primary, opacity: pressed ? 0.8 : 1,
          ...(kid ? { borderBottomWidth: 5, borderBottomColor: '#C85F1F' } : null),
        })}
      >
        <ChevronLeft size={20} color="#FFFFFF" />
        <Text style={{ color: '#FFFFFF', fontSize: 15, fontWeight: '800' }}>{label}</Text>
      </Pressable>
    </View>
  );
}
