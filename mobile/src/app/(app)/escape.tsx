// src/app/(app)/escape.tsx — "Ortak Kaçış Odası" (B7, 26 Aralık 2026): 4 ortak kilit. Web: web/src/app/(app)/escape/page.tsx
import React, { useState } from 'react';
import { I18nManager, Pressable, Share, Text, TextInput, View } from 'react-native';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useLocale } from '@/i18n';
import { phoneError, phoneT } from '@/i18n/phoneStrings';
import { escapeFill, escapeT } from '@/i18n/escapeStrings';
import { escapeApi, type EscapeLevel, type EscapeRoom } from '@/api/escape';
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

export default function EscapeScreen() {
  const { locale } = useLocale();
  const t = phoneT(locale);
  const tt = escapeT(locale);
  const c = useThemeColors();
  const qc = useQueryClient();
  const [code, setCode] = useState<string | null>(null);
  const [joinCode, setJoinCode] = useState('');
  const [level, setLevel] = useState<EscapeLevel>('beginner');
  const [error, setError] = useState<string | null>(null);

  const q = useQuery({ queryKey: ['escape', code], queryFn: () => escapeApi.get(code as string), enabled: !!code, refetchInterval: (x) => (x.state.data?.status === 'done' ? false : 1000), gcTime: 0 });
  const room = code ? q.data : undefined;
  const run = useMutation({
    mutationFn: (fn: () => Promise<EscapeRoom>) => fn(),
    onSuccess: (r) => { setError(null); qc.setQueryData(['escape', r.code], r); setCode(r.code); },
    onError: (e) => setError(phoneError(t, errCode(e))),
  });
  const act = (fn: () => Promise<EscapeRoom>) => { setError(null); run.mutate(fn); };
  const leave = () => {
    if (code) void escapeApi.leave(code).catch(() => {});
    setCode(null); setError(null);
  };
  const muted = { color: c.textMuted, fontSize: 13, textAlign: 'center' as const };
  const label = { color: c.textMuted, fontSize: 11, fontWeight: '800' as const };
  const box = { borderWidth: 1, borderColor: c.border, borderRadius: radius.lg, padding: spacing.md, backgroundColor: c.surface };
  const input = { ...box, color: c.text, fontSize: 16 };
  const lock = room?.status === 'play' ? room.lock : null;
  const nameOf = (pid: string) => room?.players.find((p) => p.pid === pid)?.name ?? '';
  const stories = [tt.s1, tt.s2, tt.s3, tt.s4];
  const send = (b: { action: 'pick' | 'place' | 'undo' | 'hint'; item?: number; meaning?: string }) => {
    if (room) act(() => escapeApi.act(room.code, { lock: room.lock_no, ...b }));
  };

  return (
    <ScreenContainer>
      <Text accessibilityRole="header" style={{ fontSize: 22, fontWeight: '800', color: c.text }}>🔐 {tt.title}</Text>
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
                <Btn c={c} label={t.joinBtn} disabled={joinCode.trim().length < 4 || run.isPending} onPress={() => act(() => escapeApi.join(joinCode.trim()))} />
              </View>
            </View>
          </View>
          <View style={[box, { gap: spacing.md }]}>
            <Text style={{ color: c.text, fontWeight: '800' }}>{t.create}</Text>
            <Chips c={c} label={t.level} value={level} onChange={setLevel} options={[['beginner', t.levelA], ['intermediate', t.levelB], ['advanced', t.levelC]]} />
            <Btn c={c} label={t.create} disabled={run.isPending} onPress={() => act(() => escapeApi.create({ level }))} />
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
                  <Btn c={c} label={t.start} disabled={run.isPending} onPress={() => act(() => escapeApi.start(room.code))} />
                </>
              ) : <Text style={muted}>{t.waitHost}</Text>}
            </>
          ) : null}

          {room.status === 'done' ? <Text style={{ color: c.text, fontSize: 20, fontWeight: '800', textAlign: 'center' }}>{room.won ? tt.won : tt.lost}</Text> : null}
          {lock ? (
            <>
              <Text style={{ color: c.text, fontWeight: '800', textAlign: 'center' }}>⏱ {room.seconds_left ?? 0} · {escapeFill(tt.lockNo, { n: room.lock_no + 1, total: room.lock_count })}</Text>
              <View style={box}><Text style={{ color: c.textSecondary, fontSize: 14 }}>{stories[room.lock_no]}</Text></View>
              {room.event ? <Text style={{ color: room.event.kind === 'opened' ? c.primary : c.danger, fontWeight: '800', textAlign: 'center' }}>{room.event.kind === 'opened' ? tt.opened : tt.wrong}</Text> : null}
              {lock.type === 'match' ? (
                <>
                  <Text style={muted}>{tt.matchHint}</Text>
                  {lock.words.map((w, i) => {
                    const mine = w.owner === room.me.pid && !w.fixed;
                    return (
                      <View key={w.w} style={[box, { gap: spacing.sm, borderColor: mine ? c.primary : c.border }]}>
                        <Text style={{ color: c.text, fontSize: 18, fontWeight: '800' }}>{w.w}{w.fixed ? ' 🔒' : ''}</Text>
                        {mine ? (
                          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
                            {lock.pool.map((meaning) => (
                              <Pressable key={meaning} accessibilityRole="button" accessibilityState={{ selected: w.pick === meaning }} disabled={run.isPending} onPress={() => send({ action: 'pick', item: i, meaning })}
                                style={{ paddingVertical: 8, paddingHorizontal: 12, borderRadius: radius.full, borderWidth: 1.5, borderColor: w.pick === meaning ? c.primary : c.border, backgroundColor: w.pick === meaning ? c.primary : c.surface }}>
                                <Text style={{ color: w.pick === meaning ? '#FFFFFF' : c.text, fontSize: 13, fontWeight: '700' }}>{meaning}</Text>
                              </Pressable>
                            ))}
                          </View>
                        ) : <Text style={{ color: c.textMuted, fontSize: 13 }}>{nameOf(w.owner)}: {w.pick ?? '…'}</Text>}
                      </View>
                    );
                  })}
                </>
              ) : (
                <>
                  <Text style={muted}>{tt.lettersHint}</Text>
                  <View style={[box, { alignItems: 'center' }]}><Text style={{ color: c.text, fontSize: 20, fontWeight: '800', textAlign: 'center' }}>💡 {lock.clue}</Text></View>
                  <View style={{ flexDirection: (room.learn === 'ar') !== I18nManager.isRTL ? 'row-reverse' : 'row', justifyContent: 'center', gap: 4 }}>
                    {Array.from({ length: lock.length }, (_, i) => (
                      <View key={i} style={{ flex: 1, maxWidth: 40, height: 46, borderRadius: radius.md, borderWidth: 1.5, borderColor: c.border, alignItems: 'center', justifyContent: 'center', backgroundColor: c.surface }}>
                        <Text style={{ color: c.text, fontSize: 20, fontWeight: '800' }}>{lock.slots[i] ?? ''}</Text>
                      </View>
                    ))}
                  </View>
                  <Text style={label}>{tt.fill}</Text>
                  {lock.tiles.length === 0 ? <Text style={muted}>{tt.noTiles}</Text> : null}
                  <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: spacing.sm }}>
                    {lock.tiles.map((tile) => (
                      <Pressable key={tile.id} accessibilityRole="button" disabled={run.isPending} onPress={() => send({ action: 'place', item: tile.id })}
                        style={{ width: 52, height: 56, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center', backgroundColor: c.primary }}>
                        <Text style={{ color: '#FFFFFF', fontSize: 24, fontWeight: '800' }}>{tile.ch}</Text>
                      </Pressable>
                    ))}
                  </View>
                  <Btn c={c} ghost label={tt.undo} disabled={run.isPending || lock.slots.length === 0} onPress={() => send({ action: 'undo' })} />
                </>
              )}
              <Btn c={c} ghost label={tt.hint} disabled={run.isPending} onPress={() => send({ action: 'hint' })} />
              <Text style={muted}>{room.players.filter((p) => !p.left).map((p) => p.name).join(', ')}</Text>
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
            </>
          ) : null}

          <Btn c={c} ghost={room.status !== 'done'} label={room.status === 'done' ? t.again : t.leave} onPress={leave} />
        </View>
      )}
    </ScreenContainer>
  );
}
