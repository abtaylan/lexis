// src/app/(app)/lava.tsx — "Lav Kaçışı" (B8, 26 Aralık 2026): ortak kule, yükselen lav. Web: web/src/app/(app)/lava/page.tsx
import React, { useState } from 'react';
import { Pressable, Share, Text, TextInput, View } from 'react-native';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useLocale } from '@/i18n';
import { phoneError, phoneT } from '@/i18n/phoneStrings';
import { lavaFill, lavaT } from '@/i18n/lavaStrings';
import { lavaApi, type LavaLevel, type LavaRoom } from '@/api/lava';
import { useThemeColors } from '@/hooks/useThemeColors';
import { radius, spacing } from '@/constants/theme';
import { ScreenContainer } from '@/components/ui/ScreenContainer';

type Colors = ReturnType<typeof useThemeColors>;
const errCode = (e: unknown) => (e as { response?: { data?: { detail?: unknown } } })?.response?.data?.detail;

function Btn({ c, label, onPress, disabled, ghost }: { c: Colors; label: string; onPress: () => void; disabled?: boolean; ghost?: boolean }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} disabled={disabled}
      style={{ paddingVertical: 13, borderRadius: radius.lg, alignItems: 'center', backgroundColor: ghost ? 'transparent' : c.primary, borderWidth: ghost ? 1.5 : 0, borderColor: c.border, opacity: disabled ? 0.5 : 1 }}>
      <Text style={{ color: ghost ? c.text : '#FFFFFF', fontWeight: '800', fontSize: 15 }}>{label}</Text>
    </Pressable>
  );
}

