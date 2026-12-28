// src/app/teach/exit-ticket.tsx — Çıkış bileti: ders sonunda tek soru.
import React, { useState } from 'react';
import { View } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { teachApi } from '@/api/teach';
import { teachToolT } from '@/i18n/teacherToolStrings';
import { teachDate, useTeachT } from '@/components/teach/shell';
import { Btn, Card, Input } from '@/components/wordsets/ws';
import { ClassPicker, Empty, Muted, Screen, Strong, useAction } from '@/components/teacher/ui';

function Tickets({ classId }: { classId: string }) {
  const { t, locale } = useTeachT();
  const x = teachToolT(locale);
  const q = useQuery({ queryKey: ['teach-exit', classId], queryFn: () => teachApi.exitTickets(classId), refetchInterval: 15_000 });
  const [question, setQuestion] = useState('');
  const { busy, run, confirm } = useAction();
  return (
    <View style={{ gap: 8 }}>
      <Card accent>
        <View style={{ gap: 8 }}>
          <Input value={question} onChangeText={setQuestion} placeholder={x.etQuestion} autoCap="sentences" />
          <Btn label={x.etStart} disabled={busy || question.trim().length < 2} onPress={() => run(async () => { await teachApi.createExitTicket(classId, question.trim()); setQuestion(''); await q.refetch(); })} />
        </View>
      </Card>
      {q.isError ? <Btn label={t.again} onPress={() => q.refetch()} /> : null}
      {q.data?.length === 0 ? <Empty text={x.etNone} /> : null}
      {(q.data ?? []).map((e) => (
        <Card key={e.id}>
          <Strong>{e.question}</Strong>
          <Muted>{teachDate(e.created_at, locale)} · {x.etAnswers}: {e.answers.length}/{e.student_count}{e.closed ? ` · ${x.etClosed}` : ''}</Muted>
          {e.answers.map((a, i) => <View key={i} style={{ paddingTop: 6 }}><Muted>{a.username ?? '—'}: {a.answer}</Muted></View>)}
          <View style={{ flexDirection: 'row', gap: 8, marginTop: 8 }}>
            {e.closed ? null : <Btn small label={x.etClose} disabled={busy} onPress={() => run(async () => { await teachApi.closeExitTicket(e.id); await q.refetch(); })} />}
            <Btn small ghost label={t.delete} disabled={busy} onPress={() => confirm(async () => { await teachApi.removeExitTicket(e.id); await q.refetch(); })} />
          </View>
        </Card>
      ))}
    </View>
  );
}

export default function TeachExitTicketScreen() {
  const { t } = useTeachT();
  return (
    <Screen title={t.exitTicket} back="/teach">
      <ClassPicker>{(id) => <Tickets classId={id} />}</ClassPicker>
    </Screen>
  );
}
