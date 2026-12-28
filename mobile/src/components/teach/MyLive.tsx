// src/components/teach/MyLive.tsx — Öğrenci: canlı quiz ve sınıf dosyaları. Web: web/src/components/teach/MyLive.tsx.
import React from 'react';
import { Alert, Linking, Pressable, Text, View } from 'react-native';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { teachApi } from '@/api/teach';
import { teachLiveT } from '@/i18n/teachLiveStrings';
import { spacing } from '@/constants/theme';
import { Card, Label, useWS } from '@/components/wordsets/ws';
import { useTeachT } from '@/components/teach/shell';

const LETTERS = 'ABCDEF';

export function MyLiveQuiz() {
  const { t, locale } = useTeachT();
  const x = teachLiveT(locale);
  const th = useWS();
  const qc = useQueryClient();
  const { data: quiz } = useQuery({
    queryKey: ['teach-quiz'],
    queryFn: teachApi.myQuiz,
    retry: false,
    refetchInterval: (query) => (query.state.data ? 3000 : 15000),
  });
  const send = useMutation({
    mutationFn: (v: { id: string; index: number; choice: number }) => teachApi.answerQuiz(v.id, v.index, v.choice),
    onSettled: () => { qc.invalidateQueries({ queryKey: ['teach-quiz'] }); },
    onError: () => Alert.alert(t.error),
  });
  if (!quiz) return null;
  const closed = quiz.revealed || quiz.my_choice !== null || send.isPending;
  return (
    <View style={{ gap: spacing.sm }}>
      <Label>{`${x.lqTitle} · ${quiz.class_name} · ${quiz.index + 1}/${quiz.total}`}</Label>
      <Card accent>
        <Text style={{ color: th.text, fontWeight: '800', fontSize: 17 }}>{quiz.question}</Text>
      </Card>
      {quiz.options.map((o, i) => (
        <Pressable
          key={i}
          disabled={closed}
          onPress={() => send.mutate({ id: quiz.id, index: quiz.index, choice: i })}
          style={{
            borderWidth: 2,
            borderRadius: 14,
            padding: spacing.md,
            backgroundColor: th.surface,
            borderColor: quiz.answer_index === i ? th.good : quiz.my_choice === i ? th.primary : th.border,
          }}
        >
          <Text style={{ color: th.text, fontWeight: '700' }}>{`${LETTERS[i]}) ${o}`}</Text>
        </Pressable>
      ))}
      {quiz.my_choice !== null && (
        <Text style={{ fontWeight: '800', color: !quiz.revealed ? th.muted : quiz.my_choice === quiz.answer_index ? th.good : th.bad }}>
          {!quiz.revealed ? x.lqWaiting : quiz.my_choice === quiz.answer_index ? x.lqCorrect : x.lqWrong}
        </Text>
      )}
    </View>
  );
}

export function MyFiles() {
  const { t, locale } = useTeachT();
  const x = teachLiveT(locale);
  const th = useWS();
  const { data } = useQuery({ queryKey: ['teach-files'], queryFn: teachApi.myFiles, retry: false });
  if (!data?.length) return null;
  const open = async (id: string) => {
    try { await Linking.openURL(await teachApi.fileUrl(id)); }
    catch { Alert.alert(t.error); }
  };
  return (
    <View style={{ gap: spacing.sm }}>
      <Label>{x.fTitle}</Label>
      {data.map((f) => (
        <Pressable key={f.id} onPress={() => void open(f.id)}>
          <Card>
            <Text style={{ color: th.primary, fontWeight: '800' }}>{f.name}</Text>
            <Text style={{ color: th.muted, fontSize: 12 }}>{f.class_name}</Text>
          </Card>
        </Pressable>
      ))}
    </View>
  );
}
