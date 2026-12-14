// src/app/(app)/focus.tsx — Odak Odası (14 Aralık 2026), web app/(app)/focus/page.tsx'in mobil karşılığı.
// Sessiz ortak oda: sohbet YOK, rapor/engel var. Mobilde Realtime yok (supabase-js kurulu değil) → 4 sn POLLING.
// Geri standardı: altta mavi BackBar (bir üst ekran). Karakterler şimdilik 2D yer tutucu (3D sonraki aşama).
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, Text, View } from 'react-native';
import Svg, { Circle, Ellipse, Path, Rect } from 'react-native-svg';
import { useLocale } from '@/i18n';
import { FOCUS_STRINGS, fillN } from '@/i18n/focusStrings';
import { focusApi, type FocusRoomState, type FocusSeat } from '@/api/focus';
import { useThemeColors } from '@/hooks/useThemeColors';
import { radius, spacing } from '@/constants/theme';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { BackBar } from '@/components/lexo/BackBar';

const MINUTES = [15, 25, 45];
type Phase = 'lobby' | 'room' | 'done';
const POLL_MS = 4000;

const fmt = (sec: number) => {
  const s = Math.max(0, sec);
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
};

function Avatar({ name, state, me }: { name: string; state: 'focus' | 'break'; me: boolean }) {
  let h = 0;
  for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) % 360;
  return (
    <Svg width={52} height={52} viewBox="0 0 64 64" opacity={me ? 1 : 0.95}>
      <Rect x={14} y={34} width={36} height={24} rx={10} fill={`hsl(${h}, 65%, 55%)`} />
      <Circle cx={32} cy={24} r={13} fill="#FFD9B8" />
      <Circle cx={27} cy={23} r={1.8} fill="#1f2937" />
      <Circle cx={37} cy={23} r={1.8} fill="#1f2937" />
      {state === 'break'
        ? <Ellipse cx={32} cy={30} rx={3} ry={2.2} fill="#b45309" />
        : <Path d="M28 30 Q32 33 36 30" stroke="#1f2937" strokeWidth={1.6} fill="none" strokeLinecap="round" />}
    </Svg>
  );
}

