// src/app/(app)/focus.tsx — Odak Odası (14 Aralık 2026), web app/(app)/focus/page.tsx'in mobil karşılığı.
// Sessiz ortak oda: sohbet YOK, rapor/engel var. Mobilde Realtime yok (supabase-js kurulu değil) → 4 sn POLLING.
// Geri standardı: altta mavi BackBar (bir üst ekran). Karakterler şimdilik 2D yer tutucu (3D sonraki aşama).
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, Text, View } from 'react-native';
import { useLocale } from '@/i18n';
import { FOCUS_STRINGS, ROOM_SIZES, ROOM_SIZE_STRINGS, fillN } from '@/i18n/focusStrings';
import { CHARACTER_STRINGS } from '@/i18n/characterStrings';
import { RoomView } from '@/components/focus/RoomView';
import { router } from 'expo-router';
import { focusApi, type FocusSeat } from '@/api/focus';
import { useFocusSession } from '@/store/focusSession';
import { useThemeColors } from '@/hooks/useThemeColors';
import { radius, spacing } from '@/constants/theme';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { BackBar } from '@/components/lexo/BackBar';
import { escapeT } from '@/i18n/escapeStrings';
import { useIsKidMode } from '@/store/kidMode';

const MINUTES = [15, 25, 45, 60];

const fmt = (sec: number) => {
  const s = Math.max(0, sec);
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
};

