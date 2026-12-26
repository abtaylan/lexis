// src/app/(app)/lexo-treasure.tsx — "Hazine Avı" (3 Aralık 2026).
// Lexo kazı yapar: her turda kelimenin doğru tanımı seçilir; doğru = altın çıkar
// ve Lexo zıplar, yanlış = Lexo şaşırıp sallanır. Tur sonunda sandık açılır.
import React, { useState } from 'react';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { useLocale } from '@/i18n';
import { useThemeColors } from '@/hooks/useThemeColors';
import { radius, spacing } from '@/constants/theme';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { BackBar } from '@/components/lexo/BackBar';
import { Card } from '@/components/ui/Card';
import { RewardLine } from '@/components/lexo/GameFrame';
import { AnimatedMascot } from '@/components/lexo/AnimatedMascot';
import { LexoLexaMascot } from '@/components/LexoLexaMascot';
import { gamesT, lexoGamesApi } from '@/api/lexoGames';
import { gameSourceT } from '@/i18n/gameSourceStrings';
import { withSource, SourceBadge } from '@/components/lexo/SourcePicker';
import { gameSourceParam } from '@/store/gameSource';

const TOTAL = 6;

function TreasureHuntScreen() {
  const router = useRouter();
  const { locale } = useLocale();
  const g = gamesT(locale);
  const c = useThemeColors();
  const [session, setSession] = useState(0);
  const q = useQuery({ queryKey: ['lexo-game-rounds', 'treasure', session, gameSourceParam() ?? 'system'], queryFn: () => lexoGamesApi.rounds(TOTAL), staleTime: Infinity, gcTime: 0 });
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [results, setResults] = useState<boolean[]>([]);
  const rounds = q.data ?? [];
  const round = rounds[idx];
  const done = rounds.length > 0 && idx >= rounds.length;
  const score = results.filter(Boolean).length;
  const answered = picked !== null;
  const wasCorrect = answered && picked === round?.definition;

  const choose = (opt: string) => {
    if (picked || !round) return;
    setPicked(opt);
    setResults((r) => [...r, opt === round.definition]);
  };
  const next = () => { setPicked(null); setIdx((i) => i + 1); };
  const again = () => { setIdx(0); setPicked(null); setResults([]); setSession((s) => s + 1); };
  const primaryBtn = { backgroundColor: '#534AB7', borderRadius: radius.lg, paddingVertical: 14, alignItems: 'center' as const };

  return (
    <ScreenContainer>
      <Text style={{ color: c.text, fontSize: 20, fontWeight: '800', marginBottom: spacing.md }}>💎 {g.treasureName}</Text>
      <SourceBadge />

      {q.isLoading ? <ActivityIndicator color={c.primary} style={{ marginTop: spacing.xxl }} /> : null}
      {q.isError ? <Text style={{ color: c.danger }}>{g.error}</Text> : null}
      {!q.isLoading && !q.isError && rounds.length === 0 ? (
        <View style={{ alignItems: 'center', marginTop: spacing.xl }}>
          <LexoLexaMascot who="lexo" pose="uykulu" size={110} />
          <Text style={{ color: c.textMuted, textAlign: 'center', marginTop: spacing.md }}>{gameSourceParam() ? gameSourceT(locale).notEnough : g.empty}</Text>
        </View>
      ) : null}

      {rounds.length > 0 && !done && round ? (
        <View style={{ gap: spacing.md }}>
          <View style={{ flexDirection: 'row', gap: 6 }}>
            {rounds.map((_, i) => (
              <View key={i} style={{
                flex: 1, height: 28, borderRadius: 8, alignItems: 'center', justifyContent: 'center', borderWidth: 1.5,
                backgroundColor: i < results.length ? (results[i] ? '#FDE68A' : '#E5E7EB') : i === idx ? '#EDE9FE' : '#F3F4F6',
                borderColor: i === idx ? '#7B5CD6' : 'transparent',
              }}>
                <Text style={{ fontSize: 13 }}>{i < results.length ? (results[i] ? '🪙' : '·') : ''}</Text>
              </View>
            ))}
          </View>

          <Card style={{ alignItems: 'center' }}>
            <Text style={{ fontSize: 11, fontWeight: '700', color: c.textMuted, letterSpacing: 1 }}>{g.round} {idx + 1}/{rounds.length}</Text>
            <AnimatedMascot who="lexo" pose={!answered ? 'dusunuyor' : wasCorrect ? 'mutlu' : 'saskin'} size={100}
              anim={!answered ? 'idle' : wasCorrect ? 'bounce' : 'shake'} trigger={`${idx}-${picked}`} />
            <Text style={{ fontSize: 30, fontWeight: '800', color: c.text, marginTop: spacing.sm }}>{round.word}</Text>
            <Text style={{ fontSize: 13, color: c.textMuted, marginTop: 2 }}>{g.pickMeaning}</Text>
          </Card>

          <View style={{ gap: spacing.sm }}>
            {round.options.map((opt) => {
              const isRight = opt === round.definition;
              const isPicked = picked === opt;
              const bg = answered && isRight ? '#EAF3DE' : answered && isPicked ? '#FEF2F2' : c.surface;
              const border = answered && isRight ? '#3B6D11' : answered && isPicked ? '#DC2626' : c.border;
              return (
                <Pressable key={opt} disabled={answered} onPress={() => choose(opt)}
                  style={{ backgroundColor: bg, borderColor: border, borderWidth: 1.5, borderRadius: radius.lg, paddingHorizontal: spacing.md, paddingVertical: 12 }}>
                  <Text style={{ color: answered && (isRight || isPicked) ? '#111827' : c.text, fontSize: 14, fontWeight: '600' }}>{opt}</Text>
                </Pressable>
              );
            })}
          </View>

          {answered ? (
            <View style={{ gap: spacing.sm }}>
              <Text style={{ textAlign: 'center', fontWeight: '700', color: wasCorrect ? '#3B6D11' : '#DC2626' }}>{wasCorrect ? g.correct : g.wrong}</Text>
              <Pressable onPress={next} style={primaryBtn}>
                <Text style={{ color: '#FFFFFF', fontWeight: '800' }}>{idx + 1 >= rounds.length ? g.finish : g.next}</Text>
              </Pressable>
            </View>
          ) : null}
        </View>
      ) : null}

      {done ? (
        <Card style={{ alignItems: 'center', gap: spacing.sm }}>
          <Text style={{ fontSize: 56 }}>{score >= Math.ceil(rounds.length / 2) ? '🧰' : '📦'}</Text>
          <View style={{ flexDirection: 'row' }}>
            <AnimatedMascot who="lexo" pose="mutlu" size={80} anim="bounce" trigger="done" />
            <AnimatedMascot who="lexa" pose="mutlu" size={80} anim="bounce" trigger="done2" />
          </View>
          <Text style={{ fontSize: 22, fontWeight: '800', color: c.text }}>{g.treasureDone}</Text>
          <Text style={{ fontSize: 18 }}>{'🪙'.repeat(score)}</Text>
          <Text style={{ color: c.textMuted }}>{g.score.replace('{c}', String(score)).replace('{t}', String(rounds.length))}</Text>
          <RewardLine g={g} game="treasure" score={score} total={rounds.length} />
          <Pressable onPress={again} style={[primaryBtn, { alignSelf: 'stretch', marginTop: spacing.sm }]}>
            <Text style={{ color: '#FFFFFF', fontWeight: '800' }}>{g.again}</Text>
          </Pressable>
        </Card>
      ) : null}
      <BackBar fallback="/(app)/lexo-games" />
    </ScreenContainer>
  );
}

export default withSource(TreasureHuntScreen);
