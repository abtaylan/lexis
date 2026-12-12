// src/components/kids/KidModeEntryCard.tsx — yetişkin dashboard'ında "Çocuk modu" giriş kartı (12 Aralık 2026).
// İlk açışta ebeveyn PIN'i belirlenir; sonraki açışlarda doğrudan geçilir (PIN yalnızca çıkışta sorulur).
import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { router } from 'expo-router';
import { useLocale } from '@/i18n';
import { kidT } from '@/lib/kidStrings';
import { useKidMode } from '@/store/kidMode';
import { useThemeColors } from '@/hooks/useThemeColors';
import { radius, spacing } from '@/constants/theme';
import { LexoLexaMascot } from '@/components/LexoLexaMascot';
import { KidPinModal } from '@/components/kids/KidPinModal';

export function KidModeEntryCard() {
  const { locale } = useLocale();
  const t = kidT(locale);
  const c = useThemeColors();
  const { hasPin, enterKidMode } = useKidMode();
  const [pinOpen, setPinOpen] = useState(false);

  async function start() {
    await enterKidMode();
    router.replace('/(app)/kids' as Parameters<typeof router.replace>[0]);
  }

  return (
    <>
      <View style={{ borderRadius: radius.lg, borderWidth: 1, borderColor: c.border, backgroundColor: c.surface, padding: spacing.md, marginBottom: spacing.md }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
          <View style={{ flexDirection: 'row' }}>
            <LexoLexaMascot who="lexo" pose="mutlu" size={44} />
            <LexoLexaMascot who="lexa" pose="merhaba" size={44} style={{ marginLeft: -10 }} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 16, fontWeight: '800', color: c.text }}>{t.modeName}</Text>
            <Text style={{ fontSize: 12, color: c.textMuted, marginTop: 2 }}>{t.entryDesc}</Text>
          </View>
        </View>
        <Pressable
          accessibilityRole="button"
          onPress={() => (hasPin ? void start() : setPinOpen(true))}
          style={{ marginTop: spacing.md, alignSelf: 'stretch', alignItems: 'center', borderRadius: 14, backgroundColor: '#FF8A3D', paddingVertical: 12, borderBottomWidth: 4, borderBottomColor: '#C85F1F' }}
        >
          <Text style={{ color: '#fff', fontWeight: '800', fontSize: 15 }}>{t.entryBtn}</Text>
        </Pressable>
      </View>
      {pinOpen && (
        <KidPinModal
          mode="create"
          onCancel={() => setPinOpen(false)}
          onDone={() => {
            setPinOpen(false);
            void start();
          }}
        />
      )}
    </>
  );
}