function Chips<T extends string | number>({ c, label, value, options, onChange }: { c: Colors; label: string; value: T; options: [T, string][]; onChange: (v: T) => void }) {
  return (
    <View style={{ gap: 6 }}>
      <Text style={{ color: c.textMuted, fontSize: 11, fontWeight: '800' }}>{label}</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
        {options.map(([v, text]) => (
          <Pressable key={String(v)} accessibilityRole="button" accessibilityState={{ selected: v === value }} onPress={() => onChange(v)}
            style={{ paddingVertical: 8, paddingHorizontal: 14, borderRadius: radius.full, borderWidth: 1.5, borderColor: v === value ? c.primary : c.border, backgroundColor: v === value ? c.primary : c.surface }}>
            <Text style={{ color: v === value ? '#FFFFFF' : c.text, fontWeight: '700', fontSize: 13 }}>{text}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

export default function LavaScreen() {
  const { locale } = useLocale();
  const t = phoneT(locale);
  const tt = lavaT(locale);
  const c = useThemeColors();
  const qc = useQueryClient();
  const [code, setCode] = useState<string | null>(null);
  const [joinCode, setJoinCode] = useState('');
  const [level, setLevel] = useState<LavaLevel>('beginner');
  const [bots, setBots] = useState(1);
  const [error, setError] = useState<string | null>(null);

  const q = useQuery({ queryKey: ['lava', code], queryFn: () => lavaApi.get(code as string), enabled: !!code, refetchInterval: (x) => (x.state.data?.status === 'done' ? false : 1000), gcTime: 0 });
  const room = code ? q.data : undefined;
  const run = useMutation({
    mutationFn: (fn: () => Promise<LavaRoom>) => fn(),
    onSuccess: (r) => { setError(null); qc.setQueryData(['lava', r.code], r); setCode(r.code); },
    onError: (e) => setError(phoneError(t, errCode(e))),
  });
  const act = (fn: () => Promise<LavaRoom>) => { setError(null); run.mutate(fn); };
  const leave = () => {
    if (code) void lavaApi.leave(code).catch(() => {});
    setCode(null); setError(null);
  };
  const muted = { color: c.textMuted, fontSize: 13, textAlign: 'center' as const };
  const label = { color: c.textMuted, fontSize: 11, fontWeight: '800' as const };
  const box = { borderWidth: 1, borderColor: c.border, borderRadius: radius.lg, padding: spacing.md, backgroundColor: c.surface };
  const input = { ...box, color: c.text, fontSize: 16 };
  const gap = room ? Math.max(0, room.height - room.lava) : 0;
  const pct = (n: number) => (room && room.goal ? Math.min(100, Math.round((n / room.goal) * 100)) : 0);
  const last = room?.me.last;

  return (
    <ScreenContainer>
      <Text accessibilityRole="header" style={{ fontSize: 22, fontWeight: '800', color: c.text }}>🌋 {tt.title}</Text>
      <Text style={{ color: c.textMuted, fontSize: 13, marginTop: 2, marginBottom: spacing.md }}>{tt.subtitle}</Text>
      {error ? <Text style={{ color: c.danger, fontWeight: '700', marginBottom: spacing.sm }}>{error}</Text> : null}

      {!code ? (
        <View style={{ gap: spacing.md }}>
          <Text style={{ color: c.textSecondary, fontSize: 13 }}>{tt.how}</Text>
          <View style={box}>
            <Text style={{ color: c.text, fontWeight: '800', marginBottom: spacing.sm }}>{t.join}</Text>
            <View style={{ flexDirection: 'row', gap: spacing.sm }}>
              <TextInput value={joinCode} onChangeText={(v) => setJoinCode(v.toUpperCase())} placeholder={t.codePh} placeholderTextColor={c.textMuted} autoCapitalize="characters" autoCorrect={false} maxLength={8} style={[input, { flex: 1 }]} />
              <View style={{ justifyContent: 'center', minWidth: 90 }}>
                <Btn c={c} label={t.joinBtn} disabled={joinCode.trim().length < 4 || run.isPending} onPress={() => act(() => lavaApi.join(joinCode.trim()))} />
              </View>
            </View>
          </View>
          <View style={[box, { gap: spacing.md }]}>
            <Text style={{ color: c.text, fontWeight: '800' }}>{t.create}</Text>
            <Chips c={c} label={t.level} value={level} onChange={setLevel} options={[['beginner', t.levelA], ['intermediate', t.levelB], ['advanced', t.levelC]]} />
            <Chips c={c} label={`🤖 ${t.bots}`} value={bots} onChange={setBots} options={[[0, '0'], [1, '1'], [2, '2'], [4, '4'], [6, '6']]} />
            <Btn c={c} label={t.create} disabled={run.isPending} onPress={() => act(() => lavaApi.create({ level, bots }))} />
          </View>
        </View>
      ) : !room ? (
        <View style={{ gap: spacing.md }}>
          <Text style={muted}>{q.isError ? t.errGeneric : '…'}</Text>
          <Btn c={c} ghost label={t.leave} onPress={leave} />
        </View>
      ) : (
        <View style={{ gap: spacing.md }}>
          {room.status === 'lobby' ? (
            <>
              <Pressable onPress={() => { void Share.share({ message: `${tt.title} — ${t.roomCode}: ${room.code}` }); }} style={[box, { alignItems: 'center' }]}>
                <Text style={muted}>{t.roomCode}</Text>
                <Text style={{ fontSize: 34, fontWeight: '800', letterSpacing: 6, color: c.primary }}>{room.code}</Text>
                <Text style={muted}>{t.shareCode} 📤</Text>
              </Pressable>
              {room.me.host ? (
                <>
                  <Btn c={c} label={t.start} disabled={run.isPending} onPress={() => act(() => lavaApi.start(room.code))} />
                </>
              ) : <Text style={muted}>{t.waitHost}</Text>}
            </>
          ) : null}

          {room.status !== 'lobby' ? (
            <>
              {room.status === 'play' ? <Text style={{ color: c.text, fontWeight: '800', textAlign: 'center' }}>⏱ {room.seconds_left ?? 0} · {lavaFill(tt.gap, { n: gap })}</Text> : null}
              {room.status === 'done' ? <Text style={{ color: c.text, fontSize: 20, fontWeight: '800', textAlign: 'center' }}>{room.won ? tt.won : tt.lost}</Text> : null}
              <View style={[box, { gap: spacing.sm }]}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                  <Text style={{ color: c.text, fontWeight: '800' }}>🏗️ {lavaFill(tt.tower, { n: room.height, total: room.goal })}</Text>
                  <Text style={{ color: c.danger, fontWeight: '800' }}>🌋 {lavaFill(tt.lava, { n: room.lava })}</Text>
                </View>
                <View style={{ height: 180, borderRadius: radius.lg, overflow: 'hidden', borderWidth: 1, borderColor: c.border }}>
                  <Text style={{ position: 'absolute', top: 4, alignSelf: 'center', fontSize: 18 }}>🏁</Text>
                  <View style={{ position: 'absolute', bottom: 0, alignSelf: 'center', width: 56, height: `${pct(room.height)}%`, backgroundColor: c.primary, borderTopLeftRadius: 8, borderTopRightRadius: 8 }} />
                  <View style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: `${pct(room.lava)}%`, backgroundColor: '#F97316', opacity: 0.85 }} />
                </View>
                <Text style={{ color: c.textMuted, fontSize: 12 }}>{room.players.filter((p) => !p.left).map((p) => `${p.name} (${lavaFill(tt.right, { n: p.right })})`).join(', ')}</Text>
              </View>
              {last && room.status === 'play' ? <Text style={{ color: last.ok ? c.primary : c.danger, fontWeight: '700', textAlign: 'center' }}>{last.ok ? tt.correct : lavaFill(tt.wrong, { word: last.prompt, answer: last.answer })}</Text> : null}
              {room.status === 'play' && room.me.question ? (
                <>
                  <View style={[box, { alignItems: 'center' }]}>
                    <Text style={{ fontSize: 26, fontWeight: '800', color: c.text, textAlign: 'center' }}>{room.me.question.prompt}</Text>
                  </View>
                  {room.me.question.options.map((option, i) => (
                    <Btn key={option} c={c} ghost label={option} disabled={run.isPending} onPress={() => { const q2 = room.me.question; if (q2) act(() => lavaApi.answer(room.code, q2.qn, i)); }} />
                  ))}
                </>
              ) : null}
            </>
          ) : null}

          {room.status === 'lobby' ? (
            <>
              <Text style={label}>{t.players}</Text>
              {room.players.map((p) => (
                <View key={p.pid} style={box}>
                  <Text style={{ color: c.text, fontWeight: '700' }}>👤 {p.name}{p.pid === room.me.pid ? ` (${t.you})` : ''}</Text>
                </View>
              ))}
              {room.bots > 0 ? <Text style={muted}>🤖 × {room.bots}</Text> : null}
            </>
          ) : null}

          <Btn c={c} ghost={room.status !== 'done'} label={room.status === 'done' ? t.again : t.leave} onPress={leave} />
        </View>
      )}
    </ScreenContainer>
  );
}
