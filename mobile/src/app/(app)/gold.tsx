// src/app/(app)/gold.tsx — "Altın Avı" (C4, 26 Aralık 2026): bil, sandık aç, altın çal. Web: web/src/app/(app)/gold/page.tsx
import React, { useState } from 'react';
import { Pressable, Share, Text, TextInput, View } from 'react-native';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useLocale } from '@/i18n';
import { phoneError, phoneT } from '@/i18n/phoneStrings';
import { goldFill, goldT } from '@/i18n/goldStrings';
import { goldApi, type GoldEvent, type GoldLevel, type GoldRoom } from '@/api/gold';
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

export default function GoldScreen() {
  const { locale } = useLocale();
  const t = phoneT(locale);
  const gt = goldT(locale);
  const c = useThemeColors();
  const qc = useQueryClient();
  const [code, setCode] = useState<string | null>(null);
  const [joinCode, setJoinCode] = useState('');
  const [level, setLevel] = useState<GoldLevel>('beginner');
  const [bots, setBots] = useState(1);
  const [error, setError] = useState<string | null>(null);

  const q = useQuery({ queryKey: ['gold', code], queryFn: () => goldApi.get(code as string), enabled: !!code, refetchInterval: (x) => (x.state.data?.status === 'done' ? false : 1000), gcTime: 0 });
  const room = code ? q.data : undefined;
  const run = useMutation({
    mutationFn: (fn: () => Promise<GoldRoom>) => fn(),
    onSuccess: (r) => { setError(null); qc.setQueryData(['gold', r.code], r); setCode(r.code); },
    onError: (e) => setError(phoneError(t, errCode(e))),
  });
  const act = (fn: () => Promise<GoldRoom>) => { setError(null); run.mutate(fn); };
  const leave = () => {
    if (code) void goldApi.leave(code).catch(() => {});
    setCode(null); setError(null);
  };
  const muted = { color: c.textMuted, fontSize: 13, textAlign: 'center' as const };
  const label = { color: c.textMuted, fontSize: 11, fontWeight: '800' as const };
  const box = { borderWidth: 1, borderColor: c.border, borderRadius: radius.lg, padding: spacing.md, backgroundColor: c.surface };
  const input = { ...box, color: c.text, fontSize: 16 };
  const nameOf = (pid: string | null | undefined) => room?.players.find((p) => p.pid === pid)?.name ?? '';
  const feedback = () => {
    const last = room?.me.last;
    if (!room || !last) return '';
    if (last.type === 'wrong') return goldFill(gt.wrong, { word: last.prompt ?? '', answer: last.answer ?? '' });
    const v = { n: last.amount, x: nameOf(last.target) };
    const text: Record<string, string> = { gold: gt.gotGold, big: gt.gotGold, double: gt.gotDouble, shield: gt.gotShield, lose: gt.gotLose, stole: gt.stole, blocked: gt.blocked };
    return goldFill(text[last.type] ?? '', v);
  };
  const eventText = (e: GoldEvent) => {
    const text: Record<string, string> = { big: gt.log_big, double: gt.log_double, shield: gt.log_shield, lose: gt.log_lose, stole: e.target === room?.me.pid ? gt.robbed : gt.log_stole, blocked: gt.log_blocked };
    return goldFill(text[e.type] ?? '', { x: nameOf(e.by), y: nameOf(e.target), n: e.amount });
  };
  return (
    <ScreenContainer>
      <Text accessibilityRole="header" style={{ fontSize: 22, fontWeight: '800', color: c.text }}>🪙 {gt.title}</Text>
      <Text style={{ color: c.textMuted, fontSize: 13, marginTop: 2, marginBottom: spacing.md }}>{gt.subtitle}</Text>
      {error ? <Text style={{ color: c.danger, fontWeight: '700', marginBottom: spacing.sm }}>{error}</Text> : null}

      {!code ? (
        <View style={{ gap: spacing.md }}>
          <Text style={{ color: c.textSecondary, fontSize: 13 }}>{gt.how}</Text>
          <View style={box}>
            <Text style={{ color: c.text, fontWeight: '800', marginBottom: spacing.sm }}>{t.join}</Text>
            <View style={{ flexDirection: 'row', gap: spacing.sm }}>
              <TextInput value={joinCode} onChangeText={(v) => setJoinCode(v.toUpperCase())} placeholder={t.codePh} placeholderTextColor={c.textMuted} autoCapitalize="characters" autoCorrect={false} maxLength={8} style={[input, { flex: 1 }]} />
              <View style={{ justifyContent: 'center', minWidth: 90 }}>
                <Btn c={c} label={t.joinBtn} disabled={joinCode.trim().length < 4 || run.isPending} onPress={() => act(() => goldApi.join(joinCode.trim()))} />
              </View>
            </View>
          </View>
          <View style={[box, { gap: spacing.md }]}>
            <Text style={{ color: c.text, fontWeight: '800' }}>{t.create}</Text>
            <Chips c={c} label={t.level} value={level} onChange={setLevel} options={[['beginner', t.levelA], ['intermediate', t.levelB], ['advanced', t.levelC]]} />
            <Chips c={c} label={`🤖 ${t.bots}`} value={bots} onChange={setBots} options={[[0, '0'], [1, '1'], [2, '2'], [3, '3']]} />
            <Btn c={c} label={t.create} disabled={run.isPending} onPress={() => act(() => goldApi.create({ level, bots }))} />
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
              <Pressable onPress={() => { void Share.share({ message: `${gt.title} — ${t.roomCode}: ${room.code}` }); }} style={[box, { alignItems: 'center' }]}>
                <Text style={muted}>{t.roomCode}</Text>
                <Text style={{ fontSize: 34, fontWeight: '800', letterSpacing: 6, color: c.primary }}>{room.code}</Text>
                <Text style={muted}>{t.shareCode} 📤</Text>
              </Pressable>
              {room.me.host ? (
                <>
                  <Btn c={c} label={t.start} disabled={room.players.length < 2 || run.isPending} onPress={() => act(() => goldApi.start(room.code))} />
                  {room.players.length < 2 ? <Text style={muted}>{t.needPlayers}</Text> : null}
                </>
              ) : <Text style={muted}>{t.waitHost}</Text>}
            </>
          ) : null}

          {room.status === 'play' ? (
            <>
              <Text style={{ color: c.text, fontWeight: '800', textAlign: 'center' }}>⏱ {goldFill(gt.timeLeft, { s: room.seconds_left ?? 0 })} · 🪙 {room.players.find((p) => p.pid === room.me.pid)?.gold ?? 0}</Text>
              {room.me.last ? <Text accessibilityLiveRegion="polite" style={{ color: room.me.last.type === 'wrong' ? c.danger : c.primary, fontWeight: '800', textAlign: 'center' }}>{feedback()}</Text> : null}
              {room.me.phase === 'question' && room.me.question ? (
                <>
                  <View style={[box, { alignItems: 'center', gap: 6 }]}>
                    <Text style={label}>{gt.question}</Text>
                    <Text style={{ fontSize: 24, fontWeight: '800', color: c.text, textAlign: 'center' }}>{room.me.question.prompt}</Text>
                  </View>
                  {room.me.question.options.map((option, i) => (
                    <Btn key={option} c={c} ghost label={option} disabled={run.isPending} onPress={() => { const q2 = room.me.question; if (q2) act(() => goldApi.answer(room.code, q2.id, i)); }} />
                  ))}
                </>
              ) : null}
              {room.me.phase === 'chest' ? (
                <>
                  <Text style={{ color: c.text, fontWeight: '800', textAlign: 'center' }}>{gt.pickChest}</Text>
                  <View style={{ flexDirection: 'row', gap: spacing.sm }}>
                    {[0, 1, 2].map((i) => (
                      <Pressable key={i} accessibilityRole="button" accessibilityLabel={`${gt.pickChest} ${i + 1}`} disabled={run.isPending} onPress={() => act(() => goldApi.open(room.code))} style={[box, { flex: 1, alignItems: 'center', paddingVertical: 28 }]}>
                        <Text style={{ fontSize: 44 }}>🎁</Text>
                      </Pressable>
                    ))}
                  </View>
                </>
              ) : null}
              {room.me.phase === 'steal' ? (
                <>
                  <Text style={{ color: c.text, fontWeight: '800', textAlign: 'center' }}>{gt.pickTarget}</Text>
                  {room.players.filter((p) => p.pid !== room.me.pid && !p.left && p.gold > 0).map((p) => (
                    <Btn key={p.pid} c={c} label={`${p.name} · 🪙 ${p.gold}`} disabled={run.isPending} onPress={() => act(() => goldApi.steal(room.code, p.pid))} />
                  ))}
                </>
              ) : null}
              {[...room.log].reverse().slice(0, 3).map((e, i) => <Text key={i} style={muted}>{eventText(e)}</Text>)}
            </>
          ) : null}

          {room.status === 'done' ? (
            <Text style={{ color: c.text, fontSize: 20, fontWeight: '800', textAlign: 'center' }}>{room.winner ? `🏆 ${goldFill(gt.winner, { x: nameOf(room.winner) })}` : gt.noWinner}</Text>
          ) : null}

          <Text style={label}>{t.players}</Text>
          {[...room.players].sort((x, y) => y.gold - x.gold).map((p) => (
            <View key={p.pid} style={[box, { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', opacity: p.left ? 0.5 : 1 }]}>
              <Text style={{ color: c.text, fontWeight: '700', flexShrink: 1 }}>{p.bot ? '🤖 ' : '👤 '}{p.name}{p.pid === room.me.pid ? ` (${t.you})` : ''}{p.shield ? ' 🛡️' : ''}</Text>
              {room.status !== 'lobby' ? <Text style={{ color: c.primary, fontWeight: '800', fontSize: 18 }}>🪙 {p.gold}</Text> : null}
            </View>
          ))}

          <Btn c={c} ghost={room.status !== 'done'} label={room.status === 'done' ? t.again : t.leave} onPress={leave} />
        </View>
      )}
    </ScreenContainer>
  );
}
