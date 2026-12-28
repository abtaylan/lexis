// src/components/teacher/ui.tsx — Lexis Teach (öğretmen alanı) ortak parçaları. Lexis'ten ayrı alan: app/teach/*.
import React, { useState } from 'react';
import { ActivityIndicator, Alert, KeyboardAvoidingView, Platform, RefreshControl, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useQuery } from '@tanstack/react-query';
import { GraduationCap } from 'lucide-react-native';
import { teachApi, type TeachClass } from '@/api/teach';
import { useThemeColors } from '@/hooks/useThemeColors';
import { radius, spacing } from '@/constants/theme';
import { BackBar, type BackTarget } from '@/components/lexo/BackBar';
import { Btn, Card, Chip } from '@/components/wordsets/ws';
import { useTeachT } from '@/components/teach/shell';

export const BRAND = '#3B5BDB';
export const NAVY = '#0B1330';
export const TONES = {
  blue: ['#DCE6FF', '#3B5BDB'], green: ['#D5F5E6', '#0F766E'], amber: ['#FFEBC2', '#B45309'],
  purple: ['#EDE4FF', '#7C3AED'], sky: ['#D9F0FF', '#0369A1'], lime: ['#E7F5D0', '#4D7C0F'], rose: ['#FFE0E6', '#BE123C'],
} as const;
export type Tone = keyof typeof TONES;

export function Logo() {
  const c = useThemeColors();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
      <View style={{ width: 34, height: 34, borderRadius: 10, backgroundColor: BRAND, alignItems: 'center', justifyContent: 'center' }}>
        <GraduationCap size={20} color="#FFFFFF" />
      </View>
      <Text style={{ fontSize: 18, fontWeight: '800', color: c.text as string }}>Lexis <Text style={{ color: BRAND }}>Teach</Text></Text>
    </View>
  );
}

export function Screen({ title, back, loading, error, onRetry, refreshing, onRefresh, children }: {
  title?: string; back: BackTarget; loading?: boolean; error?: boolean; onRetry?: () => void; refreshing?: boolean; onRefresh?: () => void; children?: React.ReactNode;
}) {
  const c = useThemeColors();
  const { t } = useTeachT();
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: c.background as string }} edges={['top']}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          contentContainerStyle={{ padding: spacing.lg }}
          keyboardShouldPersistTaps="handled"
          refreshControl={onRefresh ? <RefreshControl refreshing={!!refreshing} onRefresh={onRefresh} /> : undefined}
        >
          <Logo />
          {title ? <Text accessibilityRole="header" style={{ fontSize: 22, fontWeight: '800', color: c.text as string, marginTop: spacing.md }}>{title}</Text> : null}
          <View style={{ height: spacing.md }} />
          {loading ? (
            <View style={{ paddingVertical: spacing.xl * 2, alignItems: 'center' }}><ActivityIndicator color={BRAND} /></View>
          ) : error ? (
            <View style={{ alignItems: 'center', gap: spacing.sm, paddingVertical: spacing.xl }}>
              <Text style={{ color: c.textMuted as string }}>{t.error}</Text>
              <Btn label={t.again} onPress={onRetry} />
            </View>
          ) : <View style={{ gap: spacing.sm }}>{children}</View>}
          <BackBar fallback={back} />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

export function Muted({ children }: { children: React.ReactNode }) {
  const c = useThemeColors();
  return <Text style={{ color: c.textMuted as string, fontSize: 13 }}>{children}</Text>;
}
export function Strong({ children }: { children: React.ReactNode }) {
  const c = useThemeColors();
  return <Text style={{ color: c.text as string, fontSize: 15, fontWeight: '800' }}>{children}</Text>;
}
export function Empty({ text }: { text: string }) {
  return <Card><Muted>{text}</Muted></Card>;
}

/** Sunucu hatasını göster; işlem sürerken düğmeler kilitlensin. */
export function useAction() {
  const { t } = useTeachT();
  const [busy, setBusy] = useState(false);
  const run = async (fn: () => Promise<unknown>) => {
    setBusy(true);
    try { await fn(); return true; }
    catch (e: unknown) {
      const detail = (e as { response?: { data?: { detail?: unknown } } })?.response?.data?.detail;
      Alert.alert(typeof detail === 'string' ? detail : t.error);
      return false;
    } finally { setBusy(false); }
  };
  const confirm = (fn: () => Promise<unknown>) => Alert.alert(t.confirm, undefined, [
    { text: '✕', style: 'cancel' },
    { text: t.delete, style: 'destructive', onPress: () => { void run(fn); } },
  ]);
  return { busy, run, confirm };
}

/** Sınıf seçimi gerektiren ekranlar için. */
export function ClassPicker({ initial, children }: { initial?: string; children: (classId: string, cls: TeachClass) => React.ReactNode }) {
  const { t } = useTeachT();
  const q = useQuery({ queryKey: ['teach-classes'], queryFn: teachApi.classes });
  const [picked, setPicked] = useState(initial ?? '');
  if (q.isLoading) return <ActivityIndicator color={BRAND} />;
  if (q.isError) return <Btn label={t.again} onPress={() => q.refetch()} />;
  const classes = (q.data ?? []).filter((c) => !c.archived);
  const cls = classes.find((c) => c.id === picked) ?? classes[0];
  if (!cls) return <Empty text={t.noClasses} />;
  return (
    <View style={{ gap: spacing.sm }}>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', borderRadius: radius.md }}>
        {classes.map((c) => <Chip key={c.id} label={c.name} on={c.id === cls.id} onPress={() => setPicked(c.id)} />)}
      </View>
      <React.Fragment key={cls.id}>{children(cls.id, cls)}</React.Fragment>
    </View>
  );
}
