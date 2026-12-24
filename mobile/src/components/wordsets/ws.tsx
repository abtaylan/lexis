// src/components/wordsets/ws.tsx — "Kelime Setlerim" ortak arayüz parçaları (24 Aralık 2026).
// Web karşılığı: web/src/components/wordsets/WSUI.tsx. Çocuk modunda aynı ekranlar çocuk temasıyla (koyu lacivert + turuncu) açılır.
import React from 'react';
import { ActivityIndicator, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocale, upperT } from '@/i18n';
import { wordLabT } from '@/i18n/wordLabStrings';
import { wordSetT } from '@/i18n/wordSetStrings';
import { useThemeColors } from '@/hooks/useThemeColors';
import { useIsKidMode } from '@/store/kidMode';
import { radius, spacing } from '@/constants/theme';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { BackBar, type BackTarget } from '@/components/lexo/BackBar';

export interface WSTheme { kid: boolean; bg: string; surface: string; text: string; muted: string; primary: string; border: string; soft: string; good: string; bad: string }

export function useWS(): WSTheme {
  const c = useThemeColors();
  const kid = useIsKidMode();
  if (kid) return { kid, bg: '#14286E', surface: '#1E3A8A', text: '#FFFFFF', muted: '#AEBBEA', primary: '#FF8A3D', border: '#3B5BB5', soft: '#2A4AA0', good: '#2FB86E', bad: '#EF5B5B' };
  return { kid, bg: c.background as string, surface: c.surface as string, text: c.text as string, muted: c.textMuted as string, primary: c.primary as string, border: c.border as string, soft: c.primarySoft as string, good: c.success as string, bad: c.danger as string };
}

export function WSShell({ title, sub, back, loading, error, onRetry, children }: {
  title: string; sub?: string; back: BackTarget; loading?: boolean; error?: boolean; onRetry?: () => void; children?: React.ReactNode;
}) {
  const th = useWS();
  const { locale } = useLocale();
  const s = wordSetT(locale);
  const group = wordLabT(locale).group;
  const body = (
    <>
      <Text style={{ fontSize: 11, fontWeight: '800', color: th.primary, letterSpacing: 0.5, textTransform: upperT() }}>{group}</Text>
      <Text accessibilityRole="header" style={{ fontSize: 22, fontWeight: '800', color: th.text, marginTop: 2 }}>{title}</Text>
      {sub ? <Text style={{ fontSize: 13, color: th.muted, marginTop: 4, marginBottom: spacing.md }}>{sub}</Text> : <View style={{ height: spacing.md }} />}
      {loading ? (
        <View style={{ paddingVertical: spacing.xl * 2, alignItems: 'center' }}><ActivityIndicator color={th.primary} /></View>
      ) : error ? (
        <View style={{ alignItems: 'center', gap: spacing.sm, paddingVertical: spacing.xl }}>
          <Text style={{ color: th.muted }}>{s.err}</Text>
          <Btn label={s.retry} onPress={onRetry} />
        </View>
      ) : children}
      <BackBar fallback={back} />
    </>
  );
  if (th.kid) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: th.bg }} edges={['top']}>
        <ScrollView contentContainerStyle={{ padding: spacing.lg, paddingBottom: spacing.xxl }} keyboardShouldPersistTaps="handled">{body}</ScrollView>
      </SafeAreaView>
    );
  }
  return <ScreenContainer>{body}</ScreenContainer>;
}

export function Btn({ label, onPress, disabled, ghost, danger, small }: { label: string; onPress?: () => void; disabled?: boolean; ghost?: boolean; danger?: boolean; small?: boolean }) {
  const th = useWS();
  const bg = danger ? th.bad : th.primary;
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => ({
        paddingVertical: small ? 8 : 12, paddingHorizontal: small ? 14 : 20, borderRadius: radius.lg, alignItems: 'center',
        backgroundColor: ghost ? 'transparent' : bg, borderWidth: ghost ? 2 : 0, borderColor: th.border,
        opacity: disabled ? 0.5 : pressed ? 0.8 : 1,
      })}
    >
      <Text style={{ color: ghost ? th.text : '#fff', fontWeight: '800', fontSize: small ? 13 : 14 }}>{label}</Text>
    </Pressable>
  );
}

