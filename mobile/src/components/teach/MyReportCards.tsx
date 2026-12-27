// src/components/teach/MyReportCards.tsx — Öğrenci: "Karnem". Sınıfı yoksa hiçbir şey göstermez.
import React, { useState } from 'react';
import { Text, View } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { teachApi } from '@/api/teach';
import { teachClassT } from '@/i18n/teachClassStrings';
import { spacing } from '@/constants/theme';
import { Card, Label, useWS } from '@/components/wordsets/ws';
import { teachDate, useTeachT } from '@/components/teach/shell';

export function MyReportCards() {
  const { t, locale } = useTeachT();
  const c = teachClassT(locale);
  const th = useWS();
  const [open, setOpen] = useState('');
  const { data } = useQuery({ queryKey: ['teach-report-cards'], queryFn: teachApi.myReportCards, retry: false });
  if (!data || data.length === 0) return null;
  return (
    <View style={{ gap: spacing.sm, marginBottom: spacing.sm }}>
      <Label>{c.myReport}</Label>
      {data.map((r) => (
        <Card key={r.class_id} onPress={() => setOpen(open === r.class_id ? '' : r.class_id)}>
          <Text style={{ color: th.text, fontWeight: '800' }}>{r.class_name}</Text>
          <Text style={{ color: th.muted, fontSize: 12 }}>{t.completion}: {r.completed}/{r.assigned} · {t.avgScore}: {r.avg_score ?? '—'} · {t.late}: {r.late}</Text>
          {open === r.class_id ? (
            <View style={{ marginTop: spacing.sm, gap: 4 }}>
              <Text style={{ color: th.text, fontSize: 13 }}>
                <Text style={{ fontWeight: '800' }}>{t.attendance}: </Text>
                {(['present', 'late', 'excused', 'absent'] as const).map((k) => `${c[k]} ${r.attendance[k]}`).join(' · ')}
              </Text>
              {r.items.map((a) => (
                <Text key={a.id} style={{ color: th.text, fontSize: 13 }}>
                  {a.title} · {teachDate(a.due_at, locale)} · {a.done ? t.done : t.pending}{a.score != null ? ` · ${a.score}` : ''}
                </Text>
              ))}
              {r.note ? <Text style={{ color: th.text, fontSize: 13 }}><Text style={{ fontWeight: '800' }}>{c.note}: </Text>{r.note}</Text> : null}
            </View>
          ) : null}
        </Card>
      ))}
    </View>
  );
}
