// src/components/teach/Announcements.tsx — Öğrenci: sınıf duyuruları. Duyuru yoksa hiçbir şey göstermez.
import React from 'react';
import { Text, View } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { teachApi } from '@/api/teach';
import { spacing } from '@/constants/theme';
import { Card, Label, useWS } from '@/components/wordsets/ws';
import { teachDate, useTeachT } from '@/components/teach/shell';

export function Announcements() {
  const { t, locale } = useTeachT();
  const th = useWS();
  const { data } = useQuery({ queryKey: ['teach-announcements'], queryFn: teachApi.myAnnouncements, retry: false });
  if (!data || data.length === 0) return null;
  return (
    <View style={{ gap: spacing.sm, marginBottom: spacing.sm }}>
      <Label>{t.announcements}</Label>
      {data.map((a) => (
        <Card key={a.id}>
          <Text style={{ color: th.text, fontWeight: '800' }}>{a.title}</Text>
          <Text style={{ color: th.text, fontSize: 13, marginVertical: 4 }}>{a.body}</Text>
          <Text style={{ color: th.muted, fontSize: 12 }}>{a.class_name} · {teachDate(a.created_at, locale)}</Text>
        </Card>
      ))}
    </View>
  );
}