export function Card({ children, onPress, accent }: { children: React.ReactNode; onPress?: () => void; accent?: boolean }) {
  const th = useWS();
  const style = { borderWidth: 1, borderColor: accent ? th.primary : th.border, borderRadius: radius.lg, padding: spacing.md, backgroundColor: th.surface } as const;
  if (!onPress) return <View style={style}>{children}</View>;
  return <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => ({ ...style, opacity: pressed ? 0.85 : 1 })}>{children}</Pressable>;
}

export function Input({ value, onChangeText, placeholder, multiline, autoCap }: { value: string; onChangeText: (t: string) => void; placeholder?: string; multiline?: boolean; autoCap?: 'none' | 'sentences' }) {
  const th = useWS();
  return (
    <TextInput
      value={value}
      onChangeText={onChangeText}
      placeholder={placeholder}
      placeholderTextColor={th.muted}
      multiline={multiline}
      autoCapitalize={autoCap ?? 'none'}
      autoCorrect={false}
      style={{
        borderWidth: 1, borderColor: th.border, borderRadius: radius.md, paddingHorizontal: spacing.md, paddingVertical: 10,
        color: th.text, backgroundColor: th.surface, fontSize: 15, minHeight: multiline ? 120 : undefined, textAlignVertical: multiline ? 'top' : 'center',
      }}
    />
  );
}

export function Chip({ label, on, onPress }: { label: string; on?: boolean; onPress?: () => void }) {
  const th = useWS();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={{ paddingVertical: 7, paddingHorizontal: 12, borderRadius: radius.full, borderWidth: 1, borderColor: on ? th.primary : th.border, backgroundColor: on ? th.primary : th.surface, marginRight: 6, marginBottom: 6 }}
    >
      <Text style={{ color: on ? '#fff' : th.text, fontWeight: '700', fontSize: 13 }}>{label}</Text>
    </Pressable>
  );
}

export function Label({ children }: { children: React.ReactNode }) {
  const th = useWS();
  return <Text style={{ color: th.muted, fontSize: 12, fontWeight: '800', marginTop: spacing.md, marginBottom: 6, textTransform: upperT() }}>{children}</Text>;
}

export function ProgressBar({ value, total }: { value: number; total: number }) {
  const th = useWS();
  const pct = total > 0 ? Math.min(100, Math.round((value / total) * 100)) : 0;
  return (
    <View style={{ height: 6, borderRadius: 3, backgroundColor: th.border, overflow: 'hidden', marginTop: 8 }}>
      <View style={{ width: `${pct}%`, height: 6, backgroundColor: th.good }} />
    </View>
  );
}

/** Dil seçici: 13 dilin hepsi. */
export const WS_LANGS: { code: string; label: string }[] = [
  { code: 'en', label: 'English' }, { code: 'tr', label: 'Türkçe' }, { code: 'ar', label: 'العربية' }, { code: 'ru', label: 'Русский' },
  { code: 'de', label: 'Deutsch' }, { code: 'fr', label: 'Français' }, { code: 'es', label: 'Español' }, { code: 'it', label: 'Italiano' },
  { code: 'ja', label: '日本語' }, { code: 'pt', label: 'Português' }, { code: 'nl', label: 'Nederlands' }, { code: 'ko', label: '한국어' }, { code: 'zh', label: '中文' },
];
export function LangPicker({ value, onChange }: { value: string; onChange: (c: string) => void }) {
  return <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>{WS_LANGS.map((l) => <Chip key={l.code} label={l.label} on={value === l.code} onPress={() => onChange(l.code)} />)}</View>;
}

export function langLabel(code: string): string { return WS_LANGS.find((l) => l.code === code)?.label ?? code; }
