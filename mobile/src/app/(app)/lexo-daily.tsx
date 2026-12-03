// src/app/(app)/lexo-daily.tsx — "Günlük Macera": herkese aynı 5 soru (3 anlam + 2 cümle),
// sunucu doğrular; günde bir kez XP + seri; 7 günlük seride rozet.
import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useLocale } from '@/i18n';
import { useThemeColors } from '@/hooks/useThemeColors';
import { radius, spacing } from '@/constants/theme';
import { gamesT, lexoGamesApi, type DailyResult } from '@/api/lexoGames';
import { GameFrame, PromptCard } from '@/components/lexo/GameFrame';
import { Card } from '@/components/ui/Card';
import { AnimatedMascot } from '@/components/lexo/AnimatedMascot';

export default function DailyScreen() {
  const { locale } = useLocale();
  const g = gamesT(locale);
  const c = useThemeColors();
  const qc = useQueryClient();
  const q = useQuery({ queryKey: ['lexo-game-daily'], queryFn: () => lexoGamesApi.daily(), staleTime: 0 });
  const [idx, setIdx] = useState(0);
  const [answers, setAnswers] = useState<{ id: string; answer: string }[]>([]);
  const [result, setResult] = useState<DailyResult | null>(null);
  const submit = useMutation({
    mutationFn: (a: { id: string; answer: string }[]) => lexoGamesApi.submitDaily(a),
    onSuccess: (r) => { setResult(r); qc.invalidateQueries({ queryKey: ['lexo-game-status'] }); },
  });

  const data = q.data;
  const qs = data?.questions ?? [];
  const cur = qs[idx];

  const choose = (opt: string) => {
    if (!cur || submit.isPending) return;
    const next = [...answers, { id: cur.id, answer: opt }];
    setAnswers(next);
    if (idx + 1 >= qs.length) submit.mutate(next);
    else setIdx((i) => i + 1);
  };

  const summary = result
    ? { score: result.score, total: result.total, xp: result.xp_gained, streak: result.streak }
    : data?.result ? { score: data.result.score, total: data.result.total, xp: data.result.xp, streak: data.streak } : null;

  return (
    <GameFrame g={g} emoji="🔥" title={g.dailyName} loading={q.isLoading} error={q.isError} empty={!q.isLoading && !data?.done && qs.length === 0}>
      {!summary && cur ? (
        <View style={{ gap: spacing.md }}>
          <View style={{ flexDirection: 'row', gap: 6 }}>
            {qs.map((_, i) => <View key={i} style={{ flex: 1, height: 8, borderRadius: 4, backgroundColor: i < idx ? '#F59E0B' : i === idx ? '#FCD34D' : c.border }} />)}
          </View>
          <PromptCard>
            <Text style={{ fontSize: 11, fontWeight: '700', color: c.textMuted, letterSpacing: 1 }}>{g.question} {idx + 1}/{qs.length}</Text>
            <AnimatedMascot who={cur.kind === 'meaning' ? 'lexo' : 'lexa'} pose="dusunuyor" size={80} anim="idle" />
            {cur.kind === 'meaning' ? (
              <>
                <Text style={{ fontSize: 30, fontWeight: '800', color: c.text }}>{cur.word}</Text>
                <Text style={{ fontSize: 12, color: c.textMuted, marginTop: 2 }}>{g.meaningQ}</Text>
              </>
            ) : (
              <>
                <Text style={{ fontSize: 17, lineHeight: 25, fontWeight: '600', color: c.text, textAlign: 'center' }}>{cur.sentence}</Text>
                <Text style={{ fontSize: 11, color: c.textMuted, marginTop: spacing.sm }}>{g.sentenceQ}</Text>
              </>
            )}
          </PromptCard>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
            {cur.options.map((o) => (
              <Pressable key={o} onPress={() => choose(o)} disabled={submit.isPending}
                style={{ width: cur.kind === 'cloze' ? '48.5%' : '100%', backgroundColor: c.surface, borderColor: c.border, borderWidth: 1.5, borderRadius: radius.lg, paddingHorizontal: spacing.md, paddingVertical: 13, alignItems: cur.kind === 'cloze' ? 'center' : 'flex-start' }}>
                <Text style={{ color: c.text, fontSize: cur.kind === 'cloze' ? 15 : 14, fontWeight: '700' }}>{o}</Text>
              </Pressable>
            ))}
          </View>
        </View>
      ) : null}

      {summary ? (
        <Card style={{ alignItems: 'center', gap: spacing.sm }}>
          <Text style={{ fontSize: 52 }}>{summary.score === summary.total ? '🏆' : '🔥'}</Text>
          <View style={{ flexDirection: 'row' }}>
            <AnimatedMascot who="lexo" pose="mutlu" size={80} anim="bounce" trigger="d1" />
            <AnimatedMascot who="lexa" pose="mutlu" size={80} anim="bounce" trigger="d2" />
          </View>
          <Text style={{ fontSize: 22, fontWeight: '800', color: c.text, textAlign: 'center' }}>{g.dailyDone}</Text>
          <Text style={{ color: c.textMuted }}>{g.todayScore}: {summary.score}/{summary.total}</Text>
          <Text style={{ fontSize: 18, fontWeight: '800', color: '#EA580C' }}>🔥 {g.streakDays.replace('{n}', String(summary.streak))}</Text>
          {summary.xp > 0 ? <Text style={{ color: '#F59E0B', fontWeight: '800' }}>⭐ {g.xpGained.replace('{n}', String(summary.xp))}</Text> : null}
          {result?.new_badge ? <Text style={{ color: '#7C3AED', fontWeight: '700' }}>🏅 {g.newBadge}</Text> : null}
          {result ? (
            <View style={{ alignSelf: 'stretch', gap: 4, marginTop: spacing.xs }}>
              {Object.entries(result.results).map(([id, ok]) => (
                <Text key={id} style={{ fontSize: 12, color: c.textSecondary }}>{ok ? '✅' : '❌'} {result.correct[id]}</Text>
              ))}
            </View>
          ) : null}
          <Text style={{ fontSize: 12, color: c.textMuted, textAlign: 'center' }}>{g.comeBack}</Text>
        </Card>
      ) : null}
    </GameFrame>
  );
}
