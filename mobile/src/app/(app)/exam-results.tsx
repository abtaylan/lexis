// src/app/(app)/exam-results.tsx — Sınav Sonuç Analizi (web: app/(app)/exam-results/page.tsx ile aynı içerik).
import React from 'react';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';
import { router } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { useLocale } from '@/i18n';
import { mockT } from '@/i18n/mockStrings';
import { mockApi } from '@/api/mock';
import { examDisplayName } from '@/constants/examLabels';
import { useThemeColors } from '@/hooks/useThemeColors';
import { spacing } from '@/constants/theme';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { ScreenNavBar } from '@/components/ui/ScreenNavBar';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';

export default function ExamResultsScreen() {
  const { locale } = useLocale();
  const t = mockT(locale);
  const c = useThemeColors();
  const { data, isLoading } = useQuery({ queryKey: ['mock-analysis'], queryFn: mockApi.analysis });
  const { data: daily } = useQuery({ queryKey: ['mock-daily'], queryFn: mockApi.daily });

  const Bar = ({ pct }: { pct: number }) => (
    <View style={{ height: 6, borderRadius: 3, backgroundColor: c.border }}>
      <View style={{ height: 6, borderRadius: 3, width: `${pct}%`, backgroundColor: pct >= 70 ? c.success : pct >= 40 ? c.warning : c.danger }} />
    </View>
  );

  if (isLoading) return <ScreenContainer><ActivityIndicator style={{ marginTop: 60 }} /></ScreenContainer>;
  const hasMock = !!data && data.mock_count > 0;
  const hasPractice = !!data && (data.practice_by_type.length > 0 || data.weak_topics.length > 0);

  return (
    <ScreenContainer>
      <ScreenNavBar />
      <Text style={{ color: c.text, fontSize: 20, fontWeight: '900' }}>{t.aTitle}</Text>
      {daily ? (
        <Card style={{ marginTop: spacing.md }}>
          <Text style={{ color: c.text, fontWeight: '800', marginBottom: 8 }}>{t.dTitle}</Text>
          {[
            { title: t.dReview, sub: t.dReviewSub, ok: true, done: false, go: () => router.push('/(app)/flashcards' as never) },
            { title: t.dWrong, sub: daily.wrong_pool > 0 || daily.done_today ? t.dWrongSub : t.dWrongEmpty, ok: daily.wrong_pool > 0 && !daily.done_today, done: daily.done_today, go: () => router.push({ pathname: '/(app)/mock', params: { type: 'yds', daily: '1' } }) },
            { title: t.dShort, sub: t.dShortSub, ok: true, done: false, go: () => router.push({ pathname: '/(app)/mock', params: daily.next_short_mock ? { type: 'yds', short: String(daily.next_short_mock) } : { type: 'yds' } }) },
          ].map((x) => (
            <Pressable key={x.title} disabled={!x.ok} onPress={x.go} style={{ opacity: x.ok ? 1 : 0.5, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 10, borderTopWidth: 1, borderTopColor: c.border }}>
              <View style={{ flex: 1 }}><Text style={{ color: c.text, fontWeight: '700' }}>{x.title}</Text><Text style={{ color: c.textMuted, fontSize: 12 }}>{x.sub}</Text></View>
              <Text style={{ color: c.primary, fontWeight: '800' }}>{x.done ? t.dDone : t.dGo}</Text>
            </Pressable>
          ))}
        </Card>
      ) : null}
      {!hasMock && !hasPractice ? (
        <Card style={{ marginTop: spacing.md, alignItems: 'center' }}>
          <Text style={{ color: c.textSecondary, textAlign: 'center', marginBottom: 12 }}>{t.aEmpty}</Text>
          <Button title={t.start} onPress={() => router.push({ pathname: '/(app)/mock', params: { type: 'yds' } })} />
        </Card>
      ) : null}
      {hasMock && data ? (
        <>
          <View style={{ flexDirection: 'row', gap: 8, marginTop: spacing.md }}>
            {[[t.est, data.estimated_score ?? '-'], [t.level, data.estimated_level ?? '-'], [t.cnt, data.mock_count]].map(([l, v]) => (
              <Card key={String(l)} style={{ flex: 1, alignItems: 'center', padding: 12 }}>
                <Text style={{ color: c.text, fontSize: 22, fontWeight: '900' }}>{String(v)}</Text>
                <Text style={{ color: c.textMuted, fontSize: 11 }}>{String(l)}</Text>
              </Card>
            ))}
          </View>
          <Card style={{ marginTop: spacing.md }}>
            <Text style={{ color: c.text, fontWeight: '800', marginBottom: 10 }}>{t.levels}</Text>
            {([
              ['weak', t.lvWeak, c.danger, (p: number) => p < 40],
              ['mid', t.lvMid, c.warning, (p: number) => p >= 40 && p < 70],
              ['good', t.lvGood, c.success, (p: number) => p >= 70],
            ] as const).map(([k, title, color, test]) => {
              const list = data.categories.filter((x) => test(x.pct));
              if (!list.length) return null;
              return (
                <View key={k} style={{ marginBottom: 12 }}>
                  <Text style={{ color, fontWeight: '800', fontSize: 12, marginBottom: 6 }}>{title.toUpperCase()} ({list.length})</Text>
                  {list.map((w) => (
                    <View key={w.category} style={{ marginBottom: 10 }}>
                      <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 }}>
                        <Text style={{ color: c.text, fontWeight: '700' }}>{t.cats[w.category] ?? w.category}</Text>
                        <Text style={{ color: c.text }}>{w.pct}% · {w.correct}/{w.total}</Text>
                      </View>
                      <Bar pct={w.pct} />
                      {k !== 'good' ? <Text style={{ color: c.textSecondary, fontSize: 12, marginTop: 4 }}>{t.tip}: {t.tips[w.category]}</Text> : null}
                    </View>
                  ))}
                </View>
              );
            })}
          </Card>
        </>
      ) : null}
      {hasPractice && data ? (
        <>
          {data.practice_by_type.length > 0 ? (
            <Card style={{ marginTop: spacing.md }}>
              <Text style={{ color: c.text, fontWeight: '800', marginBottom: 8 }}>{t.practice}</Text>
              {data.practice_by_type.map((p) => (
                <View key={p.exam_type} style={{ marginBottom: 8 }}>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}><Text style={{ color: c.text, fontSize: 12 }}>{examDisplayName(p.exam_type as never)}</Text><Text style={{ color: c.text, fontSize: 12, fontWeight: '700' }}>{p.pct}% · {p.correct}/{p.total}</Text></View>
                  <Bar pct={p.pct} />
                </View>
              ))}
            </Card>
          ) : null}
          {data.weak_topics.length > 0 ? (
            <Card style={{ marginTop: spacing.md }}>
              <Text style={{ color: c.text, fontWeight: '800', marginBottom: 8 }}>{t.topics}</Text>
              {data.weak_topics.map((w) => (
                <Text key={w.topic_tag} style={{ color: c.text, marginBottom: 4 }} onPress={() => router.push({ pathname: '/(app)/exam-topic-practice', params: { topic_tag: w.topic_tag } })}>
                  {w.topic_tag.replace(/-/g, ' ')} · {w.pct}% ({w.correct}/{w.total}) ›
                </Text>
              ))}
            </Card>
          ) : null}
        </>
      ) : null}
    </ScreenContainer>
  );
}
