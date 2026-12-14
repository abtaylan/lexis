// src/app/(app)/exam-results.tsx — Sınav Sonuç Analizi (web: app/(app)/exam-results/page.tsx ile aynı içerik).
import React, { useState } from 'react';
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
import { Delta, Legend, LineChart, PALETTE, Radar, Sparkline } from '@/components/exams/charts';

type Tab = 'overview' | 'exams' | 'topics';
const fmtTime = (s: number | null) => (s == null ? '-' : `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`);

export default function ExamResultsScreen() {
  const { locale } = useLocale();
  const t = mockT(locale);
  const c = useThemeColors();
  const { data, isLoading } = useQuery({ queryKey: ['mock-analysis'], queryFn: mockApi.analysis });
  const { data: daily } = useQuery({ queryKey: ['mock-daily'], queryFn: mockApi.daily });
  const [tab, setTab] = useState<Tab>('overview');
  const [open, setOpen] = useState<string | null>(null);
  const dateOf = (iso: string) => new Date(iso).toLocaleDateString(locale === 'tr' ? 'tr-TR' : 'en-GB', { day: 'numeric', month: 'short' });
  const lvColor = (p: number) => (p >= 70 ? c.success : p >= 40 ? c.warning : c.danger);

  const Bar = ({ pct }: { pct: number }) => (
    <View style={{ height: 6, borderRadius: 3, backgroundColor: c.border }}>
      <View style={{ height: 6, borderRadius: 3, width: `${pct}%`, backgroundColor: lvColor(pct) }} />
    </View>
  );

  if (isLoading) return <ScreenContainer><ActivityIndicator style={{ marginTop: 60 }} /></ScreenContainer>;
  const hasMock = !!data && data.mock_count > 0;
  const hasPractice = !!data && (data.practice_by_type.length > 0 || data.weak_topics.length > 0 || data.practice_series.length > 0);
  const title = (e: { exam_type: string; field: string | null; kind: string; mock_no: number | null; live: boolean }) =>
    `${e.exam_type === 'yds' ? 'YDS' : `YÖKDİL${e.field ? ` ${t.fields[e.field] ?? e.field}` : ''}`} ${e.live ? t.liveTag : `${t.mockTag} ${e.mock_no} · ${e.kind === 'short' ? t.shortTag : t.fullTag}`}`;

  const chrono = data ? [...data.exams].reverse() : [];
  const types = Array.from(new Set(chrono.map((e) => e.exam_type)));
  const scoreSeries = types.map((ty, k) => ({ name: ty === 'yds' ? 'YDS' : 'YÖKDİL', color: PALETTE[k], points: chrono.map((e) => (e.exam_type === ty ? e.score : null)) }));
  const withRank = chrono.filter((e) => (e.participants ?? 0) > 1 && e.percentile !== undefined);
  const avgPct = withRank.length ? Math.round(withRank.reduce((a, e) => a + (e.percentile ?? 0), 0) / withRank.length) : null;
  const pTotal = data ? data.practice_by_type.reduce((a, p) => a + p.total, 0) : 0;
  const practiceAcc = data && pTotal ? Math.round((data.practice_by_type.reduce((a, p) => a + p.correct, 0) * 100) / pTotal) : null;
  const prevOf = (i: number) => { const cur = data!.exams[i]; return data!.exams.slice(i + 1).find((x) => x.exam_type === cur.exam_type && x.field === cur.field); };

  const Kpi = ({ label, value }: { label: string; value: string | number }) => (
    <Card style={{ width: '31.5%', alignItems: 'center', padding: 10 }}>
      <Text style={{ color: c.text, fontSize: 20, fontWeight: '900' }}>{value}</Text>
      <Text style={{ color: c.textMuted, fontSize: 10, textAlign: 'center' }}>{label}</Text>
    </Card>
  );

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

      {(hasMock || hasPractice) && data ? (
        <>
          <View style={{ flexDirection: 'row', backgroundColor: c.surface, borderRadius: 12, padding: 4, marginTop: spacing.md }}>
            {([['overview', t.tabOverview], ['exams', t.tabExams], ['topics', t.tabTopics]] as [Tab, string][]).map(([id, label]) => (
              <Pressable key={id} onPress={() => setTab(id)} style={{ flex: 1, paddingVertical: 8, borderRadius: 9, alignItems: 'center', backgroundColor: tab === id ? c.primary : 'transparent' }}>
                <Text style={{ color: tab === id ? '#fff' : c.textSecondary, fontWeight: '700', fontSize: 13 }}>{label}</Text>
              </Pressable>
            ))}
          </View>

          {tab === 'overview' ? (
            <>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: spacing.md }}>
                <Kpi label={t.est} value={data.estimated_score ?? '-'} />
                <Kpi label={t.level} value={data.estimated_level ?? '-'} />
                <Kpi label={t.cnt} value={data.mock_count} />
                <Kpi label={t.kpiAvgPct} value={avgPct !== null ? `%${avgPct}` : '-'} />
                <Kpi label={t.kpiPractice} value={practiceAcc !== null ? `%${practiceAcc}` : '-'} />
                <Kpi label="★" value={data.best_score ?? '-'} />
              </View>
              {chrono.length > 0 ? (
                <Card style={{ marginTop: spacing.md }}>
                  <Text style={{ color: c.text, fontWeight: '800', marginBottom: 6 }}>{t.scoreTrend}</Text>
                  <LineChart series={scoreSeries} labels={chrono.map((e) => dateOf(e.at))} grid={c.border} text={c.textMuted} />
                  <Legend series={scoreSeries} text={c.textSecondary} />
                </Card>
              ) : null}
              {data.categories.length > 0 ? (
                <>
                  <Card style={{ marginTop: spacing.md }}>
                    <Text style={{ color: c.text, fontWeight: '800', marginBottom: 6 }}>{t.radarTitle}</Text>
                    <Radar items={data.categories.map((x) => ({ label: t.cats[x.category] ?? x.category, pct: x.pct }))} grid={c.border} text={c.textSecondary} />
                  </Card>
                  <Card style={{ marginTop: spacing.md }}>
                    <Text style={{ color: c.text, fontWeight: '800', marginBottom: 10 }}>{t.lvlTitle}</Text>
                    {([
                      ['weak', t.lvWeak, c.danger, (p: number) => p < 40],
                      ['mid', t.lvMid, c.warning, (p: number) => p >= 40 && p < 70],
                      ['good', t.lvGood, c.success, (p: number) => p >= 70],
                    ] as const).map(([k, ttl, color, test]) => {
                      const list = data.categories.filter((x) => test(x.pct));
                      if (!list.length) return null;
                      return (
                        <View key={k} style={{ marginBottom: 12 }}>
                          <Text style={{ color, fontWeight: '800', fontSize: 12, marginBottom: 6 }}>{ttl.toUpperCase()} ({list.length})</Text>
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
            </>
          ) : null}

          {tab === 'exams' ? (
            <>
              {withRank.length > 1 ? (
                <Card style={{ marginTop: spacing.md }}>
                  <Text style={{ color: c.text, fontWeight: '800', marginBottom: 6 }}>{t.rankTitle}</Text>
                  <LineChart series={[{ name: '%', color: '#7B5CFA', points: withRank.map((e) => e.percentile ?? null) }]} labels={withRank.map((e) => dateOf(e.at))} grid={c.border} text={c.textMuted} height={150} />
                </Card>
              ) : null}
              <Card style={{ marginTop: spacing.md }}>
                <Text style={{ color: c.text, fontWeight: '800', marginBottom: 6 }}>{t.examsTitle}</Text>
                {data.exams.length === 0 ? <Text style={{ color: c.textMuted }}>{t.noExams}</Text> : null}
                {data.exams.map((e, i) => {
                  const prev = prevOf(i);
                  const isOpen = open === e.id;
                  return (
                    <View key={e.id} style={{ borderTopWidth: i ? 1 : 0, borderTopColor: c.border, paddingVertical: 10 }}>
                      <Pressable onPress={() => setOpen(isOpen ? null : e.id)} style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                        <View style={{ flex: 1 }}>
                          <Text style={{ color: c.text, fontWeight: '800' }}>{title(e)}</Text>
                          <Text style={{ color: c.textMuted, fontSize: 12 }}>{dateOf(e.at)} · {e.correct}/{e.total} · {fmtTime(e.elapsed_sec)}</Text>
                          <Text style={{ color: e.rank ? '#7B5CFA' : c.textMuted, fontSize: 12, fontWeight: '700', marginTop: 2 }}>
                            {e.rank ? `#${e.rank}/${e.participants} · ${t.top}${Math.max(1, Math.round(100 - (e.percentile ?? 0)))}` : t.noRank}
                          </Text>
                        </View>
                        <View style={{ alignItems: 'flex-end' }}>
                          <Text style={{ color: c.text, fontSize: 22, fontWeight: '900' }}>{e.score}</Text>
                          <Delta value={prev ? e.score - prev.score : null} muted={c.textMuted} />
                        </View>
                      </Pressable>
                      {isOpen ? (
                        <View style={{ marginTop: 10 }}>
                          <Text style={{ color: c.textMuted, fontSize: 12, fontWeight: '700', marginBottom: 6 }}>{t.details}</Text>
                          {Object.entries(e.by_category).map(([k, v]) => {
                            const pct = v.total ? Math.round((100 * v.correct) / v.total) : 0;
                            return (
                              <View key={k} style={{ marginBottom: 8 }}>
                                <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}><Text style={{ color: c.text, fontSize: 12 }}>{t.cats[k] ?? k}</Text><Text style={{ color: c.text, fontSize: 12, fontWeight: '700' }}>{v.correct}/{v.total}</Text></View>
                                <Bar pct={pct} />
                              </View>
                            );
                          })}
                        </View>
                      ) : null}
                    </View>
                  );
                })}
              </Card>
            </>
          ) : null}

          {tab === 'topics' ? (
            <>
              {data.practice_series.length > 1 ? (() => {
                const ts = Array.from(new Set(data.practice_series.map((p) => p.exam_type)));
                const sr = ts.map((ty, k) => ({ name: examDisplayName(ty as never), color: PALETTE[k % PALETTE.length], points: data.practice_series.map((p) => (p.exam_type === ty ? p.pct : null)) }));
                return (
                  <Card style={{ marginTop: spacing.md }}>
                    <Text style={{ color: c.text, fontWeight: '800', marginBottom: 6 }}>{t.practiceTrend}</Text>
                    <LineChart series={sr} labels={data.practice_series.map((p) => dateOf(p.at))} grid={c.border} text={c.textMuted} />
                    <Legend series={sr} text={c.textSecondary} />
                  </Card>
                );
              })() : null}

              {Object.keys(data.category_trends).length > 0 ? (
                <Card style={{ marginTop: spacing.md }}>
                  <Text style={{ color: c.text, fontWeight: '800', marginBottom: 8 }}>{t.catTrends}</Text>
                  {Object.entries(data.category_trends).map(([k, pts]) => {
                    const vals = pts.map((p) => p.pct);
                    const last = vals[vals.length - 1];
                    const prev = vals.length > 1 ? vals[vals.length - 2] : null;
                    return (
                      <View key={k} style={{ paddingVertical: 8, borderTopWidth: 1, borderTopColor: c.border }}>
                        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                          <Text style={{ color: c.text, fontWeight: '700', flex: 1 }}>{t.cats[k] ?? k}</Text>
                          <Text style={{ color: c.text, fontWeight: '900' }}>{last}%  </Text>
                          <Delta value={prev === null ? null : last - prev} suffix="%" muted={c.textMuted} />
                        </View>
                        <Sparkline values={vals} color={lvColor(last)} />
                      </View>
                    );
                  })}
                </Card>
              ) : null}

              <Card style={{ marginTop: spacing.md }}>
                <Text style={{ color: c.text, fontWeight: '800', marginBottom: 8 }}>{t.topicTrends}</Text>
                {data.topic_trends.length === 0 ? <Text style={{ color: c.textMuted }}>{t.noPractice}</Text> : null}
                {data.topic_trends.map((tp) => {
                  const vals = tp.series.map((x) => x.pct);
                  const last = vals[vals.length - 1];
                  const prev = vals.length > 1 ? vals[vals.length - 2] : null;
                  return (
                    <View key={tp.topic_tag} style={{ paddingVertical: 8, borderTopWidth: 1, borderTopColor: c.border }}>
                      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                        <Text style={{ color: c.text, fontWeight: '700', flex: 1 }}>{tp.topic_tag.replace(/-/g, ' ')}</Text>
                        <Text style={{ color: c.text, fontWeight: '900' }}>{last}%  </Text>
                        <Delta value={prev === null ? null : last - prev} suffix="%" muted={c.textMuted} />
                      </View>
                      <Sparkline values={vals} color={lvColor(last)} />
                      <Text style={{ color: c.primary, fontWeight: '700', fontSize: 12 }} onPress={() => router.push({ pathname: '/(app)/exam-topic-practice', params: { topic_tag: tp.topic_tag } })}>{t.practiceNow} ›</Text>
                    </View>
                  );
                })}
              </Card>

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
            </>
          ) : null}
        </>
      ) : null}
    </ScreenContainer>
  );
}
