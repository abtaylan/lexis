// src/app/(app)/live-exams.tsx — Canlı YDS / YÖKDİL sınavları (web: app/(app)/live-exams/page.tsx ile aynı içerik).
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';
import { router } from 'expo-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useLocale } from '@/i18n';
import { mockT } from '@/i18n/mockStrings';
import { liveApi, type LiveExam, type LiveLeaderboard } from '@/api/mock';
import { useThemeColors } from '@/hooks/useThemeColors';
import { spacing } from '@/constants/theme';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { ScreenNavBar } from '@/components/ui/ScreenNavBar';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';

export default function LiveExamsScreen() {
  const { locale } = useLocale();
  const t = mockT(locale);
  const c = useThemeColors();
  const qc = useQueryClient();
  const { data, isLoading, dataUpdatedAt } = useQuery({ queryKey: ['live-exams'], queryFn: liveApi.list, refetchInterval: 15000 });
  const [, setTick] = useState(0);
  const [err, setErr] = useState<string | null>(null);
  const [board, setBoard] = useState<Record<string, LiveLeaderboard>>({});
  useEffect(() => { const id = setInterval(() => setTick((x) => x + 1), 1000); return () => clearInterval(id); }, []);

  const now = data ? new Date(data.server_now).getTime() + (Date.now() - dataUpdatedAt) : Date.now();
  const fmtDate = (iso: string) => new Date(iso).toLocaleString(locale === 'tr' ? 'tr-TR' : 'en-GB', { weekday: 'short', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' });
  const cd = (iso: string) => {
    let s = Math.max(0, Math.round((new Date(iso).getTime() - now) / 1000));
    const d = Math.floor(s / 86400); s -= d * 86400;
    const h = Math.floor(s / 3600); s -= h * 3600;
    const m = Math.floor(s / 60); s -= m * 60;
    return `${d ? `${d}${t.d} ` : ''}${d || h ? `${h}${t.h} ` : ''}${m}${t.m} ${s}${t.s}`;
  };
  const label = (e: LiveExam) => `${e.exam_type === 'yds' ? 'YDS' : `YÖKDİL ${t.fields[e.field ?? ''] ?? ''}`} ${e.year}/${e.season}`;

  async function vote(e: LiveExam, optionId: string) {
    setErr(null);
    try { await liveApi.vote(e.id, optionId); await qc.invalidateQueries({ queryKey: ['live-exams'] }); } catch { setErr(t.error); }
  }
  async function loadBoard(id: string) {
    try { const b = await liveApi.leaderboard(id); setBoard((x) => ({ ...x, [id]: b })); } catch { setErr(t.error); }
  }

  if (isLoading) return <ScreenContainer><ActivityIndicator style={{ marginTop: 60 }} /></ScreenContainer>;
  const exams = data?.exams ?? [];
  const groups: [string, LiveExam[]][] = [
    [t.liveNow, exams.filter((e) => e.status === 'live')],
    [t.upcoming, exams.filter((e) => e.status === 'scheduled')],
    [t.pollGrp, exams.filter((e) => e.status === 'polling')],
    [t.past, exams.filter((e) => e.status === 'finished').reverse()],
  ];

  return (
    <ScreenContainer>
      <ScreenNavBar />
      <Text style={{ color: c.text, fontSize: 20, fontWeight: '900' }}>{t.liveTitle}</Text>
      <Text style={{ color: c.textSecondary, marginTop: 6 }}>{t.liveSub}</Text>
      {err ? <Text style={{ color: c.danger, marginTop: 8 }}>{err}</Text> : null}
      {exams.length === 0 ? <Text style={{ color: c.textMuted, textAlign: 'center', marginTop: 32 }}>{t.liveEmpty}</Text> : null}
      {groups.map(([name, list]) => list.length > 0 ? (
        <View key={name} style={{ marginTop: spacing.lg }}>
          <Text style={{ color: c.textMuted, fontSize: 12, fontWeight: '800', marginBottom: 8 }}>{name.toUpperCase()}</Text>
          {list.map((e) => (
            <Card key={e.id} style={{ marginBottom: 10 }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                <Text style={{ color: c.text, fontWeight: '800' }}>{label(e)}</Text>
                {e.status === 'live' ? <Text style={{ color: c.danger, fontWeight: '900', fontSize: 12 }}>LIVE</Text> : null}
              </View>
              {e.status === 'polling' ? (
                <View style={{ marginTop: 10 }}>
                  <Text style={{ color: c.textMuted, fontSize: 12, marginBottom: 8 }}>{t.pollEnds}: {e.poll_closes_at ? fmtDate(e.poll_closes_at) : '-'} · {e.total_votes} {t.votes}</Text>
                  {e.options.map((o) => {
                    const pct = e.total_votes ? Math.round((100 * o.votes) / e.total_votes) : 0;
                    const mine = e.my_vote === o.id;
                    return (
                      <Pressable key={o.id} onPress={() => vote(e, o.id)} style={{ borderWidth: mine ? 2 : 1, borderColor: mine ? c.primary : c.border, borderRadius: 12, padding: 10, marginBottom: 8, overflow: 'hidden' }}>
                        <View style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: `${pct}%`, backgroundColor: c.primarySoft }} />
                        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                          <Text style={{ color: c.text }}>{mine ? '✓ ' : ''}{fmtDate(o.starts_at)}</Text>
                          <Text style={{ color: c.textMuted, fontSize: 12 }}>{o.votes} · {pct}%</Text>
                        </View>
                      </Pressable>
                    );
                  })}
                  {e.my_vote ? <Text style={{ color: c.success, fontSize: 12 }}>{t.voted}</Text> : null}
                </View>
              ) : null}
              {(e.status === 'scheduled' || e.status === 'live') && e.starts_at ? (
                <View style={{ marginTop: 10 }}>
                  <Text style={{ color: c.textSecondary }}>{t.startsAt}: {fmtDate(e.starts_at)}</Text>
                  {e.status === 'scheduled' ? <Text style={{ color: c.primary, fontSize: 18, fontWeight: '800', marginTop: 4 }}>{t.startsIn}: {cd(e.starts_at)}</Text> : null}
                  {e.join_deadline && e.status === 'live' && !e.my_session ? <Text style={{ color: c.textMuted, fontSize: 12, marginTop: 4 }}>{t.joinUntil}: {fmtDate(e.join_deadline)}</Text> : null}
                  <View style={{ marginTop: 10 }}>
                    {e.my_session?.status === 'finished' ? (
                      <Text style={{ color: c.success, fontWeight: '700' }}>{t.done} · {t.score}: {e.my_session.score}</Text>
                    ) : e.can_join ? (
                      <Button title={e.ready ? t.joinBtn : t.notReady} disabled={!e.ready} onPress={() => router.push({ pathname: '/(app)/mock', params: { type: e.exam_type, live: e.id } })} />
                    ) : e.status === 'live' ? <Text style={{ color: c.textMuted, fontWeight: '700' }}>{t.closed}</Text> : null}
                  </View>
                </View>
              ) : null}
              {e.status === 'finished' ? (
                <View style={{ marginTop: 10 }}>
                  {e.my_session?.status === 'finished' ? <Text style={{ color: c.success, fontWeight: '700' }}>{t.score}: {e.my_session.score}</Text> : null}
                  {!board[e.id] ? (
                    <Text style={{ color: c.primary, fontWeight: '700', marginTop: 4 }} onPress={() => loadBoard(e.id)}>{t.board} ›</Text>
                  ) : (
                    <View style={{ marginTop: 6 }}>
                      <Text style={{ color: c.textMuted, fontSize: 12 }}>{board[e.id].participants} {t.participants} · {t.avg}: {board[e.id].avg_score ?? '-'}{board[e.id].my_rank ? ` · ${t.yourRank}: ${board[e.id].my_rank}` : ''}</Text>
                      {board[e.id].top.slice(0, 10).map((r) => (
                        <View key={r.rank} style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 2 }}>
                          <Text style={{ color: r.me ? c.primary : c.text, fontWeight: r.me ? '800' : '400' }}>#{r.rank}</Text>
                          <Text style={{ color: r.me ? c.primary : c.text, fontWeight: r.me ? '800' : '400' }}>{r.score}</Text>
                        </View>
                      ))}
                    </View>
                  )}
                </View>
              ) : null}
            </Card>
          ))}
        </View>
      ) : null)}
    </ScreenContainer>
  );
}
