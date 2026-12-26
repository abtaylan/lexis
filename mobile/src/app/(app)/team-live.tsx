// src/app/(app)/team-live.tsx — "Takım Canlı" (B6, 26 Aralık 2026): takımca zincir. Web: web/src/app/(app)/team-live/page.tsx
import React, { useState } from 'react';
import { Pressable, Share, Text, TextInput, View } from 'react-native';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useLocale } from '@/i18n';
import { phoneError, phoneT } from '@/i18n/phoneStrings';
import { teamFill, teamliveT } from '@/i18n/teamliveStrings';
import { teamliveApi, type TeamLiveLevel, type TeamLiveRoom } from '@/api/teamlive';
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

export default function TeamLiveScreen() {
  const { locale } = useLocale();
  const t = phoneT(locale);
  const tt = teamliveT(locale);
  const c = useThemeColors();
  const qc = useQueryClient();
  const [code, setCode] = useState<string | null>(null);
  const [joinCode, setJoinCode] = useState('');
  const [level, setLevel] = useState<TeamLiveLevel>('beginner');
  const [bots, setBots] = useState(1);
  const [teams, setTeams] = useState(2);
  const [teacher, setTeacher] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const q = useQuery({ queryKey: ['teamlive', code], queryFn: () => teamliveApi.get(code as string), enabled: !!code, refetchInterval: (x) => (x.state.data?.status === 'done' ? false : 1000), gcTime: 0 });
  const room = code ? q.data : undefined;
  const run = useMutation({
    mutationFn: (fn: () => Promise<TeamLiveRoom>) => fn(),
    onSuccess: (r) => { setError(null); qc.setQueryData(['teamlive', r.code], r); setCode(r.code); },
    onError: (e) => setError(phoneError(t, errCode(e))),
  });
  const act = (fn: () => Promise<TeamLiveRoom>) => { setError(null); run.mutate(fn); };
  const leave = () => {
    if (code) void teamliveApi.leave(code).catch(() => {});
    setCode(null); setError(null);
  };
  const muted = { color: c.textMuted, fontSize: 13, textAlign: 'center' as const };
  const label = { color: c.textMuted, fontSize: 11, fontWeight: '800' as const };
  const box = { borderWidth: 1, borderColor: c.border, borderRadius: radius.lg, padding: spacing.md, backgroundColor: c.surface };
  const input = { ...box, color: c.text, fontSize: 16 };
  const nameOf = (pid: string | null | undefined) => room?.players.find((p) => p.pid === pid)?.name ?? '';
  const teamName = (id: number) => teamFill(tt.team, { n: id + 1 });
  const canStart = !!room && room.players.filter((p) => !p.teacher).length >= 1 && room.players.filter((p) => !p.teacher).length + room.bots >= 2;

  return (
    <ScreenContainer>
      <Text accessibilityRole="header" style={{ fontSize: 22, fontWeight: '800', color: c.text }}>🤝 {tt.title}</Text>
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
                <Btn c={c} label={t.joinBtn} disabled={joinCode.trim().length < 4 || run.isPending} onPress={() => act(() => teamliveApi.join(joinCode.trim()))} />
              </View>
            </View>
          </View>
          <View style={[box, { gap: spacing.md }]}>
            <Text style={{ color: c.text, fontWeight: '800' }}>{t.create}</Text>
            <Chips c={c} label={t.level} value={level} onChange={setLevel} options={[['beginner', t.levelA], ['intermediate', t.levelB], ['advanced', t.levelC]]} />
            <Chips c={c} label={`🤖 ${t.bots}`} value={bots} onChange={setBots} options={[[0, '0'], [1, '1'], [2, '2'], [4, '4'], [6, '6']]} />
            <Chips c={c} label={tt.teams} value={teams} onChange={setTeams} options={[[2, '2'], [3, '3'], [4, '4']]} />
            <Chips c={c} label={tt.teacher} value={teacher} onChange={setTeacher} options={[[0, '—'], [1, '🧑‍🏫']]} />
            {teacher === 1 ? <Text style={muted}>{tt.teacherHint}</Text> : null}
            <Btn c={c} label={t.create} disabled={run.isPending} onPress={() => act(() => teamliveApi.create({ level, bots, teams, teacher: teacher === 1 }))} />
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
                  <Btn c={c} label={t.start} disabled={!canStart || run.isPending} onPress={() => act(() => teamliveApi.start(room.code))} />
                  {!canStart ? <Text style={muted}>{t.needPlayers}</Text> : null}
                </>
              ) : <Text style={muted}>{t.waitHost}</Text>}
            </>
          ) : null}

          {room.status !== 'lobby' ? (
            <>
              {room.status === 'play' ? <Text style={{ color: c.text, fontWeight: '800', textAlign: 'center' }}>⏱ {room.seconds_left ?? 0}{room.me.team != null ? ` · ${teamName(room.me.team)}` : ''}</Text> : null}
              {room.status === 'done' ? <Text style={{ color: c.text, fontSize: 20, fontWeight: '800', textAlign: 'center' }}>{room.winner != null ? `🏆 ${teamFill(tt.winner, { team: teamName(room.winner) })}` : tt.draw}</Text> : null}
              {room.teams.map((team) => (
                <View key={team.id} style={[box, { gap: 6, borderColor: team.id === room.me.team ? c.primary : c.border }]}>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                    <Text style={{ color: c.text, fontWeight: '800' }}>{teamName(team.id)}</Text>
                    <Text style={{ color: c.primary, fontWeight: '800' }}>{teamFill(tt.chainGoal, { n: room.status === 'done' ? team.best : team.chain, total: room.target })}</Text>
                  </View>
                  <View style={{ flexDirection: 'row', gap: 3 }}>
                    {Array.from({ length: room.target }, (_, i) => <View key={i} style={{ flex: 1, height: 10, borderRadius: 3, backgroundColor: i < (room.status === 'done' ? team.best : team.chain) ? c.primary : c.border }} />)}
                  </View>
                  <Text style={{ color: c.textMuted, fontSize: 12 }}>{room.players.filter((p) => p.team === team.id && !p.left).map((p) => `${p.name} (${teamFill(tt.right, { n: p.right })})`).join(', ')}</Text>
                  {team.mistake && room.status === 'play' && (team.id === room.me.team || room.me.team == null) ? (
                    <Text style={{ color: c.danger, fontSize: 12, fontWeight: '700' }}>{teamFill(tt.reset, { x: nameOf(team.mistake.by), word: team.mistake.prompt, answer: team.mistake.answer })}</Text>
                  ) : null}
                </View>
              ))}
              {room.status === 'play' && room.me.question ? (
                <>
                  <View style={[box, { alignItems: 'center', gap: 6 }]}>
                    <Text style={{ fontSize: 26, fontWeight: '800', color: c.text, textAlign: 'center' }}>{room.me.question.prompt}</Text>
                    <Text style={muted}>{tt.hint}</Text>
                  </View>
                  {room.me.question.options.length === 0 ? <Text style={muted}>{tt.noAnswer}</Text> : null}
                  {room.me.question.options.map((option, i) => (
                    <Btn key={option} c={c} ghost label={option} disabled={run.isPending} onPress={() => { const q2 = room.me.question; if (q2) act(() => teamliveApi.answer(room.code, q2.qn, i)); }} />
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
                  <Text style={{ color: c.text, fontWeight: '700' }}>{p.teacher ? '🧑‍🏫 ' : '👤 '}{p.name}{p.pid === room.me.pid ? ` (${t.you})` : ''}</Text>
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