export default function FocusScreen() {
  const { locale } = useLocale();
  const c = useThemeColors();
  const t = FOCUS_STRINGS[locale] ?? FOCUS_STRINGS.en;
  const [phase, setPhase] = useState<Phase>('lobby');
  const [minutes, setMinutes] = useState(25);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [msg, setMsg] = useState('');
  const [stats, setStats] = useState<{ focused_today: number; online_now: number } | null>(null);
  const [room, setRoom] = useState<FocusRoomState | null>(null);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [endsAt, setEndsAt] = useState(0);
  const [now, setNow] = useState(() => Date.now());
  const [myState, setMyState] = useState<'focus' | 'break'>('focus');
  const [xp, setXp] = useState<number | null>(null);
  const [menuFor, setMenuFor] = useState<string | null>(null);
  const hbSec = useRef(20);
  const completing = useRef(false);

  const loadStats = useCallback(() => { focusApi.statsToday().then(setStats).catch(() => {}); }, []);
  useEffect(() => { loadStats(); }, [loadStats]);

  const roomId = room?.room.id;
  const refetch = useCallback(async () => {
    if (!roomId || !sessionId) return;
    try { setRoom(await focusApi.room(roomId, sessionId)); } catch { /* sessiz */ }
  }, [roomId, sessionId]);

  useEffect(() => {
    if (phase !== 'room') return;
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [phase]);

  useEffect(() => {
    if (phase !== 'room' || !sessionId) return;
    const id = setInterval(() => { focusApi.heartbeat(sessionId).catch(() => {}); }, hbSec.current * 1000);
    return () => clearInterval(id);
  }, [phase, sessionId]);

  useEffect(() => {
    if (phase !== 'room' || !roomId) return;
    const id = setInterval(refetch, POLL_MS);
    return () => clearInterval(id);
  }, [phase, roomId, refetch]);

  const remaining = Math.round((endsAt - now) / 1000);

  const finish = useCallback(async () => {
    if (!sessionId || completing.current) return;
    completing.current = true;
    try { setXp((await focusApi.complete(sessionId)).xp_awarded ?? 0); } catch { setXp(0); }
    setPhase('done');
    loadStats();
  }, [sessionId, loadStats]);

  useEffect(() => {
    if (phase === 'room' && remaining <= 0) {
      const id = setTimeout(() => { finish(); }, 0);
      return () => clearTimeout(id);
    }
  }, [phase, remaining, finish]);

  // Ekrandan çıkarken oturumu kapat
  useEffect(() => {
    return () => { if (sessionId && phase === 'room') focusApi.leave(sessionId).catch(() => {}); };
  }, [sessionId, phase]);

  const join = async () => {
    setBusy(true); setErr('');
    try {
      const r = await focusApi.join(minutes);
      hbSec.current = r.heartbeat_interval || 20;
      setSessionId(r.session_id);
      setRoom(r);
      setEndsAt(new Date(r.started_at).getTime() + r.planned_min * 60_000);
      setNow(Date.now());
      setMyState('focus'); setXp(null); completing.current = false;
      setPhase('room');
    } catch { setErr(t.error); }
    setBusy(false);
  };

  const toggleBreak = async () => {
    if (!sessionId) return;
    const prev = myState;
    const next = prev === 'focus' ? 'break' : 'focus';
    setMyState(next);
    try { await focusApi.setState(sessionId, next); refetch(); } catch { setMyState(prev); }
  };

  const leave = async () => {
    if (sessionId) await focusApi.leave(sessionId).catch(() => {});
    setPhase('lobby'); setRoom(null); setSessionId(null); loadStats();
  };

  const act = async (kind: 'report' | 'block', s: FocusSeat) => {
    setMenuFor(null);
    try {
      if (kind === 'report') { await focusApi.report(s.public_id); setMsg(t.reportSent); }
      else { await focusApi.block(s.public_id); setMsg(t.blocked); refetch(); }
    } catch { setMsg(t.error); }
    setTimeout(() => setMsg(''), 3000);
  };

  const card = { borderRadius: radius.lg, borderWidth: 1, borderColor: c.border, backgroundColor: c.surface, padding: spacing.md } as const;
  const btn = (bg: string) => ({ backgroundColor: bg, borderRadius: radius.md, paddingVertical: 12, paddingHorizontal: 16, alignItems: 'center' as const });

  return (
    <ScreenContainer>
      <ScrollView contentContainerStyle={{ paddingBottom: spacing.xl, gap: spacing.md }}>
        <View>
          <Text style={{ color: c.text, fontSize: 22, fontWeight: '800' }}>{t.title}</Text>
          <Text style={{ color: c.textMuted, fontSize: 13 }}>{t.subtitle}</Text>
        </View>
        {msg ? <View style={{ ...card, backgroundColor: c.primarySoft }}><Text style={{ color: c.text, fontWeight: '700' }}>{msg}</Text></View> : null}
        {err ? <View style={{ ...card, borderColor: '#DC2626' }}><Text style={{ color: '#DC2626', fontWeight: '700' }}>{err}</Text></View> : null}

        {phase === 'lobby' && (
          <View style={{ ...card, gap: spacing.sm }}>
            <Text style={{ color: c.text }}>{t.quiet}</Text>
            {stats ? (
              <View style={{ gap: 2 }}>
                <Text style={{ color: c.textMuted, fontSize: 13 }}>{fillN(t.onlineNow, stats.online_now)}</Text>
                <Text style={{ color: c.textMuted, fontSize: 13 }}>{fillN(t.focusedToday, stats.focused_today)}</Text>
              </View>
            ) : null}
            <View style={{ flexDirection: 'row', gap: spacing.sm }}>
              {MINUTES.map((m) => (
                <Pressable key={m} onPress={() => setMinutes(m)}
                  style={{ flex: 1, alignItems: 'center', paddingVertical: 12, borderRadius: radius.md, borderWidth: 1.5, borderColor: m === minutes ? c.primary : c.border, backgroundColor: m === minutes ? c.primarySoft : c.surface }}>
                  <Text style={{ color: c.text, fontSize: 18, fontWeight: '800' }}>{m} <Text style={{ fontSize: 11 }}>{t.minutes}</Text></Text>
                </Pressable>
              ))}
            </View>
            <Pressable onPress={join} disabled={busy} style={{ ...btn(c.primary), opacity: busy ? 0.6 : 1 }}>
              {busy ? <ActivityIndicator color="#fff" /> : <Text style={{ color: '#fff', fontWeight: '800' }}>{t.join}</Text>}
            </Pressable>
          </View>
        )}

        {phase === 'room' && room && (
          <>
            <View style={{ ...card, alignItems: 'center', gap: 4 }}>
              <Text style={{ color: c.textMuted, fontSize: 12 }}>{t.roomLabel}: {room.room.name} · {fillN(t.onlineNow, room.count)}</Text>
              <Text style={{ color: c.text, fontSize: 56, fontWeight: '900', fontVariant: ['tabular-nums'] }}>{fmt(remaining)}</Text>
              <Text style={{ color: c.textMuted, fontSize: 13 }}>{t.timeLeft}</Text>
              <View style={{ flexDirection: 'row', gap: spacing.sm, marginTop: spacing.sm }}>
                <Pressable onPress={toggleBreak} style={{ ...btn(c.primarySoft as string) }}>
                  <Text style={{ color: c.text, fontWeight: '800' }}>{myState === 'focus' ? t.takeBreak : t.resume}</Text>
                </Pressable>
                <Pressable onPress={leave} style={{ ...btn('#FEE2E2') }}>
                  <Text style={{ color: '#B91C1C', fontWeight: '800' }}>{t.leave}</Text>
                </Pressable>
              </View>
            </View>

            <View style={{ ...card, flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
              {room.seats.map((s) => (
                <View key={s.public_id} style={{ width: '30%', flexGrow: 1, alignItems: 'center', padding: spacing.xs, borderRadius: radius.md, backgroundColor: s.is_me ? c.primarySoft : 'transparent' }}>
                  <Avatar name={s.nickname} state={s.state} me={s.is_me} />
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 2 }}>
                    <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: s.state === 'focus' ? '#10B981' : '#FBBF24' }} />
                    <Text numberOfLines={1} style={{ color: c.text, fontSize: 12, fontWeight: '700', maxWidth: 80 }}>{s.is_me ? t.you : s.nickname}</Text>
                  </View>
                  <Text style={{ color: c.textMuted, fontSize: 11 }}>{s.state === 'focus' ? t.focusing : t.onBreak}</Text>
                  {!s.is_me && (
                    <Pressable onPress={() => setMenuFor(menuFor === s.public_id ? null : s.public_id)} hitSlop={8} accessibilityLabel={`${t.report} / ${t.block}`}
                      style={{ position: 'absolute', top: 0, right: 4 }}>
                      <Text style={{ color: c.textMuted, fontSize: 18 }}>⋯</Text>
                    </Pressable>
                  )}
                  {menuFor === s.public_id && (
                    <View style={{ flexDirection: 'row', gap: 6, marginTop: 4 }}>
                      <Pressable onPress={() => act('report', s)}><Text style={{ color: '#B45309', fontSize: 12, fontWeight: '700' }}>{t.report}</Text></Pressable>
                      <Pressable onPress={() => act('block', s)}><Text style={{ color: '#B91C1C', fontSize: 12, fontWeight: '700' }}>{t.block}</Text></Pressable>
                    </View>
                  )}
                </View>
              ))}
            </View>
          </>
        )}

        {phase === 'done' && (
          <View style={{ ...card, alignItems: 'center', gap: spacing.sm }}>
            <Text style={{ fontSize: 40 }}>🎯</Text>
            <Text style={{ color: c.text, fontSize: 18, fontWeight: '800' }}>{t.doneTitle}</Text>
            <Text style={{ color: c.textMuted, textAlign: 'center' }}>{xp && xp > 0 ? fillN(t.doneXp, xp) : t.doneNoXp}</Text>
            <Pressable onPress={() => { setPhase('lobby'); setRoom(null); setSessionId(null); }} style={btn(c.primary)}>
              <Text style={{ color: '#fff', fontWeight: '800' }}>{t.again}</Text>
            </Pressable>
          </View>
        )}
      </ScrollView>
      <BackBar fallback="/(app)/dashboard" />
    </ScreenContainer>
  );
}
