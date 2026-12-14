// src/app/(app)/live-exams.tsx — Canlı YDS / YÖKDİL sınavları (web: app/(app)/live-exams/page.tsx ile aynı içerik).
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';
import { router } from 'expo-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useLocale } from '@/i18n';
import { mockT } from '@/i18n/mockStrings';
import { isExamLocale } from '@/i18n/examSoon';
import { ComingSoon } from '@/components/exams/ComingSoon';
import { liveApi, type LiveExam, type LiveLeaderboard } from '@/api/mock';
import { useThemeColors } from '@/hooks/useThemeColors';
import { spacing } from '@/constants/theme';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { ScreenNavBar } from '@/components/ui/ScreenNavBar';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';

const DAY = 86400000;

function Countdown({ ms, t }: { ms: number; t: { d: string; h: string; m: string; s: string } }) {
  let s = Math.max(0, Math.round(ms / 1000));
  const d = Math.floor(s / 86400); s -= d * 86400;
  const h = Math.floor(s / 3600); s -= h * 3600;
  const m = Math.floor(s / 60); s -= m * 60;
  const box = (v: number, l: string) => (
    <View key={l} style={{ flex: 1, backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 12, paddingVertical: 8, alignItems: 'center' }}>
      <Text style={{ color: '#fff', fontSize: 22, fontWeight: '900' }}>{String(v).padStart(2, '0')}</Text>
      <Text style={{ color: 'rgba(255,255,255,0.6)', fontSize: 10 }}>{l.toUpperCase()}</Text>
    </View>
  );
  return <View style={{ flexDirection: 'row', gap: 6 }}>{box(d, t.d)}{box(h, t.h)}{box(m, t.m)}{box(s, t.s)}</View>;
}

