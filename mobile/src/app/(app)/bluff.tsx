// src/app/(app)/bluff.tsx — "Kandır Beni" (B1, 26 Aralık 2026): sahte anlam yaz, gerçeğini bul. Web: web/src/app/(app)/bluff/page.tsx
import React, { useState } from 'react';
import { Pressable, Share, Text, TextInput, View } from 'react-native';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useLocale } from '@/i18n';
import { bluffError, bluffT } from '@/i18n/bluffStrings';
import { bluffApi, type BluffCreate, type BluffRoom } from '@/api/bluff';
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

export default function BluffScreen() {
  const { locale } = useLocale();
  const t = bluffT(locale);
  const c = useThemeColors();
  const qc = useQueryClient();
  const source = useGameSource();
  const [code, setCode] = useState<string | null>(null);
  const [joinCode, setJoinCode] = useState('');
  const [text, setText] = useState('');
  const [rounds, setRounds] = useState(5);
  const [level, setLevel] = useState<BluffCreate['level']>('intermediate');
  const [style, setStyle] = useState<BluffCreate['style']>('meaning');
  const [bots, setBots] = useState(1);
  const [reported, setReported] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);

  const q = useQuery({ queryKey: ['bluff', code], queryFn: () => bluffApi.get(code as string), enabled: !!code, refetchInterval: (x) => (x.state.data?.status === 'done' ? false : 1500), gcTime: 0 });
  const room = code ? q.data : undefined;
  const run = useMutation({
    mutationFn: (fn: () => Promise<BluffRoom>) => fn(),
    onSuccess: (r) => { setError(null); qc.setQueryData(['bluff', r.code], r); setCode(r.code); },
    onError: (e) => setError(bluffError(t, errCode(e))),
  });
  const act = (fn: () => Promise<BluffRoom>) => { setError(null); run.mutate(fn); };
  const leave = () => {
    if (code) void bluffApi.leave(code).catch(() => {});
    setCode(null); setText(''); setError(null); setReported([]);
  };

  const muted = { color: c.textMuted, fontSize: 13, textAlign: 'center' as const };
  const box = { borderWidth: 1, borderColor: c.border, borderRadius: radius.lg, padding: spacing.md, backgroundColor: c.surface };
  const input = { ...box, color: c.text, fontSize: 16 };

  return (
    <ScreenContainer>
      <Text accessibilityRole="header" style={{ fontSize: 22, fontWeight: '800', color: c.text }}>🎭 {t.title}</Text>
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
                <Btn c={c} label={t.joinBtn} disabled={joinCode.trim().length < 4 || run.isPending} onPress={() => act(() => bluffApi.join(joinCode.trim()))} />
              </View>
            </View>
          </View>
          <View style={[box, { gap: spacing.md }]}>
            <Text style={{ color: c.text, fontWeight: '800' }}>{t.create}</Text>
            <SourcePicker systemHint={t.systemWords} />
            {source.kind === 'system' ? (
              <>
                <Chips c={c} label={t.level} value={level} onChange={setLevel} options={[['beginner', t.levelA], ['intermediate', t.levelB], ['advanced', t.levelC]]} />
                <Chips c={c} label={t.style} value={style} onChange={setStyle} options={[['meaning', t.styleMeaning], ['definition', t.styleDef]]} />
              </>
            ) : null}
            <Chips c={c} label={t.rounds} value={rounds} onChange={setRounds} options={[[3, '3'], [5, '5'], [8, '8']]} />
            <Chips c={c} label={t.bots} value={bots} onChange={setBots} options={[[0, '0'], [1, '1'], [2, '2'], [3, '3']]} />
            <Btn c={c} label={t.create} disabled={run.isPending} onPress={() => act(() => bluffApi.create({ rounds, level, style, bots, source: gameSourceParam() ?? 'system' }))} />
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
                  <Btn c={c} label={t.start} disabled={room.players.length < 2 || run.isPending} onPress={() => act(() => bluffApi.start(room.code))} />
                  {room.players.length < 2 ? <Text style={muted}>{t.needPlayers}</Text> : null}
                </>
              ) : <Text style={muted}>{t.waitHost}</Text>}
            </>
          ) : null}

          {room.status === 'write' || room.status === 'vote' || room.status === 'reveal' ? (
            <View style={[box, { alignItems: 'center' }]}>
              <Text style={muted}>{t.roundOf.replace('{n}', String(room.round + 1)).replace('{t}', String(room.total))}{room.status !== 'reveal' && room.seconds_left != null ? ` · ⏱ ${t.secondsLeft.replace('{s}', String(room.seconds_left))}` : ''}</Text>
              <Text style={{ fontSize: 30, fontWeight: '800', color: c.text, marginTop: 4, textAlign: 'center' }}>{room.word}</Text>
            </View>
          ) : null}

          {room.status === 'write' ? (
            room.me.fake ? (
              <>
                <Text style={muted}>{t.sent.replace('{x}', room.me.fake)}</Text>
                <Text style={muted}>{t.waitOthers}</Text>
              </>
            ) : (
              <>
                <Text style={{ color: c.text, fontWeight: '700' }}>{t.writeTitle}</Text>
                <TextInput value={text} onChangeText={setText} placeholder={t.writePh} placeholderTextColor={c.textMuted} maxLength={160} multiline style={[input, { minHeight: 70 }]} />
                <Btn c={c} label={t.send} disabled={!text.trim() || run.isPending} onPress={() => act(async () => { const r = await bluffApi.fake(room.code, text.trim()); setText(''); return r; })} />
              </>
            )
          ) : null}

          {room.status === 'vote' ? (
            <>
              <Text style={{ color: c.text, fontWeight: '700' }}>{t.voteTitle}</Text>
              {room.options.map((o) => {
                const picked = room.me.vote === o.id;
                return (
                  <Pressable key={o.id} disabled={o.mine || !!room.me.vote || run.isPending} onPress={() => act(() => bluffApi.vote(room.code, o.id))}
                    style={[box, { borderColor: picked ? c.primary : c.border, borderWidth: picked ? 2 : 1, opacity: o.mine ? 0.5 : 1 }]}>
                    <Text style={{ color: c.text, fontSize: 15, fontWeight: '600' }}>{o.text}</Text>
                    {o.mine ? <Text style={{ color: c.textMuted, fontSize: 11 }}>{t.yours}</Text> : null}
                  </Pressable>
                );
              })}
              {room.me.vote ? <Text style={muted}>{t.waitOthers}</Text> : null}
            </>
          ) : null}

          {room.status === 'reveal' ? (
            <>
              <Text style={{ color: c.text, fontWeight: '700' }}>{t.reveal}</Text>
              {room.options.map((o) => (
                <View key={o.id} style={[box, o.truth ? { borderColor: '#22C55E', borderWidth: 2 } : null]}>
                  <Text style={{ color: c.text, fontSize: 15, fontWeight: '700' }}>{o.truth ? '✅ ' : ''}{o.text}</Text>
                  <Text style={{ color: c.textMuted, fontSize: 12, marginTop: 4 }}>{o.truth ? t.truth : o.authors?.length ? t.fooledBy.replace('{x}', o.authors.join(', ')) : t.house}</Text>
                  {o.voters?.length ? <Text style={{ color: c.textMuted, fontSize: 12 }}>{t.chose.replace('{x}', o.voters.join(', '))}</Text> : null}
                  {!o.truth && !o.mine && o.authors?.length ? (
                    <Pressable disabled={reported.includes(`${room.round}:${o.id}`)} onPress={() => { setReported((r) => [...r, `${room.round}:${o.id}`]); void bluffApi.report(room.code, o.id).catch(() => {}); }}>
                      <Text style={{ color: c.textMuted, fontSize: 11, marginTop: 6, textDecorationLine: 'underline' }}>{reported.includes(`${room.round}:${o.id}`) ? t.reported : t.report}</Text>
                    </Pressable>
                  ) : null}
                </View>
              ))}
              {room.me.host ? <Btn c={c} label={room.round + 1 >= room.total ? t.results : t.next} disabled={run.isPending} onPress={() => act(() => bluffApi.next(room.code))} /> : null}
            </>
          ) : null}

          {room.status !== 'lobby' ? (
            <View style={{ gap: 6 }}>
              <Text style={{ color: c.textMuted, fontSize: 11, fontWeight: '800' }}>{room.status === 'done' ? t.results : t.players}</Text>
              {[...room.players].sort((a, b) => b.score - a.score).map((p, i) => (
                <View key={p.pid} style={[box, { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', opacity: p.left ? 0.5 : 1 }]}>
                  <View style={{ flexShrink: 1 }}>
                    <Text style={{ color: c.text, fontWeight: '700' }}>{room.status === 'done' ? `${i + 1}. ` : ''}{p.bot ? '🤖 ' : ''}{p.name}{p.pid === room.me.pid ? ` (${t.you})` : ''}{p.done ? ' ✓' : ''}</Text>
                    {room.status === 'done' ? <Text style={{ color: c.textMuted, fontSize: 12 }}>{t.correctN.replace('{n}', String(p.correct))} · {t.fooledN.replace('{n}', String(p.fooled))}</Text> : null}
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
