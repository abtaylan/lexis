// src/app/(app)/babel.tsx — "Babil Düellosu" (B2, 26 Aralık 2026): iki dil, aynı kelime. Web: web/src/app/(app)/babel/page.tsx
import React, { useState } from 'react';
import { Pressable, Share, Text, TextInput, View } from 'react-native';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useLocale } from '@/i18n';
import { babelError, babelT } from '@/i18n/babelStrings';
import { babelApi, type BabelLevel, type BabelRoom } from '@/api/babel';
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

export default function BabelScreen() {
  const { locale } = useLocale();
  const t = babelT(locale);
  const c = useThemeColors();
  const qc = useQueryClient();
  const [code, setCode] = useState<string | null>(null);
  const [joinCode, setJoinCode] = useState('');
  const [level, setLevel] = useState<BabelLevel>('beginner');
  const [bot, setBot] = useState(0);
  const [text, setText] = useState('');
  const [wrong, setWrong] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  const q = useQuery({ queryKey: ['babel', code], queryFn: () => babelApi.get(code as string), enabled: !!code, refetchInterval: (x) => (x.state.data?.status === 'done' ? false : 1000), gcTime: 0 });
  const league = useQuery({ queryKey: ['babel-league'], queryFn: babelApi.league, enabled: !code });
  const room = code ? q.data : undefined;
  const run = useMutation({
    mutationFn: (fn: () => Promise<BabelRoom>) => fn(),
    onSuccess: (r) => {
      setError(null); qc.setQueryData(['babel', r.code], r); setCode(r.code);
      if (r.correct === false && r.status === 'question' && !r.solved.includes(r.me.pid)) setWrong(r.round);
      else if (r.correct) { setWrong(null); setText(''); }
    },
    onError: (e) => setError(babelError(t, errCode(e))),
  });
  const act = (fn: () => Promise<BabelRoom>) => { setError(null); run.mutate(fn); };
  const leave = () => {
    if (code) void babelApi.leave(code).catch(() => {});
    setCode(null); setError(null); setText(''); setWrong(null);
  };
  const send = () => {
    if (!room || !text.trim() || run.isPending) return;
    const value = text.trim();
    act(() => babelApi.answer(room.code, room.round, value));
    setText('');
  };

  const muted = { color: c.textMuted, fontSize: 13, textAlign: 'center' as const };
  const box = { borderWidth: 1, borderColor: c.border, borderRadius: radius.lg, padding: spacing.md, backgroundColor: c.surface };
  const input = { ...box, color: c.text, fontSize: 16 };
  const solved = !!room?.solved.includes(room.me.pid);
  const winnerName = room?.players.find((p) => p.pid === room.winner)?.name;

  return (
    <ScreenContainer>
      <Text accessibilityRole="header" style={{ fontSize: 22, fontWeight: '800', color: c.text }}>🗼 {t.title}</Text>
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
                <Btn c={c} label={t.joinBtn} disabled={joinCode.trim().length < 4 || run.isPending} onPress={() => act(() => babelApi.join(joinCode.trim()))} />
              </View>
            </View>
          </View>
          <View style={[box, { gap: spacing.md }]}>
            <Text style={{ color: c.text, fontWeight: '800' }}>{t.create}</Text>
            <Chips c={c} label={t.level} value={level} onChange={setLevel} options={[['beginner', t.levelA], ['intermediate', t.levelB], ['advanced', t.levelC]]} />
            <Pressable accessibilityRole="switch" accessibilityState={{ checked: bot === 1 }} onPress={() => setBot(bot ? 0 : 1)}>
              <Text style={{ color: c.text, fontWeight: '700' }}>{bot ? '☑' : '☐'} 🤖 {t.bot}</Text>
            </Pressable>
            <Btn c={c} label={t.create} disabled={run.isPending} onPress={() => act(() => babelApi.create({ level, bot: bot === 1 }))} />
          </View>
          <View style={[box, { gap: 6 }]}>
            <Text style={{ color: c.text, fontWeight: '800' }}>🏆 {t.league}</Text>
            {league.data?.rows.length ? league.data.rows.map((r, i) => (
              <View key={r.lang} style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                <Text style={{ color: c.text }}>{i + 1}. {langName(r.lang, locale)}</Text>
                <Text style={{ color: c.primary, fontWeight: '800' }}>{t.wins.replace('{n}', String(r.wins))}</Text>
              </View>
            )) : <Text style={{ color: c.textMuted, fontSize: 13 }}>{league.data ? t.leagueEmpty : '…'}</Text>}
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
                  <Btn c={c} label={t.start} disabled={room.players.length < 2 || run.isPending} onPress={() => act(() => babelApi.start(room.code))} />
                  {room.players.length < 2 ? <Text style={muted}>{t.needPlayers}</Text> : null}
                </>
              ) : <Text style={muted}>{t.waitHost}</Text>}
            </>
          ) : null}

          {room.status === 'question' || room.status === 'reveal' ? (
            <View style={[box, { alignItems: 'center', gap: 4 }]}>
              <Text style={muted}>{t.question.replace('{n}', String(room.round + 1)).replace('{total}', String(room.total))}{room.status === 'question' && room.seconds_left != null ? ` · ⏱ ${t.secondsLeft.replace('{s}', String(room.seconds_left))}` : ''}</Text>
              <Text style={{ fontSize: 30, fontWeight: '800', color: c.text, textAlign: 'center' }}>{room.prompt}</Text>
              <Text style={{ color: c.primary, fontWeight: '800' }}>✍️ {t.writeIn.replace('{lang}', langName(room.me.lang, locale))}</Text>
              {room.hint && !solved ? <Text style={muted}>{t.hint.replace('{x}', room.hint)}</Text> : null}
            </View>
          ) : null}

          {room.status === 'question' ? (
            solved ? <Text style={[muted, { color: '#22C55E', fontWeight: '800' }]}>✅ {t.solved}</Text> : (
              <>
                <TextInput value={text} onChangeText={setText} onSubmitEditing={send} blurOnSubmit={false} returnKeyType="send" placeholder={t.answerPh} placeholderTextColor={c.textMuted} autoCapitalize="none" autoCorrect={false} autoFocus maxLength={60} style={input} />
                {wrong === room.round ? <Text style={[muted, { color: c.danger }]}>{t.wrong}</Text> : null}
                <Btn c={c} label={t.send} disabled={!text.trim() || run.isPending} onPress={send} />
              </>
            )
          ) : null}

          {room.status === 'reveal' ? (
            <View style={[box, { gap: 6 }]}>
              <Text style={{ color: c.textMuted, fontSize: 11, fontWeight: '800' }}>{t.answers}</Text>
              {Object.entries(room.answers).map(([lang, word]) => (
                <Text key={lang} style={{ color: c.text, fontSize: 16 }}><Text style={{ color: c.textMuted }}>{langName(lang, locale)}: </Text>{word}</Text>
              ))}
            </View>
          ) : null}

          {room.status === 'done' ? (
            <Text style={{ color: c.text, fontSize: 20, fontWeight: '800', textAlign: 'center' }}>{winnerName ? `🏆 ${t.winner.replace('{x}', winnerName)}` : `🤝 ${t.draw}`}</Text>
          ) : null}

          <Text style={{ color: c.textMuted, fontSize: 11, fontWeight: '800' }}>{room.status === 'done' ? t.results : t.players}</Text>
          {room.players.map((p) => (
            <View key={p.pid} style={[box, { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', opacity: p.left ? 0.5 : 1 }]}>
              <View style={{ flexShrink: 1 }}>
                <Text style={{ color: c.text, fontWeight: '700' }}>{p.bot ? '🤖 ' : '👤 '}{p.name}{p.pid === room.me.pid ? ` (${t.you})` : ''}{room.solved.includes(p.pid) && room.status !== 'done' ? ' ✅' : ''}</Text>
                <Text style={{ color: c.textMuted, fontSize: 12 }}>{langName(p.lang, locale)}{room.status === 'done' ? ` · ${t.correctN.replace('{n}', String(p.correct))}` : ''}</Text>
              </View>
              <Text style={{ color: c.primary, fontWeight: '800', fontSize: 18 }}>{p.score}</Text>
            </View>
          ))}

          <Btn c={c} ghost={room.status !== 'done'} label={room.status === 'done' ? t.again : t.leave} onPress={leave} />
        </View>
      )}
    </ScreenContainer>
  );
}
