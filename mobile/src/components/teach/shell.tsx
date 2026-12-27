// src/components/teach/shell.tsx — Lexis Teach ekranlarının ortak iskeleti (altta tek Geri çubuğu). Çocuk modunda çocuk teması.
import React from 'react';
import { ActivityIndicator, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocale } from '@/i18n';
import { teachT } from '@/i18n/teachStrings';
import type { TeachType } from '@/api/teach';
import { spacing } from '@/constants/theme';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { BackBar, type BackTarget } from '@/components/lexo/BackBar';
import { Btn, useWS } from '@/components/wordsets/ws';

export const TEACH_TYPE_KEY = {
  word_set: 'tWordSet', exam_set: 'tExam', game: 'tGame', lesson: 'tLesson', essay: 'tEssay', book: 'tBook',
} as const satisfies Record<TeachType, string>;

export function useTeachT() {
  const { locale } = useLocale();
  return { t: teachT(locale), locale };
}

export const teachDate = (iso: string | null | undefined, locale: string) =>
  iso ? new Date(iso).toLocaleDateString(locale, { day: 'numeric', month: 'short' }) : '—';

export function TeachShell({ title, sub, back, loading, error, onRetry, children }: {
  title: string; sub?: string; back: BackTarget; loading?: boolean; error?: boolean; onRetry?: () => void; children?: React.ReactNode;
}) {
  const th = useWS();
  const { t } = useTeachT();
  const body = (
    <>
      <Text accessibilityRole="header" style={{ fontSize: 22, fontWeight: '800', color: th.text }}>{title}</Text>
      {sub ? <Text style={{ fontSize: 13, color: th.muted, marginTop: 4 }}>{sub}</Text> : null}
      <View style={{ height: spacing.md }} />
      {loading ? (
        <View style={{ paddingVertical: spacing.xl * 2, alignItems: 'center' }}><ActivityIndicator color={th.primary} /></View>
      ) : error ? (
        <View style={{ alignItems: 'center', gap: spacing.sm, paddingVertical: spacing.xl }}>
          <Text style={{ color: th.muted }}>{t.error}</Text>
          <Btn label={t.again} onPress={onRetry} />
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
