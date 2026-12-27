// src/app/(app)/teach.tsx — Öğretmenin sade mobil görünümü: sınıf kodları ve ödev teslim durumu. Ödev verme web'de.
import React, { useCallback } from 'react';
import { Share, Text, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { teachApi } from '@/api/teach';
import { spacing } from '@/constants/theme';
import { Btn, Card, Label, ProgressBar, useWS } from '@/components/wordsets/ws';
import { TeachShell, teachDate, useTeachT } from '@/components/teach/shell';

export default function Teach() {
  const { t, locale } = useTeachT();
  const th = useWS();
  const q = useQuery({
    queryKey: ['teach-teacher'],
    queryFn: async () => {
      const classes = (await teachApi.classes()).filter((c) => !c.archived);
      const [details, assignments] = await Promise.all([Promise.all(classes.map((c) => teachApi.getClass(c.id))), teachApi.assignments()]);
      return { classes: details, assignments };
    },
  });
  const { refetch } = q;
  useFocusEffect(useCallback(() => { refetch(); }, [refetch]));
  const d = q.data;
  return (
    <TeachShell title="Lexis Teach" sub="app.lexiswords.com/teach" back="/(app)/dashboard" loading={q.isLoading} error={q.isError} onRetry={() => q.refetch()}>
      {d ? (
        <View style={{ gap: spacing.sm }}>
          <Label>{t.classList}</Label>
          {d.classes.length === 0 ? <Text style={{ color: th.muted }}>{t.noClasses}</Text> : null}
          {d.classes.map((c) => (
            <Card key={c.id}>
              <Text style={{ color: th.text, fontWeight: '800', fontSize: 16 }}>{c.name}</Text>
              <Text style={{ color: th.muted, fontSize: 12, marginBottom: spacing.sm }}>{t.students}: {c.students.length}</Text>
              {c.invite ? (
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                  <Text selectable style={{ color: th.primary, fontSize: 22, fontWeight: '800', letterSpacing: 3 }}>{c.invite.code}</Text>
                  <Btn small label={t.copyLink} onPress={() => { Share.share({ message: `https://app.lexiswords.com/join/${c.invite!.code}` }).catch(() => {}); }} />
                </View>
              ) : null}
            </Card>
          ))}
          <Label>{t.allAssignments}</Label>
          {d.assignments.length === 0 ? <Text style={{ color: th.muted }}>{t.noAssignments}</Text> : null}
          {d.assignments.map((a) => (
            <Card key={a.id} onPress={() => router.push({ pathname: '/(app)/teach-results', params: { id: a.id } } as never)}>
              <Text style={{ color: th.text, fontWeight: '800' }}>{a.title}</Text>
              <Text style={{ color: th.muted, fontSize: 12 }}>{a.class_name} · {t.due}: {teachDate(a.due_at, locale)} · {a.completed_count}/{a.target_count}</Text>
              <ProgressBar value={a.completed_count} total={a.target_count} />
            </Card>
          ))}
        </View>
      ) : null}
    </TeachShell>
  );
}
