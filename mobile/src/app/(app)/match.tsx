// src/app/(app)/match.tsx — "Eşleştirme Çılgınlığı" (C1, 26 Aralık 2026). Web: web/src/app/(app)/match/page.tsx
import React, { useCallback, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useLocale } from '@/i18n';
import { matchT, type MatchStr } from '@/i18n/matchStrings';
import { matchApi, type MatchLeaderboard, type MatchLevel } from '@/api/match';
import { errCode, useMatchGame, type Side } from '@/hooks/useMatchGame';
import { useThemeColors } from '@/hooks/useThemeColors';
import { radius, spacing } from '@/constants/theme';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { SourcePicker } from '@/components/lexo/SourcePicker';
import { gameSourceParam, useGameSource } from '@/store/gameSource';
import { useIsKidMode } from '@/store/kidMode';

type Colors = ReturnType<typeof useThemeColors>;

function Ranking({ c, t, data }: { c: Colors; t: MatchStr; data: MatchLeaderboard }) {
  return (
    <View style={{ gap: 6 }}>
      <Text style={{ color: c.text, fontWeight: '800', fontSize: 15 }}>🏆 {t.weekly}</Text>
      <Text style={{ color: c.textMuted, fontSize: 11 }}>{t.weeklyNote}</Text>
      {data.entries.length === 0 ? <Text style={{ color: c.textMuted, fontSize: 13 }}>{t.noScores}</Text> : null}
      {data.entries.map((e) => (
        <View key={e.rank} style={{ flexDirection: 'row', justifyContent: 'space-between', borderWidth: e.me ? 2 : 1, borderColor: e.me ? c.primary : c.border, backgroundColor: c.surface, borderRadius: radius.lg, padding: spacing.sm + 2 }}>
          <Text style={{ color: c.text, fontWeight: '700', flexShrink: 1 }} numberOfLines={1}>{e.rank}. {e.name}{e.me ? ` (${t.you})` : ''}</Text>
          <Text style={{ color: c.primary, fontWeight: '800' }}>{e.score}</Text>
        </View>
      ))}
      {data.me && data.me.rank > data.entries.length ? <Text style={{ color: c.textMuted, fontSize: 13 }}>{t.yourRank.replace('{r}', String(data.me.rank)).replace('{s}', String(data.me.score))}</Text> : null}
    </View>
  );
}

