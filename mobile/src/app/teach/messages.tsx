// src/app/teach/messages.tsx — İletişim: duyurular ve öğrenci soruları.
import React, { useEffect, useState } from 'react';
import { View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { teachApi, type TeachInboxQuestion } from '@/api/teach';
import { teachClassT } from '@/i18n/teacherClassStrings';
import { teachExtraT } from '@/i18n/teacherExtraStrings';
import { teachDate, useTeachT } from '@/components/teach/shell';
import { Btn, Card, Chip, Input } from '@/components/wordsets/ws';
import { ClassPicker, Empty, Muted, Screen, Strong, useAction } from '@/components/teacher/ui';

function Announcements({ classId }: { classId: string }) {
  const { t, locale } = useTeachT();
  const c = teachClassT(locale);
  const q = useQuery({ queryKey: ['teach-ann', classId], queryFn: () => teachApi.announcements(classId) });
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const { busy, run, confirm } = useAction();
  const send = () => run(async () => {
    await teachApi.createAnnouncement({ class_id: classId, title: title.trim(), body: body.trim() });
    setTitle('');
    setBody('');
    await q.refetch();
  });
  return (
    <View style={{ gap: 8 }}>
      <Card accent>
        <View style={{ gap: 8 }}>
          <Input value={title} onChangeText={setTitle} placeholder={c.annTitle} autoCap="sentences" />
          <Input value={body} onChangeText={setBody} placeholder={c.annBody} autoCap="sentences" multiline />
          <Btn label={c.send} disabled={busy || title.trim().length < 2 || !body.trim()} onPress={send} />
        </View>
      </Card>
      {q.isError ? <Btn label={t.again} onPress={() => q.refetch()} /> : null}
      {q.data?.length === 0 ? <Empty text={c.noAnn} /> : null}
      {(q.data ?? []).map((a) => (
        <Card key={a.id}>
          <Strong>{a.title}</Strong>
          <Muted>{a.body}</Muted>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 8 }}>
            <Muted>{teachDate(a.created_at, locale)}</Muted>
            <Btn small ghost label={t.delete} disabled={busy} onPress={() => confirm(async () => { await teachApi.removeAnnouncement(a.id); await q.refetch(); })} />
          </View>
        </Card>
      ))}
    </View>
  );
}

function Question({ item, reload }: { item: TeachInboxQuestion; reload: () => Promise<unknown> }) {
  const { t, locale } = useTeachT();
  const x = teachExtraT(locale);
  const [answer, setAnswer] = useState(item.answer ?? '');
  const { busy, run, confirm } = useAction();
  return (
    <Card accent={!item.answered_at}>
      <View style={{ gap: 8 }}>
        <Muted>{item.username ?? '—'} · {teachDate(item.created_at, locale)}{item.answered_at ? '' : ` · ${x.qWaiting}`}</Muted>
        <Strong>{item.body}</Strong>
        <Input value={answer} onChangeText={setAnswer} placeholder={x.qAnswer} autoCap="sentences" />
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          <Btn small label={x.qAnswer} disabled={busy || !answer.trim() || answer.trim() === item.answer} onPress={() => run(async () => { await teachApi.answerQuestion(item.id, answer.trim()); await reload(); })} />
          <Btn small ghost label={t.delete} disabled={busy} onPress={() => confirm(async () => { await teachApi.removeQuestion(item.id); await reload(); })} />
        </View>
      </View>
    </Card>
  );
}

function Inbox({ classId }: { classId: string }) {
  const { t, locale } = useTeachT();
  const x = teachExtraT(locale);
  const q = useQuery({ queryKey: ['teach-questions', classId], queryFn: () => teachApi.questions(classId) });
  if (q.isError) return <Btn label={t.again} onPress={() => q.refetch()} />;
  if (!q.data) return <Muted>{t.loading}</Muted>;
  if (q.data.length === 0) return <Empty text={x.qNone} />;
  return (
    <View style={{ gap: 8 }}>
      {[...q.data].sort((a, b) => Number(!!a.answered_at) - Number(!!b.answered_at)).map((item) => <Question key={item.id} item={item} reload={q.refetch} />)}
    </View>
  );
}

export default function TeachMessages() {
  const { tab } = useLocalSearchParams<{ tab?: string }>();
  const { t } = useTeachT();
  const [view, setView] = useState(tab === 'q' ? 'q' : 'a');
  useEffect(() => { if (tab) setView(tab === 'q' ? 'q' : 'a'); }, [tab]);
  return (
    <Screen title={t.messages} back="/teach">
      <View style={{ flexDirection: 'row' }}>
        <Chip label={t.announcements} on={view === 'a'} onPress={() => setView('a')} />
        <Chip label={t.questions} on={view === 'q'} onPress={() => setView('q')} />
      </View>
      <ClassPicker>{(id) => (view === 'a' ? <Announcements classId={id} /> : <Inbox classId={id} />)}</ClassPicker>
    </Screen>
  );
}
