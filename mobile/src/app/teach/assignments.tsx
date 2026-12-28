// src/app/teach/assignments.tsx — Ödevler: liste.
import React, { useCallback } from 'react';
import { router, useFocusEffect } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { teachApi } from '@/api/teach';
import { teachDate, useTeachT } from '@/components/teach/shell';
import { Btn, Card, ProgressBar } from '@/components/wordsets/ws';
import { Empty, Muted, Screen, Strong } from '@/components/teacher/ui';

export default function TeachAssignments() {
  const { t, locale } = useTeachT();
  const q = useQuery({ queryKey: ['teach-assignments'], queryFn: () => teachApi.assignments() });
  const { refetch } = q;
  useFocusEffect(useCallback(() => { refetch(); }, [refetch]));
  return (
    <Screen title={t.allAssignments} back="/teach" loading={q.isLoading} error={q.isError} onRetry={() => q.refetch()} refreshing={q.isRefetching} onRefresh={() => q.refetch()}>
      <Btn label={t.newAssignment} onPress={() => router.navigate('/teach/new-assignment' as never)} />
      {q.data?.length === 0 ? <Empty text={t.noAssignments} /> : null}
      {(q.data ?? []).map((a) => (
        <Card key={a.id} onPress={() => router.navigate(`/teach/results?id=${a.id}` as never)}>
          <Strong>{a.title}</Strong>
          <Muted>{a.class_name} · {t.due}: {teachDate(a.due_at, locale)} · {a.completed_count}/{a.target_count}</Muted>
          <ProgressBar value={a.completed_count} total={a.target_count} />
        </Card>
      ))}
    </Screen>
  );
}