export default function MatchScreen() {
  const { locale } = useLocale();
  const t = matchT(locale);
  const c = useThemeColors();
  const kid = useIsKidMode();
  const qc = useQueryClient();
  const source = useGameSource();
  const [level, setLevel] = useState<MatchLevel>('intermediate');
  const onSaved = useCallback(() => { void qc.invalidateQueries({ queryKey: ['match-board'] }); }, [qc]);
  const g = useMatchGame(onSaved);
  const ranking = useQuery({ queryKey: ['match-board'], queryFn: matchApi.leaderboard, enabled: !kid && g.phase === 'setup' });
  const start = () => { void g.start(gameSourceParam() ?? 'system', level); };

  const errorText = g.error ? (errCode(g.error) === 'match_no_words' ? t.errNoWords : g.phase === 'done' ? t.notCounted : t.errGeneric) : null;
  const primary = (label: string, onPress: () => void, disabled?: boolean) => (
    <Pressable accessibilityRole="button" onPress={onPress} disabled={disabled} style={{ paddingVertical: 13, borderRadius: radius.lg, alignItems: 'center', backgroundColor: c.primary, opacity: disabled ? 0.5 : 1 }}>
      <Text style={{ color: '#FFFFFF', fontWeight: '800', fontSize: 15 }}>{label}</Text>
    </Pressable>
  );
  const tile = (side: Side, id: number | undefined, label: string | undefined, key: number) => {
    if (id === undefined) return <View key={key} style={{ minHeight: 64 }} />;
    const selected = g.picked?.side === side && g.picked.id === id;
    const wrong = side === 'left' ? g.bad?.l === id : g.bad?.r === id;
    return (
      <Pressable key={key} accessibilityRole="button" accessibilityState={{ selected }} onPress={() => g.tap(side, id)}
        style={{ minHeight: 64, justifyContent: 'center', alignItems: 'center', padding: spacing.sm, borderRadius: radius.lg, borderWidth: 2, borderColor: wrong ? c.danger : selected ? c.primary : c.border, backgroundColor: selected ? c.primarySoft : c.surface }}>
        <Text numberOfLines={3} adjustsFontSizeToFit style={{ color: c.text, fontWeight: side === 'left' ? '800' : '600', fontSize: side === 'left' ? 16 : 13, textAlign: 'center' }}>{label}</Text>
      </Pressable>
    );
  };

  return (
    <ScreenContainer>
      <Text accessibilityRole="header" style={{ fontSize: 22, fontWeight: '800', color: c.text }}>🧲 {t.title}</Text>
      <Text style={{ color: c.textMuted, fontSize: 13, marginTop: 2, marginBottom: spacing.md }}>{t.subtitle}</Text>
      {errorText ? <Text style={{ color: c.danger, fontWeight: '700', marginBottom: spacing.sm }}>{errorText}</Text> : null}

      {g.phase === 'setup' || g.phase === 'loading' ? (
        <View style={{ gap: spacing.md }}>
          <Text style={{ color: c.textSecondary, fontSize: 13 }}>{t.how}</Text>
          <SourcePicker systemHint={t.systemWords} />
          {source.kind === 'system' ? (
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
              {([['beginner', t.levelA], ['intermediate', t.levelB], ['advanced', t.levelC]] as [MatchLevel, string][]).map(([v, label]) => (
                <Pressable key={v} accessibilityRole="button" accessibilityState={{ selected: v === level }} onPress={() => setLevel(v)}
                  style={{ paddingVertical: 8, paddingHorizontal: 14, borderRadius: radius.full, borderWidth: 1.5, borderColor: v === level ? c.primary : c.border, backgroundColor: v === level ? c.primary : c.surface }}>
                  <Text style={{ color: v === level ? '#FFFFFF' : c.text, fontWeight: '700', fontSize: 13 }}>{label}</Text>
                </Pressable>
              ))}
            </View>
          ) : null}
          {primary(t.start, start, g.phase === 'loading')}
          {!kid && ranking.data ? <Ranking c={c} t={t} data={ranking.data} /> : null}
        </View>
      ) : null}

      {(g.phase === 'play' || g.phase === 'saving') && g.board ? (
        <View style={{ gap: spacing.sm }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Text style={{ color: g.left <= 10 ? c.danger : c.text, fontWeight: '800', fontSize: 18 }}>⏱ {t.time.replace('{s}', String(g.left))}</Text>
            <Text style={{ color: c.textMuted, fontWeight: '700' }}>{g.live.combo > 1 ? `🔥 ${t.combo.replace('{n}', String(g.live.combo))}` : ''}</Text>
            <Text style={{ color: c.primary, fontWeight: '800', fontSize: 18 }}>{t.score}: {g.live.score}</Text>
          </View>
          <View style={{ flexDirection: 'row', gap: spacing.sm }}>
            <View style={{ flex: 1, gap: spacing.sm }}>{g.board.left.map((p, i) => tile('left', p?.id, p?.word, i))}</View>
            <View style={{ flex: 1, gap: spacing.sm }}>{g.board.right.map((p, i) => tile('right', p?.id, p?.meaning, i))}</View>
          </View>
        </View>
      ) : null}

      {g.phase === 'done' ? (
        <View style={{ gap: spacing.md }}>
          <View style={{ alignItems: 'center', gap: 4 }}>
            <Text style={{ color: c.text, fontWeight: '800', fontSize: 18 }}>{t.over}</Text>
            <Text style={{ color: c.primary, fontWeight: '800', fontSize: 40 }}>{g.result?.score ?? g.live.score}</Text>
            {g.result ? (
              <Text style={{ color: c.textMuted, fontSize: 13, textAlign: 'center' }}>
                {t.correct}: {g.result.correct} · {t.wrong}: {g.result.wrong} · {t.bestCombo}: {g.result.best_combo}
                {g.result.xp > 0 ? ` · ${t.xp.replace('{n}', String(g.result.xp))}` : ''}
              </Text>
            ) : null}
          </View>
          {primary(t.again, g.reset)}
          {!kid && g.result ? <Ranking c={c} t={t} data={g.result.leaderboard} /> : null}
        </View>
      ) : null}
    </ScreenContainer>
  );
}
