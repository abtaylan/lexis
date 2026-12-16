// src/app/(app)/exam-results.tsx — Sınav Sonuç Analizi (web: app/(app)/exam-results/page.tsx ile aynı içerik).
import React, { useState, useEffect } from 'react';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';
import { router } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useLocale } from '@/i18n';
import { isExamLocale } from '@/i18n/examSoon';
import { ComingSoon } from '@/components/exams/ComingSoon';
import { mockT } from '@/i18n/mockStrings';
import { mockApi } from '@/api/mock';
import { examDisplayName } from '@/constants/examLabels';
import { useThemeColors } from '@/hooks/useThemeColors';
import { spacing } from '@/constants/theme';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { ScreenNavBar } from '@/components/ui/ScreenNavBar';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Delta, Heatmap, Legend, LineChart, PALETTE, Ring, Sparkline, WeeklyBars } from '@/components/exams/charts';

type Tab = 'overview' | 'exams' | 'topics';
const fmtTime = (s: number | null) => (s == null ? '-' : `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`);

function ExamResultsScreenInner() {
  const { locale } = useLocale();
  const t = mockT(locale);
  const c = useThemeColors();
  const { data, isLoading } = useQuery({ queryKey: ['mock-analysis'], queryFn: mockApi.analysis });
  const { data: daily } = useQuery({ queryKey: ['mock-daily'], queryFn: () => mockApi.daily() });
  const [tab, setTab] = useState<Tab>('overview');
  const [target, setTarget] = useState(70);
  useEffect(() => { AsyncStorage.getItem('exam_target_score').then((v) => { if (v) setTarget(Number(v) || 70); }).catch(() => undefined); }, []);
  const saveTarget = (v: number) => { const x = Math.max(40, Math.min(100, v)); setTarget(x); AsyncStorage.setItem('exam_target_score', String(x)).catch(() => undefined); };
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

  const L = (a: string, b: string) => (locale === 'tr' ? a : b);
  const PracticeBtn = ({ cat }: { cat: string }) => (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 6 }}>
      <Pressable onPress={() => router.push({ pathname: '/(app)/mock', params: { type: 'yds', cat } })} style={{ backgroundColor: '#378ADD', borderRadius: 10, paddingHorizontal: 12, paddingVertical: 6 }}>
        <Text style={{ color: '#fff', fontWeight: '800', fontSize: 12 }}>⚡ {L('Bu türden 10 soru çöz', 'Practice 10 of this type')}</Text>
      </Pressable>
      <Pressable onPress={() => router.push('/(app)/error-workshop' as never)} style={{ borderWidth: 1, borderColor: '#378ADD', borderRadius: 10, paddingHorizontal: 12, paddingVertical: 6 }}>
        <Text style={{ color: '#378ADD', fontWeight: '800', fontSize: 12 }}>🛠️ {L('Hata Atölyesi', 'Mistake Workshop')}</Text>
      </Pressable>
    </View>
  );
  const Tiles = ({ items }: { items: [string | number, string, string, string][] }) => (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: spacing.md, justifyContent: 'space-between' }}>
      {items.map(([v, l, col, bg]) => (
        <View key={l} style={{ width: '48%', borderRadius: 16, padding: 12, alignItems: 'center', backgroundColor: bg }}>
          <Text numberOfLines={1} style={{ color: col, fontSize: 20, fontWeight: '900' }}>{v}</Text>
          <Text style={{ color: '#4B5563', fontSize: 11, fontWeight: '700' }}>{l}</Text>
        </View>
      ))}
    </View>
  );
  const Kpi = ({ label, value }: { label: string; value: string | number }) => (
    <Card style={{ width: '31.5%', alignItems: 'center', padding: 10 }}>
      <Text style={{ color: c.text, fontSize: 20, fontWeight: '900' }}>{value}</Text>
      <Text style={{ color: c.textMuted, fontSize: 10, textAlign: 'center' }}>{label}</Text>
    </Card>
  );

  return (
    <ScreenContainer>
      <ScreenNavBar />
      <View style={{ borderRadius: 24, padding: 18, backgroundColor: '#16214d' }}>
        <Text style={{ color: 'rgba(255,255,255,0.5)', fontSize: 10, fontWeight: '800', letterSpacing: 1 }}>{L('PERFORMANS MERKEZİ', 'PERFORMANCE CENTER')}</Text>
        <Text style={{ color: '#fff', fontSize: 22, fontWeight: '900', marginTop: 4 }}>{t.aTitle}</Text>
        <Text style={{ color: 'rgba(255,255,255,0.7)', fontSize: 13, marginTop: 6 }}>{L('Denemelerin, sıralamaların ve konu pratiklerin tek yerde: nerede güçlüsün, nerede puan kaybediyorsun.', 'Your mocks, rankings and topic practice in one place: where you are strong and where you lose points.')}</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 14, justifyContent: 'space-between' }}>
          {([[data ? data.mock_count : 0, L('Deneme', 'Mocks'), '#7BA7FF'], [data?.best_score ?? '-', L('En iyi puan', 'Best score'), '#6EE7B7'], [data?.estimated_level ?? '-', L('Tahmini seviye', 'Est. level'), '#FCD34D'], [data ? data.overview.total_questions.toLocaleString() : 0, L('Çözülen soru', 'Questions'), '#C4B5FD']] as [string | number, string, string][]).map(([v, l, col]) => (
            <View key={l} style={{ width: '48%', backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 12, paddingVertical: 8, alignItems: 'center' }}>
              <Text style={{ color: col, fontSize: 18, fontWeight: '900' }}>{v}</Text>
              <Text style={{ color: 'rgba(255,255,255,0.6)', fontSize: 10 }}>{l.toUpperCase()}</Text>
            </View>
          ))}
        </View>
      </View>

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
              {(() => {
                const cur = data.estimated_score ?? 0;
                const pct = Math.min(100, Math.round((cur / target) * 100));
                const hm = data.overview.heatmap;
                const act = hm.slice(-28).filter((d) => d.count > 0).length;
                const dayNames = locale === 'tr' ? ['Paz', 'Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt'] : ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
                const byDay = [0, 0, 0, 0, 0, 0, 0];
                hm.forEach((d) => { byDay[new Date(d.date).getDay()] += d.count; });
                const maxDay = Math.max(...byDay, 1);
                const bestDay = byDay.indexOf(Math.max(...byDay));
                const activeAll = hm.filter((d) => d.count > 0);
                const perDay = activeAll.length ? Math.round(activeAll.reduce((a, d) => a + d.count, 0) / activeAll.length) : 0;
                const gap = Math.max(0, target - cur);
                const ch = Object.entries(data.category_trends).filter(([, pts]) => pts.length > 1).map(([k, pts]) => ({ k, d: pts[pts.length - 1].pct - pts[0].pct }));
                const up = [...ch].sort((a, b) => b.d - a.d).filter((x) => x.d > 0).slice(0, 3);
                const down = [...ch].sort((a, b) => a.d - b.d).filter((x) => x.d < 0).slice(0, 3);
                const sc = data.exams.map((e) => e.score);
                const mean = sc.length ? sc.reduce((a, b) => a + b, 0) / sc.length : 0;
                const sd = sc.length > 1 ? Math.sqrt(sc.reduce((a, b) => a + (b - mean) ** 2, 0) / sc.length) : 0;
                const consistency = sc.length > 1 ? (sd < 5 ? L('Çok istikrarlı', 'Very consistent') : sd < 10 ? L('İstikrarlı', 'Consistent') : L('Dalgalı', 'Volatile')) : '-';
                return (
                  <>
                    <Card style={{ marginTop: spacing.md }}>
                      <Text style={{ color: c.text, fontWeight: '800' }}>🎯 {L('Hedef puanın', 'Your target score')}: <Text style={{ color: '#378ADD' }}>{target}</Text></Text>
                      <View style={{ flexDirection: 'row', gap: 8, marginTop: 8 }}>
                        {[-5, +5].map((dlt) => (
                          <Pressable key={dlt} onPress={() => saveTarget(target + dlt)} style={{ borderRadius: 10, paddingHorizontal: 16, paddingVertical: 6, backgroundColor: c.border }}><Text style={{ color: c.text, fontWeight: '900' }}>{dlt > 0 ? '+5' : '−5'}</Text></Pressable>
                        ))}
                      </View>
                      <View style={{ height: 10, borderRadius: 5, backgroundColor: c.border, marginTop: 10 }}><View style={{ height: 10, borderRadius: 5, width: `${pct}%`, backgroundColor: '#10B981' }} /></View>
                      <Text style={{ color: c.textMuted, fontSize: 12, marginTop: 6 }}>{L('Tahmini puanın', 'Estimated score')}: {cur || '-'} · {gap > 0 ? L(`Hedefe ${gap} puan kaldı (%${pct})`, `${gap} points to go (${pct}%)`) : L('Hedefe ulaştın! 🎉', 'Target reached! 🎉')}</Text>
                    </Card>
                    <Card style={{ marginTop: spacing.md }}>
                      <Text style={{ color: c.text, fontWeight: '800' }}>📅 {L('Çalışma alışkanlığın', 'Your study habits')}</Text>
                      <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 6, marginTop: 10, height: 74 }}>
                        {byDay.map((v, i) => (
                          <View key={i} style={{ flex: 1, alignItems: 'center', justifyContent: 'flex-end' }}>
                            <View style={{ width: '100%', height: Math.max(4, (v / maxDay) * 54), borderTopLeftRadius: 5, borderTopRightRadius: 5, backgroundColor: i === bestDay && v > 0 ? '#F59E0B' : '#378ADD' }} />
                            <Text style={{ color: c.textMuted, fontSize: 10 }}>{dayNames[i]}</Text>
                          </View>
                        ))}
                      </View>
                      <Text style={{ color: c.textMuted, fontSize: 12, marginTop: 8 }}>{L('Son 28 günde', 'Last 28 days')}: {act} {L('aktif gün', 'active days')} · {L('Aktif günde ort.', 'Avg per active day')}: {perDay} {L('soru', 'questions')}</Text>
                    </Card>
                    <Card style={{ marginTop: spacing.md }}>
                      <Text style={{ color: '#059669', fontWeight: '800' }}>📈 {L('En çok gelişen türler', 'Most improved types')}</Text>
                      {up.length === 0 ? <Text style={{ color: c.textMuted, fontSize: 12, marginTop: 4 }}>{L('Karşılaştırma için en az 2 sınav gerekir.', 'Needs at least 2 exams.')}</Text> : up.map((x) => <View key={x.k} style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 6 }}><Text style={{ color: c.text, fontWeight: '700' }}>{t.cats[x.k] ?? x.k}</Text><Text style={{ color: '#059669', fontWeight: '900' }}>▲ {x.d}%</Text></View>)}
                      <Text style={{ color: '#DC2626', fontWeight: '800', marginTop: 14 }}>📉 {L('Gerileyen türler', 'Declining types')}</Text>
                      {down.length === 0 ? <Text style={{ color: c.textMuted, fontSize: 12, marginTop: 4 }}>{L('Gerileyen tür yok 👏', 'No declining types 👏')}</Text> : down.map((x) => <View key={x.k} style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 6 }}><Text style={{ color: c.text, fontWeight: '700' }}>{t.cats[x.k] ?? x.k}</Text><Text style={{ color: '#DC2626', fontWeight: '900' }}>▼ {Math.abs(x.d)}%</Text></View>)}
                      <Text style={{ color: '#7C3AED', fontWeight: '800', marginTop: 14 }}>🎚️ {L('Puan istikrarı', 'Score consistency')}: <Text style={{ color: c.text }}>{consistency}</Text></Text>
                    </Card>
                  </>
                );
              })()}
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
              {data.categories.length > 0 ? (() => {
                const cats = [...data.categories].sort((x, y) => x.pct - y.pct);
                const tiers = [
                  { k: 'weak', title: t.lvWeak, color: '#EF4444', bg: '#FDECEC', list: cats.filter((x) => x.pct < 40) },
                  { k: 'mid', title: t.lvMid, color: '#F59E0B', bg: '#FEF4E0', list: cats.filter((x) => x.pct >= 40 && x.pct < 70) },
                  { k: 'good', title: t.lvGood, color: '#10B981', bg: '#E7F8F1', list: cats.filter((x) => x.pct >= 70) },
                ];
                const totalQ = cats.reduce((a, x) => a + x.total, 0) || 1;
                const totalC = cats.reduce((a, x) => a + x.correct, 0);
                const focus = cats.map((x) => ({ ...x, gain: Math.round(((70 - x.pct) / 100) * x.total) })).filter((x) => x.gain > 0).sort((x, y) => y.gain - x.gain).slice(0, 3);
                const near = cats.filter((x) => (x.pct >= 30 && x.pct < 40) || (x.pct >= 60 && x.pct < 70));
                return (
                  <>
                    <View style={{ flexDirection: 'row', gap: 8, marginTop: spacing.md }}>
                      {tiers.map((x) => (
                        <View key={x.k} style={{ flex: 1, borderRadius: 16, padding: 12, alignItems: 'center', backgroundColor: x.bg }}>
                          <Text style={{ color: x.color, fontSize: 28, fontWeight: '900' }}>{x.list.length}</Text>
                          <Text style={{ color: x.color, fontSize: 11, fontWeight: '800' }}>{x.title}</Text>
                        </View>
                      ))}
                    </View>
                    <Card style={{ marginTop: spacing.md }}>
                      <Text style={{ color: c.text, fontWeight: '800' }}>{t.radarTitle}</Text>
                      <Text style={{ color: c.textMuted, fontSize: 11, marginBottom: 10 }}>{L('Her kutu bir soru türü; renk başarı düzeyini gösterir.', 'Each tile is a question type; colour shows your level.')}</Text>
                      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'space-between' }}>
                        {cats.map((x) => (
                          <View key={x.category} style={{ width: '48%', borderRadius: 14, padding: 10, backgroundColor: lvColor(x.pct) }}>
                            <Text style={{ color: '#fff', fontSize: 22, fontWeight: '900' }}>{x.pct}%</Text>
                            <Text style={{ color: 'rgba(255,255,255,0.92)', fontSize: 11, fontWeight: '700' }}>{t.cats[x.category] ?? x.category}</Text>
                            <Text style={{ color: 'rgba(255,255,255,0.7)', fontSize: 10, marginTop: 2 }}>{x.correct}/{x.total}</Text>
                          </View>
                        ))}
                      </View>
                      <View style={{ flexDirection: 'row', height: 10, borderRadius: 5, overflow: 'hidden', marginTop: 14 }}>
                        {tiers.map((x) => x.list.length > 0 ? <View key={x.k} style={{ width: `${(100 * x.list.reduce((a, y) => a + y.total, 0)) / totalQ}%`, backgroundColor: x.color }} /> : null)}
                      </View>
                      <Text style={{ color: c.textMuted, fontSize: 11, marginTop: 6 }}>{L('Genel doğruluk', 'Overall accuracy')}: <Text style={{ color: c.text, fontWeight: '800' }}>%{Math.round((100 * totalC) / totalQ)}</Text></Text>
                    </Card>
                    <Card style={{ marginTop: spacing.md }}>
                      <Text style={{ color: c.text, fontWeight: '800' }}>🎯 {L('Öncelikli odak alanların', 'Your priority focus areas')}</Text>
                      <Text style={{ color: c.textMuted, fontSize: 11, marginBottom: 8 }}>{L('%70 hedefinde en çok doğru kazandıracak türler.', 'Types that would earn the most at a 70% target.')}</Text>
                      {focus.length === 0 ? <Text style={{ color: c.success }}>{L('Tüm türlerde hedefin üzerindesin!', 'You are above target everywhere!')}</Text> : focus.map((x, i) => (
                        <View key={x.category} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 8 }}>
                          <View style={{ width: 30, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center', backgroundColor: lvColor(x.pct) }}><Text style={{ color: '#fff', fontWeight: '900' }}>{i + 1}</Text></View>
                          <View style={{ flex: 1 }}><Text style={{ color: c.text, fontWeight: '800' }}>{t.cats[x.category] ?? x.category}</Text><Text style={{ color: c.textMuted, fontSize: 11 }}>%{x.pct} → %70 · ≈ +{x.gain} {L('doğru', 'correct')}</Text><PracticeBtn cat={x.category} /></View>
                        </View>
                      ))}
                    </Card>
                    <Card style={{ marginTop: spacing.md }}>
                      <Text style={{ color: c.text, fontWeight: '800' }}>⚡ {L('Hızlı kazanımlar', 'Quick wins')}</Text>
                      <Text style={{ color: c.textMuted, fontSize: 11, marginBottom: 8 }}>{L('Bir üst düzeye çok yakın olduğun türler.', 'Types close to the next level.')}</Text>
                      {near.length === 0 ? <Text style={{ color: c.textMuted }}>{L('Şu an eşiğe yakın tür yok.', 'No type near a threshold now.')}</Text> : near.map((x) => (
                        <View key={x.category} style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 6 }}>
                          <Text style={{ color: c.text, fontWeight: '700' }}>{t.cats[x.category] ?? x.category}</Text><Text style={{ color: lvColor(x.pct), fontWeight: '900' }}>%{x.pct}</Text>
                        </View>
                      ))}
                    </Card>
                    <Card style={{ marginTop: spacing.md }}>
                      <Text style={{ color: c.text, fontWeight: '800', marginBottom: 10 }}>{t.lvlTitle}</Text>
                      {tiers.map((x) => x.list.length === 0 ? null : (
                        <View key={x.k} style={{ marginBottom: 12, borderTopWidth: 4, borderTopColor: x.color, borderRadius: 4, paddingTop: 8 }}>
                          <Text style={{ color: x.color, fontWeight: '900', fontSize: 12, marginBottom: 6 }}>{x.title.toUpperCase()} ({x.list.length})</Text>
                          {x.list.map((w) => (
                            <View key={w.category} style={{ marginBottom: 10 }}>
                              <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 }}>
                                <Text style={{ color: c.text, fontWeight: '700' }}>{t.cats[w.category] ?? w.category}</Text>
                                <Text style={{ color: c.text }}>{w.pct}% · {w.correct}/{w.total}</Text>
                              </View>
                              <Bar pct={w.pct} />
                              {x.k !== 'good' ? <><Text style={{ color: c.textSecondary, fontSize: 12, marginTop: 4 }}>{t.tip}: {t.tips[w.category]}</Text><PracticeBtn cat={w.category} /></> : null}
                            </View>
                          ))}
                        </View>
                      ))}
                    </Card>
                  </>
                );
              })() : null}
            </>
          ) : null}

          {tab === 'exams' ? (
            <>
              {data.exams.length > 0 ? (() => {
                const sc = data.exams.map((e) => e.score);
                const avg = Math.round(sc.reduce((a, b) => a + b, 0) / sc.length);
                const tm = data.exams.filter((e) => e.elapsed_sec).map((e) => e.elapsed_sec as number);
                const avgT = tm.length ? Math.round(tm.reduce((a, b) => a + b, 0) / tm.length / 60) : null;
                return <Tiles items={[[data.exams.length, L('Toplam sınav', 'Total exams'), '#378ADD', '#EAF2FD'], [avg, L('Ortalama puan', 'Average'), '#7B5CFA', '#F1ECFE'], [Math.max(...sc), L('En yüksek', 'Highest'), '#10B981', '#E7F8F1'], [avgT !== null ? `${avgT} ${L('dk', 'min')}` : '-', L('Ort. süre', 'Avg time'), '#F59E0B', '#FEF4E0']]} />;
              })() : null}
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
                    <View key={e.id} style={{ borderTopWidth: i ? 1 : 0, borderTopColor: c.border, paddingVertical: 10, paddingLeft: 10, borderLeftWidth: 4, borderLeftColor: lvColor(e.score), marginTop: i ? 4 : 0 }}>
                      <Pressable onPress={() => setOpen(isOpen ? null : e.id)} style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                        <View style={{ flex: 1 }}>
                          <Text style={{ color: c.text, fontWeight: '800' }}>{title(e)}</Text>
                          <Text style={{ color: c.textMuted, fontSize: 12 }}>{dateOf(e.at)} · {e.correct}/{e.total} · {fmtTime(e.elapsed_sec)}</Text>
                          <Text style={{ color: e.rank ? '#7B5CFA' : c.textMuted, fontSize: 12, fontWeight: '700', marginTop: 2 }}>
                            {e.rank ? `#${e.rank}/${e.participants} · ${t.top}${Math.max(1, Math.round(100 - (e.percentile ?? 0)))}` : t.noRank}
                          </Text>
                        </View>
                        <View style={{ alignItems: 'flex-end' }}>
                          <Text style={{ color: lvColor(e.score), fontSize: 22, fontWeight: '900' }}>{e.score}</Text>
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
              {(() => {
                const tt = data.topic_trends;
                const lastOf = (x: { series: { pct: number }[] }) => x.series[x.series.length - 1]?.pct ?? 0;
                const best = tt.length ? [...tt].sort((a, b) => lastOf(b) - lastOf(a))[0] : null;
                const worst = tt.length ? [...tt].sort((a, b) => lastOf(a) - lastOf(b))[0] : null;
                const nm = (x: { topic_tag: string } | null) => (x ? x.topic_tag.replace(/-/g, ' ') : '-');
                return <Tiles items={[[pTotal.toLocaleString(), L('Pratik sorusu', 'Practice questions'), '#378ADD', '#EAF2FD'], [practiceAcc !== null ? `%${practiceAcc}` : '-', L('Doğruluk', 'Accuracy'), '#7B5CFA', '#F1ECFE'], [nm(best), L('En iyi konu', 'Best topic'), '#10B981', '#E7F8F1'], [nm(worst), L('Geliştirilecek konu', 'Needs work'), '#EF4444', '#FDECEC']]} />;
              })()}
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
                      <View key={k} style={{ paddingVertical: 8, paddingLeft: 10, marginTop: 6, borderLeftWidth: 4, borderLeftColor: lvColor(last) }}>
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
                    <View key={tp.topic_tag} style={{ paddingVertical: 8, paddingLeft: 10, marginTop: 6, borderLeftWidth: 4, borderLeftColor: lvColor(last) }}>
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

export default function ExamResultsScreen() {
  const { locale } = useLocale();
  return isExamLocale(locale) ? <ExamResultsScreenInner /> : <ComingSoon name="Exam Result Analysis" />;
}
