// src/app/(app)/homework.tsx — Öğrenci: Ödevlerim + sınıflarım + kodla katılma. Web: web/src/app/(app)/homework + join.
import React, { useCallback, useState } from 'react';
import { Alert, Pressable, Text, TextInput, View } from 'react-native';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { teachApi, type TeachJoinPreview } from '@/api/teach';
import { useKidMode } from '@/store/kidMode';
import { spacing } from '@/constants/theme';
import { Btn, Card, Input, Label, useWS } from '@/components/wordsets/ws';
import { ClassProgram } from '@/components/teach/ClassProgram';
import { Announcements } from '@/components/teach/Announcements';
import { MyReportCards } from '@/components/teach/MyReportCards';
import { MyMotivation } from '@/components/teach/MyMotivation';
import { MyQuestions } from '@/components/teach/MyQuestions';
import { MyExitTickets } from '@/components/teach/MyExitTickets';
import { MyFiles, MyLiveQuiz } from '@/components/teach/MyLive';
import { TEACH_TYPE_KEY, TeachShell, teachDate, useTeachT } from '@/components/teach/shell';

export default function Homework() {
  const { t, locale } = useTeachT();
  const th = useWS();
  const qc = useQueryClient();
  const q = useQuery({
    queryKey: ['teach-my'],
    queryFn: async () => ({ assignments: await teachApi.myAssignments(), classes: await teachApi.myClasses() }),
  });
  // lexis://homework?code=XXXX (web katılma sayfasındaki "Uygulamada aç") kodu hazır getirir.
  const linkCode = String(useLocalSearchParams<{ code?: string }>().code ?? '').toUpperCase();
  const [code, setCode] = useState(linkCode);
  const [seenLink, setSeenLink] = useState(linkCode);
  const [preview, setPreview] = useState<TeachJoinPreview | null>(null);
  const [accept, setAccept] = useState(false);
  const fail = () => Alert.alert(t.error);
  const { kidMode, verifyPin } = useKidMode();
  const [pin, setPin] = useState('');
  if (linkCode && linkCode !== seenLink) {
    setSeenLink(linkCode);
    setCode(linkCode);
    setPreview(null);
  }

  const look = useMutation({ mutationFn: () => teachApi.joinPreview(code.trim()), onSuccess: (p) => { setPreview(p); setAccept(false); }, onError: fail });
  const join = useMutation({
    mutationFn: () => teachApi.join(code.trim(), kidMode),
    onSuccess: () => { setPreview(null); setCode(''); setPin(''); qc.invalidateQueries({ queryKey: ['teach-my'] }); },
    onError: fail,
  });
  const leave = (id: string) => Alert.alert(t.leave, t.confirm, [
    { text: '✕', style: 'cancel' },
    { text: t.leave, style: 'destructive', onPress: () => { teachApi.leaveClass(id).then(() => qc.invalidateQueries({ queryKey: ['teach-my'] })).catch(fail); } },
  ]);

  const { refetch } = q;
  useFocusEffect(useCallback(() => { refetch(); }, [refetch]));
  // Çocuk modunda katılım veli PIN'i ister.
  const submitJoin = async () => {
    if (kidMode && !(await verifyPin(pin))) { Alert.alert(t.wrongPin); return; }
    join.mutate();
  };

  const d = q.data;
  return (
    <TeachShell title={t.homework} back="/(app)/dashboard" loading={q.isLoading} error={q.isError} onRetry={() => q.refetch()}>
      {d ? (
        <View style={{ gap: spacing.sm }}>
          {d.assignments.length === 0 ? <Text style={{ color: th.muted, textAlign: 'center', paddingVertical: spacing.lg }}>{t.noAssignments}</Text> : null}
          {d.assignments.map((a) => (
            <Card key={a.id} accent={a.status !== 'completed'} onPress={() => router.push({ pathname: '/(app)/homework-detail', params: { id: a.id } } as never)}>
              <Text style={{ color: th.text, fontWeight: '800', fontSize: 16 }}>{a.title}</Text>
              <Text style={{ color: th.muted, fontSize: 12 }}>{[a.class_name, t[TEACH_TYPE_KEY[a.type]], `${t.due}: ${teachDate(a.due_at, locale)}`].filter(Boolean).join(' · ')}</Text>
              <Text style={{ color: a.status === 'completed' ? th.good : th.primary, fontWeight: '800', fontSize: 12, marginTop: 4 }}>
                {a.status === 'completed' ? t.done : t.pending}{a.late ? ` · ${t.late}` : ''}
              </Text>
            </Card>
          ))}

          <MyLiveQuiz />
          <MyExitTickets />
          <Announcements />
          <MyFiles />
          <MyQuestions classes={d.classes} />
          <MyMotivation />
          <ClassProgram />
          <MyReportCards />
          {d.classes.length > 0 ? <Label>{t.myClasses}</Label> : null}
          {d.classes.map((c) => (
            <Card key={c.id}>
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm }}>
                <View style={{ flex: 1 }}>
                  <Text style={{ color: th.text, fontWeight: '800' }}>{c.name}</Text>
                  <Text style={{ color: th.muted, fontSize: 12 }}>{[c.org_name, c.teacher_username].filter(Boolean).join(' · ')}</Text>
                </View>
                <Pressable accessibilityRole="button" onPress={() => leave(c.id)} hitSlop={8}>
                  <Text style={{ color: th.bad, fontWeight: '700', fontSize: 12 }}>{t.leave}</Text>
                </Pressable>
              </View>
            </Card>
          ))}

          <Label>{t.joinTitle}</Label>
          <Input value={code} onChangeText={(v) => { setCode(v.toUpperCase()); setPreview(null); }} placeholder={t.inviteCode} />
          {!preview ? <Btn label={t.join} disabled={code.trim().length < 6 || look.isPending} onPress={() => look.mutate()} /> : (
            <Card accent>
              <Text style={{ color: th.text, fontWeight: '800', fontSize: 16 }}>{preview.class_name}</Text>
              <Text style={{ color: th.muted, fontSize: 12, marginBottom: spacing.sm }}>{[preview.org_name, preview.teacher_username ? `${t.teacher}: ${preview.teacher_username}` : null].filter(Boolean).join(' · ')}</Text>
              {preview.already_joined ? <Text style={{ color: th.muted }}>{t.joined}</Text> : (
                <>
                  <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: accept }} onPress={() => setAccept((v) => !v)} style={{ flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.sm }}>
                    <Text style={{ color: th.primary, fontSize: 18 }}>{accept ? '☑' : '☐'}</Text>
                    <Text style={{ color: th.text, flex: 1, fontSize: 13 }}>{t.consent}</Text>
                  </Pressable>
                  {kidMode ? (
                    <View style={{ gap: spacing.sm, marginBottom: spacing.sm }}>
                      <Text style={{ color: th.text, fontSize: 13 }}>{t.parentConsent}</Text>
                      <TextInput value={pin} onChangeText={setPin} secureTextEntry keyboardType="number-pad" maxLength={8} placeholder={t.parentPin} placeholderTextColor={th.muted}
                        style={{ borderWidth: 1, borderColor: th.border, borderRadius: 12, padding: spacing.md, color: th.text }} />
                    </View>
                  ) : null}
                  <Btn label={t.join} disabled={!accept || join.isPending || (kidMode && !pin)} onPress={() => { submitJoin(); }} />
                </>
              )}
            </Card>
          )}
        </View>
      ) : null}
    </TeachShell>
  );
}
