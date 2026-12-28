// src/app/teach/results.tsx — Bir ödevin öğrenci sonuçları.
import React from 'react';
import { router, useLocalSearchParams } from 'expo-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { teachApi } from '@/api/teach';
import { useTeachT } from '@/components/teach/shell';
import { Btn, Card } from '@/components/wordsets/ws';
import { Empty, Muted, Screen, Strong, useAction } from '@/components/teacher/ui';

export default function TeachResults() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t } = useTeachT();
  const qc = useQueryClient();
  const q = useQuery({ queryKey: ['teach-results', id], queryFn: () => teachApi.results(id), enabled: !!id });
  const { busy, confirm } = useAction();
  const d = q.data;
  return (
    <Screen title={d?.assignment.title} back="/teach/assignments" loading={q.isLoading} error={q.isError} onRetry={() => q.refetch()} refreshing={q.isRefetching} onRefresh={() => q.refetch()}>
      {d ? (
        <>
          {d.items.length === 0 ? <Empty text={t.noStudents} /> : null}
          {d.items.map((r) => (
            <Card key={r.user_id} accent={r.status === 'completed'}>
              <Strong>{r.username ?? '—'}</Strong>
              <Muted>
                {r.status === 'completed' ? t.done : t.pending}
                {r.late ? ` · ${t.late}` : ''}
                {r.score !== null ? ` · ${t.score}: ${r.score}` : ''}
                {r.attempts ? ` · ${t.attempts}: ${r.attempts}` : ''}
              </Muted>
            </Card>
          ))}
          <Btn danger label={t.delete} disabled={busy} onPress={() => confirm(async () => {
            await teachApi.removeAssignment(id);
            qc.invalidateQueries({ queryKey: ['teach-assignments'] });
            router.navigate('/teach/assignments' as never);
          })} />
        </>
      ) : null}
    </Screen>
  );
}
