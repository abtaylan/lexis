// src/app/(app)/arena.tsx — "Kelime Arenası" (B3, 26 Aralık 2026): 3 canlı eleme / ilk 50 puan. Web: web/src/app/(app)/arena/page.tsx
import React, { useState } from 'react';
import { Pressable, Share, Text, TextInput, View } from 'react-native';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useLocale } from '@/i18n';
import { arenaError, arenaT } from '@/i18n/arenaStrings';
import { arenaApi, type ArenaLevel, type ArenaMode, type ArenaRoom } from '@/api/arena';
import { useThemeColors } from '@/hooks/useThemeColors';
import { radius, spacing } from '@/constants/theme';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { SourcePicker } from '@/components/lexo/SourcePicker';
import { gameSourceParam, useGameSource } from '@/store/gameSource';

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

export default function ArenaScreen() {
  const { locale } = useLocale();
  const t = arenaT(locale);
  const c = useThemeColors();
  const qc = useQueryClient();
  const source = useGameSource();
  const [code, setCode] = useState<string | null>(null);
  const [joinCode, setJoinCode] = useState('');
  const [mode, setMode] = useState<ArenaMode>('survival');
  const [level, setLevel] = useState<ArenaLevel>('intermediate');
  const [bots, setBots] = useState(2);
  const [error, setError] = useState<string | null>(null);

  const q = useQuery({ queryKey: ['arena', code], queryFn: () => arenaApi.get(code as string), enabled: !!code, refetchInterval: (x) => (x.state.data?.status === 'done' ? false : 1000), gcTime: 0 });
  const room = code ? q.data : undefined;
  const run = useMutation({
    mutationFn: (fn: () => Promise<ArenaRoom>) => fn(),
    onSuccess: (r) => { setError(null); qc.setQueryData(['arena', r.code], r); setCode(r.code); },
    onError: (e) => setError(arenaError(t, errCode(e))),
  });
  const act = (fn: () => Promise<ArenaRoom>) => { setError(null); run.mutate(fn); };
  const leave = () => {
    if (code) void arenaApi.leave(code).catch(() => {});
    setCode(null); setError(null);
  };

  const muted = { color: c.textMuted, fontSize: 13, textAlign: 'center' as const };
  const box = { borderWidth: 1, borderColor: c.border, borderRadius: radius.lg, padding: spacing.md, backgroundColor: c.surface };
  const input = { ...box, color: c.text, fontSize: 16 };
  const playing = room?.status === 'question' || room?.status === 'reveal';
  const mine = room?.players.find((p) => p.pid === room.me.pid);
  const out = room?.mode === 'survival' && mine?.lives === 0;

  return (
    <ScreenContainer>
      <Text accessibilityRole="header" style={{ fontSize: 22, fontWeight: '800', color: c.text }}>⚔️ {t.title}</Text>
      <Text style={{ color: c.textMuted, fontSize: 13, marginTop: 2, marginBottom: spacing.md }}>{t.subtitle}</Text>
      {error ? <Text style={{ color: c.danger, fontWeight: '700', marginBottom: spacing.sm }}>{error}</Text> : null}

      {!code ? (
        <View style={{ gap: spacing.md }}>
          <Text style={{ color: c.textSecondary, fontSize: 13 }}>{t.how}</Text>
          <View style={box}>
            <Text style={{ color: c.text, fontWeight: '800', marginBottom: spacing.sm }}>{t.join}</Text>
            <View style={{ flexDirection: 'row', gap: spacing.sm }}>
              <TextInput value={joinCode} onChangeText={(v) => setJoinCode(v.toUpperCase())} placeholder={t.codePh} placeholderTextColor={c.textMuted} autoCapitalize="characters" autoCorrect={false} maxLength={8} style={[input, { flex: 1 }]} />
              <View style={{ justifyContent: 'center', minWidth: 90 }}>
                <Btn c={c} label={t.joinBtn} disabled={joinCode.trim().length < 4 || run.isPending} onPress={() => act(() => arenaApi.join(joinCode.trim()))} />
              </View>
            </View>
          </View>
          <View style={[box, { gap: spacing.md }]}>
            <Text style={{ color: c.text, fontWeight: '800' }}>{t.create}</Text>
            <Chips c={c} label={t.mode} value={mode} onChange={setMode} options={[['survival', t.survival], ['race', t.race]]} />
            <Text style={{ color: c.textMuted, fontSize: 12 }}>{mode === 'survival' ? t.survivalDesc : t.raceDesc}</Text>
            <SourcePicker systemHint={t.systemWords} />
            {source.kind === 'system' ? (
              <Chips c={c} label={t.level} value={level} onChange={setLevel} options={[['beginner', t.levelA], ['intermediate', t.levelB], ['advanced', t.levelC]]} />
            ) : null}
            <Chips c={c} label={t.bots} value={bots} onChange={setBots} options={[[0, '0'], [1, '1'], [2, '2'], [3, '3']]} />
            <Btn c={c} label={t.create} disabled={run.isPending} onPress={() => act(() => arenaApi.create({ mode, level, bots, source: gameSourceParam() ?? 'system' }))} />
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
              <Pressable onPress={() => { void Share.share({ message: `${t.title} — ${t.roomCode}: ${room.code}` }); }} style={[box, { alignItems: 'center' }]}>
                <Text style={muted}>{t.roomCode}</Text>
                <Text style={{ fontSize: 34, fontWeight: '800', letterSpacing: 6, color: c.primary }}>{room.code}</Text>
                <Text style={muted}>{t.shareCode} 📤</Text>
              </Pressable>
              <Text style={{ color: c.textMuted, fontSize: 11, fontWeight: '800' }}>{t.players}</Text>
              {room.players.map((p) => (
                <View key={p.pid} style={box}><Text style={{ color: c.text, fontWeight: '700' }}>{p.bot ? '🤖 ' : '👤 '}{p.name}{p.pid === room.me.pid ? ` (${t.you})` : ''}</Text></View>
              ))}
              {room.me.host ? (
                <>
                  <Btn c={c} label={t.start} disabled={room.players.length < 2 || run.isPending} onPress={() => act(() => arenaApi.start(room.code))} />
                  {room.players.length < 2 ? <Text style={muted}>{t.needPlayers}</Text> : null}
                </>
              ) : <Text style={muted}>{t.waitHost}</Text>}
            </>
          ) : null}

          {playing ? (
            <>
              <View style={[box, { alignItems: 'center' }]}>
                <Text style={muted}>{t.question.replace('{n}', String(room.round + 1))}{room.status === 'question' && room.seconds_left != null ? ` · ⏱ ${t.secondsLeft.replace('{s}', String(room.seconds_left))}` : ''}</Text>
                <Text style={{ fontSize: 30, fontWeight: '800', color: c.text, marginTop: 4, textAlign: 'center' }}>{room.word}</Text>
              </View>
              {room.options.map((o, i) => {
                const picked = room.me.pick === i;
                const truth = room.answer === i;
                const color = truth ? '#22C55E' : room.status === 'reveal' && picked ? c.danger : picked ? c.primary : c.border;
                return (
                  <Pressable key={`${room.round}:${i}`} disabled={room.status !== 'question' || room.me.pick != null || out || run.isPending}
                    onPress={() => act(() => arenaApi.answer(room.code, room.round, i))}
                    style={[box, { borderColor: color, borderWidth: picked || truth ? 2 : 1 }]}>
                    <Text style={{ color: c.text, fontSize: 15, fontWeight: '600' }}>{truth ? '✅ ' : ''}{o}</Text>
                  </Pressable>
                );
              })}
              {out ? <Text style={muted}>{t.eliminated}</Text> : room.status === 'question' && room.me.pick != null ? <Text style={muted}>{t.locked}</Text> : null}
            </>
          ) : null}

          {room.status === 'done' && room.players[0] ? (
            <Text style={{ color: c.text, fontSize: 20, fontWeight: '800', textAlign: 'center' }}>🏆 {t.winner.replace('{x}', room.players[0].name)}</Text>
          ) : null}

          {room.status !== 'lobby' ? (
            <View style={{ gap: 6 }}>
              <Text style={{ color: c.textMuted, fontSize: 11, fontWeight: '800' }}>{room.status === 'done' ? t.results : t.players}</Text>
              {room.players.map((p, i) => (
                <View key={p.pid} style={[box, { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', opacity: p.left || (room.mode === 'survival' && p.lives === 0) ? 0.5 : 1 }]}>
                  <View style={{ flexShrink: 1 }}>
                    <Text style={{ color: c.text, fontWeight: '700' }}>{room.status === 'done' ? `${i + 1}. ` : ''}{p.bot ? '🤖 ' : ''}{p.name}{p.pid === room.me.pid ? ` (${t.you})` : ''}{p.last === true ? ' ✅' : p.last === false ? ' ❌' : ''}</Text>
                    {room.mode === 'survival' ? <Text style={{ fontSize: 12 }}>{'❤️'.repeat(p.lives) + '🖤'.repeat(3 - p.lives)}</Text> : null}
                    {room.status === 'done' ? <Text style={{ color: c.textMuted, fontSize: 12 }}>{t.correctN.replace('{n}', String(p.correct))}</Text> : null}
                  </View>
                  <Text style={{ color: c.primary, fontWeight: '800', fontSize: 18 }}>{p.score}</Text>
                </View>
              ))}
            </View>
          ) : null}

          <Btn c={c} ghost={room.status !== 'done'} label={room.status === 'done' ? t.again : t.leave} onPress={leave} />
        </View>
      )}
    </ScreenContainer>
  );
}
