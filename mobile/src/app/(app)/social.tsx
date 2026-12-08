// src/app/(app)/social.tsx — Sosyal Medya (8 Aralık 2026): hesap ikonu + adı tek kutuda.
import React from 'react';
import { Linking, Pressable, ScrollView, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { useLocale } from '@/i18n';
import { useThemeColors } from '@/hooks/useThemeColors';
import { radius, spacing } from '@/constants/theme';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { BackBar } from '@/components/lexo/BackBar';
import { LexoLexaMascot } from '@/components/LexoLexaMascot';
import { SOCIAL_ACCOUNTS, socialT } from '@/constants/socialLinks';

export default function SocialScreen() {
  const { locale } = useLocale();
  const c = useThemeColors();
  const t = socialT(locale);
  return (
    <ScreenContainer>
      <ScrollView contentContainerStyle={{ paddingBottom: spacing.xl }}>
        <View style={{ alignItems: 'center', marginBottom: spacing.md }}>
          <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: spacing.sm }}>
            <LexoLexaMascot who="lexo" pose="mutlu" size={64} />
            <LexoLexaMascot who="lexa" pose="merhaba" size={64} />
          </View>
          <Text style={{ color: c.text, fontSize: 22, fontWeight: '800', marginTop: spacing.sm }}>{t.title}</Text>
          <Text style={{ color: c.textMuted, fontSize: 13, marginTop: 2, textAlign: 'center' }}>{t.sub}</Text>
        </View>
        {SOCIAL_ACCOUNTS.map((a) => (
          <Pressable
            key={a.id}
            onPress={() => Linking.openURL(a.url)}
            style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm, borderRadius: radius.lg, borderWidth: 1, borderColor: c.border, backgroundColor: c.surface, padding: spacing.sm, marginBottom: spacing.sm }}
          >
            <View style={{ width: 48, height: 48, borderRadius: radius.md, backgroundColor: a.color, alignItems: 'center', justifyContent: 'center' }}>
              <Svg width={26} height={26} viewBox="0 0 24 24"><Path d={a.path} fill="#fff" /></Svg>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ color: c.text, fontSize: 15, fontWeight: '800' }}>{a.name}</Text>
              <Text style={{ color: c.textMuted, fontSize: 12 }} numberOfLines={1}>{a.handle}</Text>
            </View>
            <View style={{ backgroundColor: '#378ADD', borderRadius: radius.md, paddingVertical: 7, paddingHorizontal: 12 }}>
              <Text style={{ color: '#fff', fontSize: 12, fontWeight: '800' }}>{t.follow}</Text>
            </View>
          </Pressable>
        ))}
      </ScrollView>
      <BackBar fallback="/(app)/dashboard" />
    </ScreenContainer>
  );
}