function Picker({ value, onChange, min, max, step, presets, fmt }: { value: number; onChange: (n: number) => void; min: number; max: number; step: number; presets: readonly number[]; fmt: (n: number) => string }) {
  const c = useThemeColors();
  const set = (n: number) => onChange(Math.max(min, Math.min(max, n)));
  const sq = { width: 46, height: 46, borderRadius: radius.md, borderWidth: 1, borderColor: c.border, alignItems: 'center' as const, justifyContent: 'center' as const, backgroundColor: c.surface };
  return (
    <View style={{ gap: spacing.xs }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
        <Pressable onPress={() => set(value - step)} disabled={value <= min} style={{ ...sq, opacity: value <= min ? 0.4 : 1 }} accessibilityLabel="−"><Text style={{ color: c.text, fontSize: 24, fontWeight: '700' }}>−</Text></Pressable>
        <View style={{ flex: 1, alignItems: 'center', paddingVertical: 11, borderRadius: radius.md, borderWidth: 1.5, borderColor: c.primary, backgroundColor: c.primarySoft }}>
          <Text style={{ color: c.text, fontSize: 18, fontWeight: '800' }}>{fmt(value)}</Text>
        </View>
        <Pressable onPress={() => set(value + step)} disabled={value >= max} style={{ ...sq, opacity: value >= max ? 0.4 : 1 }} accessibilityLabel="+"><Text style={{ color: c.text, fontSize: 24, fontWeight: '700' }}>+</Text></Pressable>
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {presets.map((n) => (
          <Pressable key={n} onPress={() => set(n)} style={{ paddingHorizontal: 12, paddingVertical: 5, borderRadius: radius.sm ?? 8, borderWidth: 1, borderColor: value === n ? c.primary : c.border }}>
            <Text style={{ color: value === n ? c.primary : c.textMuted, fontSize: 12, fontWeight: '700' }}>{fmt(n)}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

export default function FocusScreen() {
  const { locale } = useLocale();
  const c = useThemeColors();
  const t = FOCUS_STRINGS[locale] ?? FOCUS_STRINGS.en;
  const f = useFocusSession();
  const { phase, room, remaining, myState, xp, busy, setWatching, refetch } = f;
  const isKid = useIsKidMode();
  const [minutes, setMinutes] = useState(25);
  const [size, setSize] = useState<number>(8);
  const rs = ROOM_SIZE_STRINGS[locale] ?? ROOM_SIZE_STRINGS.en;
  const ct = CHARACTER_STRINGS[locale] ?? CHARACTER_STRINGS.en;
  const [msg, setMsg] = useState('');
  const [stats, setStats] = useState<{ focused_today: number; online_now: number } | null>(null);
  const [menuFor, setMenuFor] = useState<string | null>(null);
  const err = f.error ? t.error : '';

  // Oturum uygulama genelinde (store/focusSession.tsx) yaşar; bu ekran yalnızca izler.
  useEffect(() => { setWatching(true); return () => setWatching(false); }, [setWatching]);
  useEffect(() => { focusApi.statsToday().then(setStats).catch(() => {}); }, [f.statsVersion]);

  const join = () => f.join(minutes, size);
  const toggleBreak = () => f.toggleBreak();
  const leave = () => f.leave();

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
            <Picker value={minutes} onChange={setMinutes} min={10} max={90} step={5} presets={MINUTES} fmt={(n) => `${n} ${t.minutes}`} />
            <Text style={{ color: c.textMuted, fontSize: 12, fontWeight: '700' }}>{rs.roomSize}</Text>
            <Picker value={size} onChange={setSize} min={2} max={12} step={1} presets={ROOM_SIZES} fmt={(n) => fillN(rs.seatsOf, n)} />
            <Pressable onPress={join} disabled={busy} style={{ ...btn(c.primary), opacity: busy ? 0.6 : 1 }}>
              {busy ? <ActivityIndicator color="#fff" /> : <Text style={{ color: '#fff', fontWeight: '800' }}>{t.join}</Text>}
            </Pressable>
            <Pressable onPress={() => router.push('/(app)/character' as never)} style={{ ...btn(c.primarySoft as string) }}>
              <Text style={{ color: c.text, fontWeight: '800' }}>🧑‍🎨  {ct.nav}</Text>
            </Pressable>
            {!isKid ? (
              <Pressable onPress={() => router.push('/(app)/escape' as never)} style={{ ...btn(c.primarySoft as string) }}>
                <Text style={{ color: c.text, fontWeight: '800' }}>🔐  {escapeT(locale).title}</Text>
              </Pressable>
            ) : null}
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

            <View style={{ ...card, padding: spacing.xs }}>
              <RoomView seats={room.seats} capacity={room.room.capacity} you={t.you} />
            </View>
            <View style={{ ...card, gap: spacing.xs }}>
              {room.seats.filter((s) => !s.is_me).map((s) => (
                <View key={s.public_id}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                    <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: s.state === 'focus' ? '#10B981' : '#FBBF24' }} />
                    <Text numberOfLines={1} style={{ color: c.text, fontSize: 13, fontWeight: '700', flex: 1 }}>{s.nickname}</Text>
                    <Text style={{ color: c.textMuted, fontSize: 12 }}>{s.state === 'focus' ? t.focusing : t.onBreak}</Text>
                    <Pressable onPress={() => setMenuFor(menuFor === s.public_id ? null : s.public_id)} hitSlop={10} accessibilityLabel={`${t.report} / ${t.block}`}>
                      <Text style={{ color: c.textMuted, fontSize: 20, paddingHorizontal: 6 }}>⋯</Text>
                    </Pressable>
                  </View>
                  {menuFor === s.public_id && (
                    <View style={{ flexDirection: 'row', gap: 16, marginTop: 4, marginLeft: 16 }}>
                      <Pressable onPress={() => act('report', s)}><Text style={{ color: '#B45309', fontSize: 13, fontWeight: '700' }}>{t.report}</Text></Pressable>
                      <Pressable onPress={() => act('block', s)}><Text style={{ color: '#B91C1C', fontSize: 13, fontWeight: '700' }}>{t.block}</Text></Pressable>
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
            <Pressable onPress={f.reset} style={btn(c.primary)}>
              <Text style={{ color: '#fff', fontWeight: '800' }}>{t.again}</Text>
            </Pressable>
          </View>
        )}
      </ScrollView>
      <BackBar fallback="/(app)/dashboard" />
    </ScreenContainer>
  );
}
