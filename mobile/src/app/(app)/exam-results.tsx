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
import { Delta, Heatmap, Legend, LineChart, PALETTE, Radar, Ring, Sparkline, WeeklyBars } from '@/components/exams/charts';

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
              {(() => {
                const ov = data.overview;
                const hrs = Math.floor(ov.study_seconds / 3600), mn = Math.floor((ov.study_seconds % 3600) / 60);
                const Stat = ({ v, l }: { v: string | number; l: string }) => (
                  <View style={{ width: '48%', backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 12, paddingVertical: 8, alignItems: 'center' }}>
                    <Text style={{ color: '#fff', fontSize: 17, fontWeight: '900' }}>{v}</Text>
                    <Text style={{ color: 'rgba(255,255,255,0.6)', fontSize: 10 }}>{l.toUpperCase()}</Text>
                  </View>
                );
                return (
                  <View style={{ marginTop: spacing.md, borderRadius: 24, padding: 18, backgroundColor: '#16214d' }}>
                    <View style={{ alignItems: 'center' }}>
                      <Ring value={data.estimated_score ?? 0} label={data.estimated_score !== null ? String(data.estimated_score) : '-'} sub="/ 100" />
                    </View>
                    <Text style={{ color: 'rgba(255,255,255,0.6)', fontSize: 11, fontWeight: '700', textAlign: 'center', marginTop: 10 }}>{t.heroTitle.toUpperCase()}</Text>
                    <Text style={{ color: '#fff', fontSize: 20, fontWeight: '900', textAlign: 'center', marginTop: 2 }}>{t.level}: {data.estimated_level ?? '-'}</Text>
                    <Text style={{ color: 'rgba(255,255,255,0.8)', fontSize: 13, textAlign: 'center', marginTop: 4 }}>
                      {ov.next_level ? `${ov.next_level.level} ${t.toNext}: ${ov.next_level.need} ${t.pointsNeeded}` : data.estimated_level ? t.topLevel : ''}
                    </Text>
                    {ov.improvement !== null ? (
                      <Text style={{ color: ov.improvement >= 0 ? '#6EE7B7' : '#FCA5A5', fontWeight: '800', fontSize: 12, textAlign: 'center', marginTop: 6 }}>
                        {ov.improvement >= 0 ? '▲' : '▼'} {Math.abs(ov.improvement)} <Text style={{ color: 'rgba(255,255,255,0.7)' }}>{t.sinceFirst}</Text>
                      </Text>
                    ) : null}
                    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 14, justifyContent: 'space-between' }}>
                      <Stat v={ov.total_questions.toLocaleString()} l={t.totalQ} />
                      <Stat v={hrs ? `${hrs}${t.hrs} ${mn}${t.mins}` : `${mn}${t.mins}`} l={t.studyTime} />
                      <Stat v={ov.active_days} l={t.activeDays} />
                      <Stat v={`🔥 ${ov.streak}`} l={t.streakDays} />
                    </View>
                  </View>
                );
              })()}
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: spacing.md }}>
                <Kpi label={t.bestL} value={data.best_score ?? '-'} />
                <Kpi label={t.cnt} value={data.mock_count} />
                <Kpi label={t.kpiAvgPct} value={avgPct !== null ? `%${avgPct}` : '-'} />
              </View>
              {chrono.length > 0 ? (
                <Card style={{ marginTop: spacing.md }}>
                  <Text style={{ color: c.text, fontWeight: '800', marginBottom: 6 }}>{t.scoreTrend}</Text>
                  <LineChart series={scoreSeries} labels={chrono.map((e) => dateOf(e.at))} grid={c.border} text={c.textMuted} />
                  <Legend series={scoreSeries} text={c.textSecondary} />
                </Card>
              ) : null}
              <Card style={{ marginTop: spacing.md }}>
                <Text style={{ color: c.text, fontWeight: '800', marginBottom: 8 }}>{t.activityTitle}</Text>
                <Heatmap days={data.overview.heatmap} empty={c.border} />
              </Card>
              {data.overview.weekly.length > 0 ? (
                <Card style={{ marginTop: spacing.md }}>
                  <Text style={{ color: c.text, fontWeight: '800', marginBottom: 8 }}>{t.weeklyTitle}</Text>
                  <WeeklyBars items={data.overview.weekly} text={c.textMuted} />
                </Card>
              ) : null}
              {data.overview.types.length > 0 ? (
                <Card style={{ marginTop: spacing.md }}>
                  <Text style={{ color: c.text, fontWeight: '800', marginBottom: 8 }}>{t.byTypeTitle}</Text>
                  {data.overview.types.map((r) => (
                    <View key={`${r.exam_type}${r.field}`} style={{ paddingVertical: 8, borderTopWidth: 1, borderTopColor: c.border, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                      <View style={{ flex: 1 }}>
                        <Text style={{ color: c.text, fontWeight: '800' }}>{r.exam_type === 'yds' ? 'YDS' : `YÖKDİL${r.field ? ` ${t.fields[r.field] ?? r.field}` : ''}`}</Text>
                        <Text style={{ color: c.textMuted, fontSize: 12 }}>{r.count} · Ø {r.avg} · ★ {r.best}</Text>
                      </View>
                      <View style={{ alignItems: 'flex-end' }}><Text style={{ color: c.text, fontSize: 18, fontWeight: '900' }}>{r.last}</Text><Delta value={r.change} muted={c.textMuted} /></View>
                    </View>
                  ))}
                </Card>
              ) : null}
              {data.categories.length >= 2 ? (
                <Card style={{ marginTop: spacing.md }}>
                  <Text style={{ color: c.text, fontWeight: '800', marginBottom: 8 }}>{t.insightsTitle}</Text>
                  <Text style={{ color: c.success, fontSize: 12 }}>{t.strongest}</Text>
                  <Text style={{ color: c.text, fontWeight: '800', marginBottom: 8 }}>{t.cats[data.categories[data.categories.length - 1].category]} · {data.categories[data.categories.length - 1].pct}%</Text>
                  <Text style={{ color: c.danger, fontSize: 12 }}>{t.weakestT}</Text>
                  <Text style={{ color: c.text, fontWeight: '800', marginBottom: 8 }}>{t.cats[data.categories[0].category]} · {data.categories[0].pct}%</Text>
                  {data.overview.avg_sec_per_question !== null ? <Text style={{ color: c.textSecondary, fontSize: 12 }}>{t.speed}: <Text style={{ color: c.text, fontWeight: '800' }}>{data.overview.avg_sec_per_question} {t.secShort}</Text></Text> : null}
                  {data.overview.best_rank !== null ? <Text style={{ color: c.textSecondary, fontSize: 12, marginTop: 2 }}>{t.bestRankT}: <Text style={{ color: c.text, fontWeight: '800' }}>#{data.overview.best_rank}</Text></Text> : null}
                  <View style={{ marginTop: 12 }}><Button title={t.nextStepBtn} onPress={() => router.push({ pathname: '/(app)/mock', params: { type: 'yds' } })} /></View>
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
