// src/components/teach/MyExitTickets.tsx — Öğrenci: açık çıkış biletleri. Web: web/src/components/teach/MyExitTickets.tsx.
import React, { useState } from 'react';
import { Alert, Text, View } from 'react-native';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { teachApi, type TeachMyExitTicket } from '@/api/teach';
import { teachExitT } from '@/i18n/teachExitStrings';
import { spacing } from '@/constants/theme';
import { Btn, Card, Input, Label, useWS } from '@/components/wordsets/ws';
import { useTeachT } from '@/components/teach/shell';

function Ticket({ q }: { q: TeachMyExitTicket }) {
  const { t, locale } = useTeachT();
  const x = teachExitT(locale);
  const th = useWS();
  const qc = useQueryClient();
  const [answer, setAnswer] = useState(q.answer ?? '');
  const send = useMutation({
    mutationFn: () => teachApi.answerExitTicket(q.id, answer.trim()),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['teach-exit'] }); },
    onError: () => Alert.alert(t.error),
  });
  return (
    <View style={{ gap: spacing.sm }}>
      <Label>{`${x.etTitle} · ${q.class_name}`}</Label>
      <Card accent={!q.answer}>
        <Text style={{ color: th.text, fontWeight: '800', fontSize: 15 }}>{q.question}</Text>
      </Card>
      <Input value={answer} onChangeText={(v) => setAnswer(v.slice(0, 500))} placeholder={x.etYour} multiline autoCap="sentences" />
      <Btn label={x.etSend} disabled={!answer.trim() || answer.trim() === q.answer || send.isPending} onPress={() => send.mutate()} />
    </View>
  );
}

export function MyExitTickets() {
  const { data } = useQuery({ queryKey: ['teach-exit'], queryFn: teachApi.myExitTickets, retry: false });
  return <>{(data ?? []).map((q) => <Ticket key={q.id} q={q} />)}</>;
}