function LiveExamsInner() {
  const { locale } = useLocale();
  const tr = locale === 'tr';
  const L = (a: string, b: string) => (tr ? a : b);
  const t = mockT(locale);
  const c = useThemeColors();
  const qc = useQueryClient();
  const { data, isLoading, dataUpdatedAt } = useQuery({ queryKey: ['live-exams'], queryFn: liveApi.list, refetchInterval: 15000 });
  const [, setTick] = useState(0);
  const [err, setErr] = useState<string | null>(null);
  const [board, setBoard] = useState<Record<string, LiveLeaderboard>>({});
  const [demoVote, setDemoVote] = useState<string | null>(null);
  useEffect(() => { const id = setInterval(() => setTick((x) => x + 1), 1000); return () => clearInterval(id); }, []);

  const now = data ? new Date(data.server_now).getTime() + (Date.now() - dataUpdatedAt) : Date.now();
  const fmtDate = (iso: string) => new Date(iso).toLocaleString(tr ? 'tr-TR' : 'en-GB', { weekday: 'short', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' });
  const label = (e: LiveExam) => `${e.exam_type === 'yds' ? 'YDS' : `YÖKDİL ${t.fields[e.field ?? ''] ?? ''}`} ${e.year}/${e.season}`;

  async function vote(e: LiveExam, optionId: string) {
    setErr(null);
    if (e.id.startsWith('demo')) { setDemoVote(optionId); return; }
    try { await liveApi.vote(e.id, optionId); await qc.invalidateQueries({ queryKey: ['live-exams'] }); } catch { setErr(t.error); }
  }
  async function loadBoard(id: string) {
    try { const b = await liveApi.leaderboard(id); setBoard((x) => ({ ...x, [id]: b })); } catch { setErr(t.error); }
  }

  if (isLoading) return <ScreenContainer><ActivityIndicator style={{ marginTop: 60 }} /></ScreenContainer>;
  const real = data?.exams ?? [];
  const isDemo = real.length === 0;
  const iso = (ms: number) => new Date(ms).toISOString();
  const base = { duration_min: 180, join_window_min: 15, server_now: iso(now), my_session: null, my_vote: null, total_votes: 0, options: [] as LiveExam['options'], poll_closes_at: null, join_deadline: null, starts_at: null, can_join: false, ready: true, title: '', field: null as string | null };
  const demo: LiveExam[] = [
    { ...base, id: 'demo-live', exam_type: 'yds', year: 2026, season: 4, status: 'live', starts_at: iso(now - 4 * 60000), join_deadline: iso(now + 11 * 60000), can_join: true, my_tier: null },
    { ...base, id: 'demo-sched', exam_type: 'yokdil', field: 'saglik', year: 2027, season: 1, status: 'scheduled', starts_at: iso(now + 3 * DAY + 5 * 3600000) },
    { ...base, id: 'demo-poll', exam_type: 'yds', year: 2027, season: 2, status: 'polling', poll_closes_at: iso(now + 4 * DAY), ready: false, my_vote: demoVote, total_votes: 150 + (demoVote ? 1 : 0), options: [{ id: 'o1', starts_at: iso(now + 20 * DAY), votes: 41 }, { id: 'o2', starts_at: iso(now + 27 * DAY), votes: 87 }, { id: 'o3', starts_at: iso(now + 34 * DAY), votes: 22 }] },
    { ...base, id: 'demo-past', exam_type: 'yokdil', field: 'fen', year: 2026, season: 3, status: 'finished', starts_at: iso(now - 40 * DAY), my_session: { id: 'x', status: 'finished', score: 78 } },
  ];
  const demoBoard: LiveLeaderboard = { participants: 412, my_rank: 37, avg_score: 58, top: [96, 94, 93, 91, 90, 88, 87, 85, 84, 83].map((sc, i) => ({ rank: i + 1, score: sc, correct: Math.round(sc * 0.8), elapsed_sec: 9000 + i * 150, me: false })) };
  const exams = isDemo ? demo : real;
  const boardOf = (id: string) => (isDemo ? demoBoard : board[id]);
  const mine = exams.find((x) => x.my_tier !== undefined)?.my_tier ?? null;

  const groups: [string, LiveExam[], string][] = [
    [t.liveNow, exams.filter((e) => e.status === 'live'), '#EF4444'],
    [t.upcoming, exams.filter((e) => e.status === 'scheduled'), '#378ADD'],
    [t.pollGrp, exams.filter((e) => e.status === 'polling'), '#7B5CFA'],
    [t.past, exams.filter((e) => e.status === 'finished').reverse(), '#10B981'],
  ];
  const plans: [string, string, number, string, string][] = [['bronze', L('Bronz', 'Bronze'), 40, '#CD7F32', '#FBF1E6'], ['silver', L('Gümüş', 'Silver'), 60, '#8A94A6', '#F1F3F7'], ['gold', L('Altın', 'Gold'), 80, '#D4A017', '#FEF6DC']];
  const steps: [string, string, string][] = [
    ['🗳️', L('Tarihi seç', 'Pick the date'), L('3 tarih arasından oylama; en çok oy alan kesinleşir.', 'Vote among 3 dates; the top one is final.')],
    ['⏱️', L('Geri sayım', 'Countdown'), L('Tarih kesinleşince geri sayım başlar.', 'Countdown starts once fixed.')],
    ['🔴', L('Aynı anda gir', 'Join together'), L('Başlangıçtan sonra ilk 15 dakikada bağlan.', 'Connect in the first 15 minutes.')],
    ['🏆', L('Sıralamanı gör', 'See your rank'), L('Puan, sıra ve cevap anahtarı sınav sonrası açılır.', 'Score, rank and answer key open afterwards.')],
  ];

  return (
    <ScreenContainer>
      <ScreenNavBar />
      <View style={{ borderRadius: 24, padding: 18, backgroundColor: '#1c1535' }}>
        <Text style={{ color: '#FCA5A5', fontSize: 10, fontWeight: '800', letterSpacing: 1 }}>● {L('ORTAK SINAV', 'SHARED EXAM')}</Text>
        <Text style={{ color: '#fff', fontSize: 22, fontWeight: '900', marginTop: 4 }}>{t.liveTitle}</Text>
        <Text style={{ color: 'rgba(255,255,255,0.7)', fontSize: 13, marginTop: 6 }}>{t.liveSub}</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 14, justifyContent: 'space-between' }}>
          {[['4', L('Yılda sınav', 'Per year')], ['80', L('Soru', 'Questions')], [`180 ${t.m}`, L('Süre', 'Duration')], [`15 ${t.m}`, L('Giriş süresi', 'Entry window')]].map(([v, l]) => (
            <View key={l} style={{ width: '48%', backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 12, paddingVertical: 8, alignItems: 'center' }}>
              <Text style={{ color: '#fff', fontSize: 18, fontWeight: '900' }}>{v}</Text>
              <Text style={{ color: 'rgba(255,255,255,0.6)', fontSize: 10 }}>{l.toUpperCase()}</Text>
            </View>
          ))}
        </View>
      </View>

      <View style={{ marginTop: spacing.md, gap: 8 }}>
        {steps.map(([ic, title, sub], i) => (
          <Card key={title} style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <Text style={{ fontSize: 24 }}>{ic}</Text>
            <View style={{ flex: 1 }}><Text style={{ color: c.text, fontWeight: '800' }}>{i + 1}. {title}</Text><Text style={{ color: c.textMuted, fontSize: 12 }}>{sub}</Text></View>
          </Card>
        ))}
      </View>

      <Card style={{ marginTop: spacing.md }}>
        <Text style={{ color: c.text, fontWeight: '800' }}>👑 {L('Canlı sınav premium üyelere açıktır', 'Live exams are for premium members')}</Text>
        <Text style={{ color: c.textMuted, fontSize: 12, marginTop: 2 }}>{L('Paketine göre soru sayısı değişir; puan kendi soru sayın üzerinden yüzde hesaplanır.', 'Question count depends on your plan; score is a percentage of your own count.')}</Text>
        <View style={{ flexDirection: 'row', gap: 8, marginTop: 10 }}>
          {plans.map(([k, name, n, col, bg]) => (
            <View key={k} style={{ flex: 1, borderRadius: 12, padding: 10, alignItems: 'center', backgroundColor: bg, borderWidth: mine === k ? 2 : 0, borderColor: col }}>
              <Text style={{ color: col, fontWeight: '900', fontSize: 12 }}>{name}</Text>
              <Text style={{ color: '#111', fontWeight: '900', fontSize: 24 }}>{n}</Text>
              <Text style={{ color: '#6B7280', fontSize: 10 }}>{L('soru', 'questions')}</Text>
            </View>
          ))}
        </View>
        {!mine ? <View style={{ marginTop: 10 }}><Button title={L('Premium\'a geç', 'Go premium')} onPress={() => router.push('/(app)/premium' as never)} /></View> : null}
      </Card>

      {isDemo ? (
        <View style={{ marginTop: spacing.md, borderWidth: 2, borderStyle: 'dashed', borderColor: '#FCD34D', borderRadius: 16, padding: 12, backgroundColor: '#FFFBEB' }}>
          <Text style={{ color: '#92400E', fontSize: 13 }}><Text style={{ fontWeight: '900' }}>{L('Örnek önizleme', 'Sample preview')}</Text> · {L('Şu an planlanmış canlı sınav yok. Aşağıdakiler, sınav yüklenince sayfanın nasıl görüneceğini gösteren örnek verilerdir.', 'No live exam is scheduled. Below is sample data showing how the page will look once an exam is loaded.')}</Text>
        </View>
      ) : null}
      {err ? <Text style={{ color: c.danger, marginTop: 8 }}>{err}</Text> : null}

      {groups.map(([name, list, color]) => list.length > 0 ? (
        <View key={name} style={{ marginTop: spacing.lg }}>
          <Text style={{ color, fontSize: 12, fontWeight: '900', marginBottom: 8 }}>● {name.toUpperCase()} ({list.length})</Text>
          {list.map((e) => {
            const joinLeft = e.join_deadline ? Math.max(0, Math.round((new Date(e.join_deadline).getTime() - now) / 60000)) : 0;
            const b = boardOf(e.id);
            return (
              <Card key={e.id} style={{ marginBottom: 10, borderLeftWidth: 5, borderLeftColor: color }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                  <View>
                    <Text style={{ color: c.text, fontSize: 17, fontWeight: '900' }}>{label(e)}</Text>
                    <Text style={{ color: c.textMuted, fontSize: 12 }}>{e.duration_min} {t.m} · 80 {L('soru', 'questions')}</Text>
                  </View>
                  {e.status === 'live' ? <Text style={{ color: '#fff', backgroundColor: '#EF4444', borderRadius: 12, paddingHorizontal: 10, paddingVertical: 3, fontWeight: '900', fontSize: 11 }}>LIVE</Text> : null}
                </View>

                {e.status === 'polling' ? (
                  <View style={{ marginTop: 10 }}>
                    <Text style={{ color: c.textMuted, fontSize: 12, marginBottom: 8 }}>{t.pollEnds}: {e.poll_closes_at ? fmtDate(e.poll_closes_at) : '-'} · {e.total_votes} {t.votes}</Text>
                    {e.options.map((o) => {
                      const pct = e.total_votes ? Math.round((100 * o.votes) / e.total_votes) : 0;
                      const m = e.my_vote === o.id;
                      return (
                        <Pressable key={o.id} onPress={() => vote(e, o.id)} style={{ borderWidth: m ? 2 : 1, borderColor: m ? '#7B5CFA' : c.border, borderRadius: 12, padding: 10, marginBottom: 8, overflow: 'hidden' }}>
                          <View style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: `${pct}%`, backgroundColor: '#7B5CFA22' }} />
                          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                            <Text style={{ color: c.text, fontWeight: '700' }}>{m ? '✓ ' : ''}{fmtDate(o.starts_at)}</Text>
                            <Text style={{ color: c.textMuted, fontSize: 12 }}>{o.votes} · {pct}%</Text>
                          </View>
                        </Pressable>
                      );
                    })}
                    {e.my_vote ? <Text style={{ color: c.success, fontSize: 12, fontWeight: '700' }}>{t.voted}</Text> : null}
                  </View>
                ) : null}

                {(e.status === 'scheduled' || e.status === 'live') && e.starts_at ? (
                  <View style={{ marginTop: 10 }}>
                    <Text style={{ color: c.textSecondary }}>{t.startsAt}: <Text style={{ fontWeight: '800' }}>{fmtDate(e.starts_at)}</Text></Text>
                    {e.status === 'scheduled' ? (
                      <View style={{ marginTop: 10, borderRadius: 16, padding: 12, backgroundColor: '#16214d' }}>
                        <Text style={{ color: 'rgba(255,255,255,0.6)', fontSize: 11, fontWeight: '700', marginBottom: 6 }}>{t.startsIn}</Text>
                        <Countdown ms={new Date(e.starts_at).getTime() - now} t={t} />
                      </View>
                    ) : null}
                    {e.status === 'live' && !e.my_session ? (
                      <View style={{ marginTop: 10, borderRadius: 14, padding: 10, backgroundColor: '#FEF2F2' }}>
                        <Text style={{ color: '#B91C1C', fontWeight: '800' }}>{L(`Girişe son ${joinLeft} dakika`, `${joinLeft} minutes left to enter`)}</Text>
                        <View style={{ height: 7, borderRadius: 4, backgroundColor: '#FECACA', marginTop: 6 }}><View style={{ height: 7, borderRadius: 4, backgroundColor: '#EF4444', width: `${Math.min(100, (joinLeft / e.join_window_min) * 100)}%` }} /></View>
                      </View>
                    ) : null}
                    <View style={{ marginTop: 10 }}>
                      {e.my_session?.status === 'finished' ? (
                        <Text style={{ color: c.success, fontWeight: '800' }}>{t.done} · {t.score}: {e.my_session.score}</Text>
                      ) : e.can_join ? (
                        <Button title={e.ready ? `🔴 ${t.joinBtn}` : t.notReady} disabled={!e.ready} onPress={() => (isDemo ? setErr(L('Bu bir örnek önizleme; gerçek sınav yüklenince giriş açılır.', 'Sample preview; entry opens once a real exam is loaded.')) : router.push({ pathname: '/(app)/mock', params: { type: e.exam_type, live: e.id } }))} />
                      ) : e.status === 'live' && e.my_tier === null ? (
                        <Button title={L('Girmek için premium gerekli', 'Premium required to enter')} onPress={() => router.push('/(app)/premium' as never)} />
                      ) : e.status === 'live' ? <Text style={{ color: c.textMuted, fontWeight: '700' }}>{t.closed}</Text> : null}
                    </View>
                  </View>
                ) : null}

                {e.status === 'finished' ? (
                  <View style={{ marginTop: 10 }}>
                    {e.my_session?.status === 'finished' ? (
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: '#ECFDF5', borderRadius: 14, padding: 10 }}>
                        <Text style={{ color: '#059669', fontSize: 28, fontWeight: '900' }}>{e.my_session.score}</Text>
                        <Text style={{ color: '#065F46', fontWeight: '700' }}>{t.score}</Text>
                      </View>
                    ) : null}
                    {!b ? (
                      <Text style={{ color: c.primary, fontWeight: '800', marginTop: 8 }} onPress={() => loadBoard(e.id)}>🏆 {t.board} ›</Text>
                    ) : (
                      <View style={{ marginTop: 10 }}>
                        <View style={{ flexDirection: 'row', gap: 8 }}>
                          {[[String(b.participants), t.participants, '#378ADD'], [String(b.avg_score ?? '-'), t.avg, '#7B5CFA'], [b.my_rank ? `#${b.my_rank}` : '-', t.yourRank, '#10B981']].map(([v, l, col]) => (
                            <View key={l} style={{ flex: 1, alignItems: 'center', borderRadius: 12, paddingVertical: 8, backgroundColor: c.border }}>
                              <Text style={{ color: col, fontSize: 18, fontWeight: '900' }}>{v}</Text><Text style={{ color: c.textMuted, fontSize: 10 }}>{l}</Text>
                            </View>
                          ))}
                        </View>
                        <View style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'center', gap: 8, marginTop: 14 }}>
                          {[b.top[1], b.top[0], b.top[2]].filter(Boolean).map((r) => (
                            <View key={r.rank} style={{ width: 86, alignItems: 'center' }}>
                              <Text style={{ color: c.text, fontWeight: '900' }}>{r.score}</Text>
                              <View style={{ width: '100%', height: r.rank === 1 ? 80 : r.rank === 2 ? 56 : 42, borderTopLeftRadius: 10, borderTopRightRadius: 10, alignItems: 'center', paddingTop: 4, backgroundColor: r.rank === 1 ? '#F59E0B' : r.rank === 2 ? '#94A3B8' : '#EA8A3C' }}>
                                <Text style={{ color: '#fff', fontWeight: '900' }}>#{r.rank}</Text>
                              </View>
                            </View>
                          ))}
                        </View>
                        {b.top.slice(0, 10).map((r) => (
                          <View key={r.rank} style={{ flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 5, borderTopWidth: 1, borderTopColor: c.border }}>
                            <Text style={{ width: 34, color: r.me ? c.primary : c.text, fontWeight: '800' }}>#{r.rank}</Text>
                            <View style={{ flex: 1, height: 7, borderRadius: 4, backgroundColor: c.border }}><View style={{ height: 7, borderRadius: 4, width: `${r.score}%`, backgroundColor: '#5B6FF0' }} /></View>
                            <Text style={{ color: r.me ? c.primary : c.text, fontWeight: '900', width: 30, textAlign: 'right' }}>{r.score}</Text>
                          </View>
                        ))}
                      </View>
                    )}
                  </View>
                ) : null}
              </Card>
            );
          })}
        </View>
      ) : null)}
    </ScreenContainer>
  );
}

export default function LiveExamsScreen() {
  const { locale } = useLocale();
  return isExamLocale(locale) ? <LiveExamsInner /> : <ComingSoon name="Live Exams" />;
}
