// src/app/(app)/phone.tsx — "Bozuk Telefon" (B4, 26 Aralık 2026): zincirleme çeviri. Web: web/src/app/(app)/phone/page.tsx
import React, { useState } from 'react';
import { Pressable, Share, Text, TextInput, View } from 'react-native';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useLocale } from '@/i18n';
import { phoneError, phoneT } from '@/i18n/phoneStrings';
import { phoneApi, type PhoneLevel, type PhoneRoom } from '@/api/phone';
import { langName } from '@/lib/whichLang';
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

export default function PhoneScreen() {
  const { locale } = useLocale();
  const t = phoneT(locale);
  const c = useThemeColors();
  const qc = useQueryClient();
  const [code, setCode] = useState<string | null>(null);
  const [joinCode, setJoinCode] = useState('');
  const [level, setLevel] = useState<PhoneLevel>('beginner');
  const [bots, setBots] = useState(0);
  // Yazılan metin halkaya bağlıdır; sıra değişince boşalır.
  const [draft, setDraft] = useState({ step: -1, value: '' });
  const [error, setError] = useState<string | null>(null);

  const q = useQuery({ queryKey: ['phone', code], queryFn: () => phoneApi.get(code as string), enabled: !!code, refetchInterval: (x) => (x.state.data?.status === 'done' ? false : 1000), gcTime: 0 });
  const room = code ? q.data : undefined;
  const run = useMutation({
    mutationFn: (fn: () => Promise<PhoneRoom>) => fn(),
    onSuccess: (r) => { setError(null); qc.setQueryData(['phone', r.code], r); setCode(r.code); },
    onError: (e) => setError(phoneError(t, errCode(e))),
  });
  const act = (fn: () => Promise<PhoneRoom>) => { setError(null); run.mutate(fn); };
  const leave = () => {
    if (code) void phoneApi.leave(code).catch(() => {});
    setCode(null); setError(null); setDraft({ step: -1, value: '' });
  };
  const text = room && draft.step === room.step ? draft.value : '';
  const send = () => {
    if (!room || !text.trim() || run.isPending) return;
    const value = text.trim();
    act(() => phoneApi.send(room.code, room.step, value));
  };

  const muted = { color: c.textMuted, fontSize: 13, textAlign: 'center' as const };
  const label = { color: c.textMuted, fontSize: 11, fontWeight: '800' as const };
  const box = { borderWidth: 1, borderColor: c.border, borderRadius: radius.lg, padding: spacing.md, backgroundColor: c.surface };
  const input = { ...box, color: c.text, fontSize: 16 };
  const nameOf = (pid: string | null | undefined) => room?.players.find((p) => p.pid === pid)?.name ?? '';

  return (
    <ScreenContainer>
      <Text accessibilityRole="header" style={{ fontSize: 22, fontWeight: '800', color: c.text }}>📞 {t.title}</Text>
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
                <Btn c={c} label={t.joinBtn} disabled={joinCode.trim().length < 4 || run.isPending} onPress={() => act(() => phoneApi.join(joinCode.trim()))} />
              </View>
            </View>
          </View>
          <View style={[box, { gap: spacing.md }]}>
            <Text style={{ color: c.text, fontWeight: '800' }}>{t.create}</Text>
            <Chips c={c} label={t.level} value={level} onChange={setLevel} options={[['beginner', t.levelA], ['intermediate', t.levelB], ['advanced', t.levelC]]} />
            <Chips c={c} label={`🤖 ${t.bots}`} value={bots} onChange={setBots} options={[[0, '0'], [1, '1'], [2, '2'], [3, '3']]} />
            <Btn c={c} label={t.create} disabled={run.isPending} onPress={() => act(() => phoneApi.create({ level, bots }))} />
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
              {room.me.host ? (
                <>
                  <Btn c={c} label={t.start} disabled={room.players.length < 2 || run.isPending} onPress={() => act(() => phoneApi.start(room.code))} />
                  {room.players.length < 2 ? <Text style={muted}>{t.needPlayers}</Text> : null}
                </>
              ) : <Text style={muted}>{t.waitHost}</Text>}
            </>
          ) : null}

          {room.status === 'turn' ? (
            <>
              <Text style={muted}>{t.step.replace('{n}', String(room.step + 1)).replace('{total}', String(room.total))}{room.seconds_left != null ? ` · ⏱ ${t.secondsLeft.replace('{s}', String(room.seconds_left))}` : ''}</Text>
              {room.turn === room.me.pid && room.read ? (
                <>
                  <View style={[box, { alignItems: 'center', gap: 6 }]}>
                    <Text style={label}>{t.yourTurn} · {t.readThis} ({langName(room.read_lang ?? '', locale)})</Text>
                    <Text style={{ fontSize: 22, fontWeight: '800', color: c.text, textAlign: 'center' }}>{room.read}</Text>
                  </View>
                  <Text style={{ color: c.primary, fontWeight: '800', textAlign: 'center' }}>✍️ {t.writeIn.replace('{lang}', langName(room.write_lang ?? '', locale))}</Text>
                  <TextInput value={text} onChangeText={(value) => setDraft({ step: room.step, value })} placeholder={t.answerPh} placeholderTextColor={c.textMuted} autoCorrect={false} spellCheck={false} multiline maxLength={200} style={[input, { minHeight: 80, textAlignVertical: 'top' }]} />
                  <Btn c={c} label={t.send} disabled={!text.trim() || run.isPending} onPress={send} />
                </>
              ) : (
                <View style={[box, { alignItems: 'center', gap: 4 }]}>
                  <Text style={{ color: c.text, fontWeight: '800', fontSize: 16 }}>{t.waiting.replace('{x}', nameOf(room.turn))}</Text>
                  <Text style={muted}>{t.secret}</Text>
                </View>
              )}
            </>
          ) : null}

          {room.status === 'done' && room.results ? (
            <>
              <Text style={{ color: c.text, fontSize: 18, fontWeight: '800', textAlign: 'center' }}>{t.match.replace('{n}', String(room.results.final))}</Text>
              {room.results.keeper ? <Text style={muted}>🏆 {t.keeper.replace('{x}', nameOf(room.results.keeper))}</Text> : null}
              {room.results.breaker ? <Text style={muted}>🔨 {t.breaker.replace('{x}', nameOf(room.results.breaker))}</Text> : null}
              <View style={box}>
                <Text style={label}>{t.original} ({langName(room.a, locale)})</Text>
                <Text style={{ color: c.text, fontSize: 16 }}>{room.original}</Text>
              </View>
              {room.chain.map((h, i) => (
                <View key={i} style={box}>
                  <Text style={label}>{i + 1}. {nameOf(h.pid)} · {langName(h.lang, locale)} · {h.skipped ? `⏱ ${t.skipped}` : `${h.sim}%`}</Text>
                  <Text style={{ color: h.skipped ? c.textMuted : c.text, fontSize: 16 }}>{h.text}</Text>
                </View>
              ))}
            </>
          ) : null}

          <Text style={label}>{t.players}</Text>
          {room.players.map((p) => (
            <View key={p.pid} style={[box, { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', opacity: p.left ? 0.5 : 1 }]}>
              <Text style={{ color: c.text, fontWeight: '700', flexShrink: 1 }}>{p.bot ? '🤖 ' : '👤 '}{p.name}{p.pid === room.me.pid ? ` (${t.you})` : ''}{room.turn === p.pid ? ' ✍️' : ''}</Text>
              {room.results && room.results.scores[p.pid] != null ? <Text style={{ color: c.primary, fontWeight: '800', fontSize: 18 }}>{room.results.scores[p.pid]}</Text> : null}
            </View>
          ))}

          <Btn c={c} ghost={room.status !== 'done'} label={room.status === 'done' ? t.again : t.leave} onPress={leave} />
        </View>
      )}
    </ScreenContainer>
  );
}
