// src/app/(app)/teach-results.tsx — Ödev sonuçları (öğretmen).
import React from 'react';
import { Text, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { teachApi } from '@/api/teach';
import { spacing } from '@/constants/theme';
import { Card, useWS } from '@/components/wordsets/ws';
import { TeachShell, useTeachT } from '@/components/teach/shell';

export default function TeachResults() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t } = useTeachT();
  const th = useWS();
  const q = useQuery({ queryKey: ['teach-results', id], queryFn: () => teachApi.results(String(id)), enabled: !!id });
  const d = q.data;
  return (
    <TeachShell title={d?.assignment.title ?? 'Lexis Teach'} back="/(app)/teach" loading={q.isLoading} error={q.isError} onRetry={() => q.refetch()}>
      {d ? (
        <View style={{ gap: spacing.sm }}>
          {d.items.length === 0 ? <Text style={{ color: th.muted }}>{t.noStudents}</Text> : null}
          {d.items.map((r) => (
            <Card key={r.user_id}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: spacing.sm }}>
                <Text style={{ color: th.text, fontWeight: '800', flex: 1 }}>{r.username ?? '—'}</Text>
                <Text style={{ color: r.status === 'completed' ? th.good : th.muted, fontWeight: '800' }}>
                  {r.status === 'completed' ? t.done : t.pending}{r.late ? ` · ${t.late}` : ''}{r.score !== null ? ` · %${Math.round(r.score)}` : ''}
                </Text>
              </View>
            </Card>
          ))}
        </View>
      ) : null}
    </TeachShell>
  );
}
