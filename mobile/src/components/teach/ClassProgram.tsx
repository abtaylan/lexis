// src/components/teach/ClassProgram.tsx — Öğrenci: sınıfın ders programı + çalışma programı. Sınıfı yoksa hiçbir şey göstermez.
import React from 'react';
import { Alert, Text, View } from 'react-native';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { teachApi, type TeachStudyPlan } from '@/api/teach';
import { examCalendarApi } from '@/api/examCalendar';
import { spacing } from '@/constants/theme';
import { Btn, Card, Label, useWS } from '@/components/wordsets/ws';
import { teachDate, useTeachT } from '@/components/teach/shell';
import { useLocale } from '@/i18n';
import { mockT } from '@/i18n/mockStrings';
import { teachLinkT } from '@/i18n/teachLinkStrings';

/** 0 = Pazar. 3 Ocak 2027 Pazar'dır. */
const weekday = (day: number, locale: string) => new Date(2027, 0, 3 + day).toLocaleDateString(locale, { weekday: 'long' });
const daysLeft = (iso: string) => Math.max(0, Math.ceil((new Date(iso).getTime() - Date.now()) / 86_400_000));
const todayIso = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

export function ClassProgram() {
  const { t, locale } = useTeachT();
  const th = useWS();
  const uiLocale = useLocale().locale;
  const x = teachLinkT(uiLocale);
  const sectionNames = mockT(uiLocale).cats;
  const qc = useQueryClient();
  const { data } = useQuery({
    queryKey: ['teach-program'],
    queryFn: async () => ({ lessons: await teachApi.myTimetable(), plans: await teachApi.myStudyPlans() }),
    retry: false,
  });

  const add = async (p: TeachStudyPlan) => {
    try {
      await examCalendarApi.createPlan({
        ...(p.exam_calendar_id ? { exam_calendar_id: p.exam_calendar_id } : { custom_exam_name: p.exam_name, custom_exam_date: p.exam_at.slice(0, 10) }),
        start_date: p.start_date > todayIso() ? p.start_date : todayIso(),
        template_kind: 'custom',
        template_name: p.class_name ?? p.exam_name,
        items: p.items,
      });
      qc.invalidateQueries({ queryKey: ['exam-plans'] });
      qc.invalidateQueries({ queryKey: ['exam-reminders'] });
      Alert.alert(t.added);
    } catch { Alert.alert(t.error); }
  };
  const confirmAdd = (p: TeachStudyPlan) => Alert.alert(t.addToMyPlan, t.replaceWarn, [
    { text: '✕', style: 'cancel' },
    { text: t.addToMyPlan, onPress: () => { add(p); } },
  ]);

  if (!data || (data.lessons.length === 0 && data.plans.length === 0)) return null;
  return (
    <View style={{ gap: spacing.sm, marginBottom: spacing.sm }}>
      {data.lessons.length > 0 ? (
        <>
          <Label>{t.timetable}</Label>
          <Card>
            {data.lessons.map((l) => (
              <Text key={l.id} style={{ color: th.text, fontSize: 13, marginVertical: 2 }}>
                <Text style={{ fontWeight: '800' }}>{weekday((l.weekday ?? 0) % 7, locale)}</Text> · {l.start_time}–{l.end_time} · {l.title} · {l.class_name}
              </Text>
            ))}
          </Card>
        </>
      ) : null}
      {data.plans.map((p) => (
        <Card key={p.class_id}>
          <Text style={{ color: th.text, fontWeight: '800' }}>{t.studyPlan} · {p.class_name}</Text>
          <Text style={{ color: th.primary, fontWeight: '700', fontSize: 12, marginBottom: 6 }}>{p.exam_name} · {teachDate(p.exam_at, locale)} · {daysLeft(p.exam_at)} {t.daysLeft}</Text>
          {[1, 2, 3, 4, 5, 6, 0].flatMap((d) => p.items.filter((i) => i.day_of_week === d)).map((i, n) => (
            <Text key={n} style={{ color: th.text, fontSize: 13, marginVertical: 2 }}>
              <Text style={{ fontWeight: '800' }}>{weekday(i.day_of_week, locale)}</Text> · {i.time_slot} · {i.activity} · {i.duration_min} {t.minutes}
            </Text>
          ))}
          {p.focus ? (
            <View style={{ marginTop: spacing.sm, borderTopWidth: 1, borderTopColor: th.border, paddingTop: spacing.sm, gap: 4 }}>
              <Text style={{ color: th.text, fontWeight: '800' }}>{x.focusTitle}</Text>
              {p.focus.words.length > 0 ? <Text style={{ color: th.text, fontSize: 13 }}><Text style={{ fontWeight: '800' }}>{x.focusWords}: </Text>{p.focus.words.join(', ')}</Text> : null}
              {p.focus.sections.length > 0 ? <Text style={{ color: th.text, fontSize: 13 }}><Text style={{ fontWeight: '800' }}>{x.focusSections}: </Text>{p.focus.sections.map((s) => `${sectionNames[s.category] ?? s.category} (%${s.pct})`).join(', ')}</Text> : null}
            </View>
          ) : null}
          <View style={{ height: spacing.sm }} />
          <Btn small ghost label={t.addToMyPlan} onPress={() => confirmAdd(p)} />
        </Card>
      ))}
    </View>
  );
}
