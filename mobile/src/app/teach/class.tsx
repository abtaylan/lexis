// src/app/teach/class.tsx — Tek sınıf: davet kodu, öğrenciler, kısayollar.
import React, { useCallback } from 'react';
import { Share, Text, View } from 'react-native';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { teachApi } from '@/api/teach';
import { spacing } from '@/constants/theme';
import { teachDate, useTeachT } from '@/components/teach/shell';
import { Btn, Card, Label } from '@/components/wordsets/ws';
import { BRAND, Empty, Muted, Screen, Strong, useAction } from '@/components/teacher/ui';

export default function TeachClassScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t, locale } = useTeachT();
  const q = useQuery({ queryKey: ['teach-class', id], queryFn: () => teachApi.getClass(id), enabled: !!id });
  const { refetch } = q;
  useFocusEffect(useCallback(() => { if (id) refetch(); }, [id, refetch]));
  const { busy, run, confirm } = useAction();
  const c = q.data;
  const go = (path: string) => () => router.navigate(`${path}?classId=${id}` as never);
  return (
    <Screen title={c?.name} back="/teach/classes" loading={q.isLoading} error={q.isError} onRetry={() => q.refetch()}>
      {c ? (
        <>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
            <Btn small label={t.newAssignment} onPress={go('/teach/new-assignment')} />
            <Btn small label={t.attendance} onPress={go('/teach/attendance')} />
            <Btn small label={t.reports} onPress={go('/teach/report')} />
          </View>
          <Label>{t.inviteCode}</Label>
          <Card accent>
            {c.invite ? (
              <View style={{ gap: spacing.sm }}>
                <Text selectable style={{ color: BRAND, fontSize: 30, fontWeight: '800', letterSpacing: 5, textAlign: 'center' }}>{c.invite.code}</Text>
                <Btn label={t.copyLink} onPress={() => { Share.share({ message: `https://www.lexiswords.com/j/${c.invite!.code}` }).catch(() => {}); }} />
              </View>
            ) : (
              <Btn label={t.newCode} disabled={busy} onPress={() => run(async () => { await teachApi.createInvite(id); await refetch(); })} />
            )}
          </Card>
          <Label>{t.students} ({c.students.length})</Label>
          {c.students.length === 0 ? <Empty text={t.noStudents} /> : null}
          {c.students.map((s) => (
            <Card key={s.user_id}>
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm }}>
                <View style={{ flex: 1 }}>
                  <Strong>{s.username ?? '—'}</Strong>
                  <Muted>{t.lastSeen}: {teachDate(s.last_seen_at, locale)} · {s.total_xp} XP</Muted>
                </View>
                <Btn small ghost label={t.remove} disabled={busy} onPress={() => confirm(async () => { await teachApi.removeStudent(id, s.user_id); await refetch(); })} />
              </View>
            </Card>
          ))}
        </>
      ) : null}
    </Screen>
  );
}
