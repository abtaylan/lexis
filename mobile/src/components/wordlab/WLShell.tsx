// src/components/wordlab/WLShell.tsx — Kelime Atölyesi ekranlarının ortak çerçevesi (9 Aralık 2026).
// Geri butonu standardı: BackBar (altta, mavi, önceki ekrana = dashboard menüsü).
import React from 'react';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';
import { useLocale, upperT } from '@/i18n';
import { wordLabT } from '@/i18n/wordLabStrings';
import { useThemeColors } from '@/hooks/useThemeColors';
import { radius, spacing } from '@/constants/theme';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { BackBar } from '@/components/lexo/BackBar';

export function WLShell({ title, sub, loading, error, onRetry, empty, children }: {
  title: string; sub: string; loading?: boolean; error?: boolean; onRetry?: () => void; empty?: boolean; children?: React.ReactNode;
}) {
  const c = useThemeColors();
  const { locale } = useLocale();
  const s = wordLabT(locale);
  return (
    <ScreenContainer>
      <Text style={{ fontSize: 11, fontWeight: '800', color: c.primary, letterSpacing: 0.5, textTransform: upperT() }}>{s.group}</Text>
      <Text style={{ fontSize: 22, fontWeight: '800', color: c.text, marginTop: 2 }}>{title}</Text>
      <Text style={{ fontSize: 13, color: c.textMuted, marginTop: 4, marginBottom: spacing.md }}>{sub}</Text>
      {loading ? (
        <View style={{ paddingVertical: spacing.xl * 2, alignItems: 'center' }}><ActivityIndicator color={c.primary} /></View>
      ) : error ? (
        <View style={{ alignItems: 'center', gap: spacing.sm, paddingVertical: spacing.xl }}>
          <Text style={{ color: c.textMuted }}>{s.err}</Text>
          <Btn label={s.retry} onPress={onRetry} />
        </View>
      ) : empty ? (
        <View style={{ alignItems: 'center', paddingVertical: spacing.xl, gap: 4 }}>
          <Text style={{ color: c.text, fontWeight: '700' }}>{s.empty}</Text>
          <Text style={{ color: c.textMuted, textAlign: 'center' }}>{s.emptyHint}</Text>
        </View>
      ) : children}
      <BackBar fallback="/(app)/dashboard" />
    </ScreenContainer>
  );
}

export function Btn({ label, onPress, disabled, ghost }: { label: string; onPress?: () => void; disabled?: boolean; ghost?: boolean }) {
  const c = useThemeColors();
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => ({
        paddingVertical: 12, paddingHorizontal: 20, borderRadius: radius.lg, alignItems: 'center',
        backgroundColor: ghost ? 'transparent' : c.primary, borderWidth: ghost ? 2 : 0, borderColor: c.border,
        opacity: disabled ? 0.5 : pressed ? 0.8 : 1,
      })}
    >
      <Text style={{ color: ghost ? c.text : '#fff', fontWeight: '800', fontSize: 14 }}>{label}</Text>
    </Pressable>
  );
}
