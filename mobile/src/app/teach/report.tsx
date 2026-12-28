// src/app/teach/report.tsx — Sınıf analizi: tamamlama, ortalama puan, öğrenci tablosu.
import React, { useState } from 'react';
import { Text, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { teachApi } from '@/api/teach';
import { radius, spacing } from '@/constants/theme';
import { useTeachT } from '@/components/teach/shell';
import { Btn, Card, Chip, ProgressBar } from '@/components/wordsets/ws';
import { ClassPicker, Empty, Muted, Screen, Strong, TONES, type Tone } from '@/components/teacher/ui';

function Report({ classId }: { classId: string }) {
  const { t } = useTeachT();
  const [days, setDays] = useState(30);
  const q = useQuery({ queryKey: ['teach-report', classId, days], queryFn: () => teachApi.classReport(classId, days) });
  const d = q.data;
  const kpis: [string, string | number, Tone][] = d ? [
    [t.assignments, d.totals.assignments, 'amber'],
    [t.completion, `%${Math.round(d.totals.completion_rate)}`, 'purple'],
    [t.avgScore, d.totals.avg_score === null ? '—' : Math.round(d.totals.avg_score), 'green'],
  ] : [];
  return (
    <View style={{ gap: spacing.sm }}>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
        {([[7, t.last7], [30, t.last30], [90, t.last90]] as [number, string][]).map(([n, label]) => <Chip key={n} label={label} on={days === n} onPress={() => setDays(n)} />)}
      </View>
      {q.isError ? <Btn label={t.again} onPress={() => q.refetch()} /> : null}
      {!d && !q.isError ? <Muted>{t.loading}</Muted> : null}
      {d ? (
        <>
          <View style={{ flexDirection: 'row', gap: spacing.sm }}>
            {kpis.map(([label, value, tone]) => (
              <View key={label} style={{ flex: 1, borderRadius: radius.lg, padding: spacing.sm, backgroundColor: TONES[tone][0] }}>
                <Text style={{ fontSize: 22, fontWeight: '800', color: TONES[tone][1] }}>{value}</Text>
                <Text style={{ fontSize: 11, fontWeight: '700', color: '#1E293B' }}>{label}</Text>
              </View>
            ))}
          </View>
          {d.students.length === 0 ? <Empty text={t.noStudents} /> : null}
          {d.students.map((s) => (
            <Card key={s.user_id}>
              <Strong>{s.username ?? '—'}</Strong>
              <Muted>{t.done}: {s.completed}/{s.assigned} · {t.late}: {s.late} · {t.avgScore}: {s.avg_score ?? '—'}</Muted>
              <ProgressBar value={s.completed} total={s.assigned} />
            </Card>
          ))}
        </>
      ) : null}
    </View>
  );
}

export default function TeachReportScreen() {
  const { classId } = useLocalSearchParams<{ classId?: string }>();
  const { t } = useTeachT();
  return (
    <Screen title={t.reports} back="/teach">
      <ClassPicker initial={classId}>{(id) => <Report classId={id} />}</ClassPicker>
    </Screen>
  );
}
