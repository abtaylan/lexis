// src/components/teach/MyQuestions.tsx — Öğrenci: öğretmene soru sor, yanıtları gör. Web: web/src/components/teach/MyQuestions.tsx.
import React, { useState } from 'react';
import { Alert, Pressable, Text, View } from 'react-native';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { teachApi, type TeachMyClass } from '@/api/teach';
import { teachQuestionT } from '@/i18n/teachQuestionStrings';
import { spacing } from '@/constants/theme';
import { Btn, Card, Input, Label, useWS } from '@/components/wordsets/ws';
import { teachDate, useTeachT } from '@/components/teach/shell';

export function MyQuestions({ classes }: { classes: TeachMyClass[] }) {
  const { t, locale } = useTeachT();
  const x = teachQuestionT(locale);
  const th = useWS();
  const qc = useQueryClient();
  const { data } = useQuery({ queryKey: ['teach-questions'], queryFn: teachApi.myQuestions, retry: false });
  const [classId, setClassId] = useState('');
  const [body, setBody] = useState('');
  const send = useMutation({
    mutationFn: () => teachApi.askQuestion(classId || classes[0].id, body.trim()),
    onSuccess: () => { setBody(''); qc.invalidateQueries({ queryKey: ['teach-questions'] }); },
    onError: () => Alert.alert(t.error),
  });
  if (classes.length === 0) return null;
  const id = classId || classes[0].id;
  return (
    <View style={{ gap: spacing.sm }}>
      <Label>{x.qAsk}</Label>
      {classes.length > 1 ? (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
          {classes.map((c) => (
            <Pressable key={c.id} accessibilityRole="button" accessibilityState={{ selected: c.id === id }} onPress={() => setClassId(c.id)}>
              <Text style={{ color: c.id === id ? th.primary : th.muted, fontWeight: '800' }}>{c.name}</Text>
            </Pressable>
          ))}
        </View>
      ) : null}
      <Input value={body} onChangeText={(v) => setBody(v.slice(0, 1000))} placeholder={x.qHint} multiline autoCap="sentences" />
      <Btn label={x.qSend} disabled={body.trim().length < 2 || send.isPending} onPress={() => send.mutate()} />
      {(data ?? []).map((q) => (
        <Card key={q.id}>
          <Text style={{ color: th.text, fontSize: 14 }}>{q.body}</Text>
          <Text style={{ color: th.muted, fontSize: 12 }}>{teachDate(q.created_at, locale)}</Text>
          <Text style={{ color: q.answer ? th.good : th.muted, fontSize: 14, fontWeight: q.answer ? '700' : '400', marginTop: 4 }}>{q.answer ?? x.qWaiting}</Text>
        </Card>
      ))}
    </View>
  );
}
