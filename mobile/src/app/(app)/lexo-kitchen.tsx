// src/app/(app)/lexo-kitchen.tsx — "Lexa'nın Mutfağı" (3 Aralık 2026).
// Tarif kartında kelimenin tanımı görünür; harf malzemelerine dokunarak kelime
// kazana dizilir. Doğruysa yemek pişer ve Lexa zıplar, yanlışsa kazan sallanır.
import React, { useMemo, useState } from 'react';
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
import { gamesT, lexoGamesApi, scramble } from '@/api/lexoGames';
import { gameSourceT } from '@/i18n/gameSourceStrings';
import { withSource, SourceBadge } from '@/components/lexo/SourcePicker';
import { gameSourceParam } from '@/store/gameSource';
import { lowerL, upperL, playable } from '@/lib/gameText';

const TOTAL = 6;
const DISHES = ['🍲', '🍝', '🥘', '🍛', '🍜', '🥗'];
type Status = 'idle' | 'bad' | 'ok' | 'skip';

function LexaKitchenScreen() {
  const router = useRouter();
  const { locale } = useLocale();
  const g = gamesT(locale);
  const c = useThemeColors();
  const [session, setSession] = useState(0);
  const q = useQuery({ queryKey: ['lexo-game-rounds', 'kitchen', session, gameSourceParam() ?? 'system'], queryFn: () => lexoGamesApi.rounds(TOTAL, true), staleTime: Infinity, gcTime: 0 });
  const rounds = useMemo(() => (q.data ?? []).filter((r) => playable(r.word, 2, 14)), [q.data]);
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<number[]>([]);
  const [status, setStatus] = useState<Status>('idle');
  const [cooked, setCooked] = useState(0);
  const [tick, setTick] = useState(0);
  const round = rounds[idx];
  const done = rounds.length > 0 && idx >= rounds.length;
  const tiles = useMemo(() => (round ? scramble(lowerL(round.word, round.lang)) : []), [round]);
  const word = round ? lowerL(round.word, round.lang) : '';
  const built = picked.map((i) => tiles[i]).join('');

  const tapTile = (i: number) => {
    if (status === 'ok' || status === 'skip' || picked.includes(i) || picked.length >= word.length) return;
    const nextPicked = [...picked, i];
    setPicked(nextPicked);
    if (nextPicked.length === word.length) {
      if (nextPicked.map((k) => tiles[k]).join('') === word) { setStatus('ok'); setCooked((n) => n + 1); setTick((t) => t + 1); }
      else { setStatus('bad'); setTick((t) => t + 1); setTimeout(() => { setPicked([]); setStatus('idle'); }, 800); }
    }
  };
  const next = () => { setPicked([]); setStatus('idle'); setIdx((i) => i + 1); };
  const again = () => { setIdx(0); setPicked([]); setStatus('idle'); setCooked(0); setSession((s) => s + 1); };
  const pose = status === 'ok' ? 'mutlu' : status === 'bad' || status === 'skip' ? 'saskin' : 'dusunuyor';
  const anim = status === 'ok' ? 'bounce' : status === 'bad' ? 'shake' : 'idle';
  const tealBtn = { backgroundColor: '#1F8C80', borderRadius: radius.lg, paddingVertical: 14, alignItems: 'center' as const };
  const ghostBtn = { flex: 1, borderWidth: 1.5, borderColor: c.border, borderRadius: radius.lg, paddingVertical: 12, alignItems: 'center' as const };

  return (
    <ScreenContainer>
      <Text style={{ color: c.text, fontSize: 20, fontWeight: '800', marginBottom: spacing.md }}>🍲 {g.kitchenName}</Text>
      <SourceBadge />

      {q.isLoading ? <ActivityIndicator color={c.primary} style={{ marginTop: spacing.xxl }} /> : null}
      {q.isError ? <Text style={{ color: c.danger }}>{g.error}</Text> : null}
      {!q.isLoading && !q.isError && rounds.length === 0 ? (
        <View style={{ alignItems: 'center', marginTop: spacing.xl }}>
          <LexoLexaMascot who="lexa" pose="uykulu" size={110} />
          <Text style={{ color: c.textMuted, textAlign: 'center', marginTop: spacing.md }}>{gameSourceParam() ? gameSourceT(locale).notEnough : g.empty}</Text>
        </View>
      ) : null}

      {rounds.length > 0 && !done && round ? (
        <View style={{ gap: spacing.md }}>
          <View style={{ flexDirection: 'row', gap: 6 }}>
            {rounds.map((_, i) => (
              <View key={i} style={{
                flex: 1, height: 28, borderRadius: 8, alignItems: 'center', justifyContent: 'center', borderWidth: 1.5,
                backgroundColor: i < idx ? '#CCFBF1' : i === idx ? '#E0F2F1' : '#F3F4F6', borderColor: i === idx ? '#2FB8A8' : 'transparent',
              }}>
                <Text style={{ fontSize: 13 }}>{i < idx ? DISHES[i % DISHES.length] : ''}</Text>
              </View>
            ))}
          </View>

          <Card style={{ alignItems: 'center' }}>
            <Text style={{ fontSize: 11, fontWeight: '700', color: c.textMuted, letterSpacing: 1 }}>{g.round} {idx + 1}/{rounds.length}</Text>
            <AnimatedMascot who="lexa" pose={pose} size={96} anim={anim} trigger={`${idx}-${tick}`} />
            <View style={{ alignSelf: 'stretch', backgroundColor: '#FFFBEB', borderColor: '#FDE68A', borderWidth: 1, borderRadius: radius.lg, padding: spacing.sm, marginTop: spacing.sm }}>
              <Text style={{ fontSize: 11, fontWeight: '800', color: '#B45309', letterSpacing: 1 }}>📜 {g.recipe}</Text>
              <Text style={{ fontSize: 14, color: '#111827', marginTop: 2 }}>{round.definition}</Text>
            </View>
          </Card>

          <View style={{ backgroundColor: '#374151', borderRadius: 28, borderWidth: 4, padding: spacing.md, alignItems: 'center',
            borderColor: status === 'ok' ? '#2FB8A8' : status === 'bad' ? '#EF4444' : '#1F2937' }}>
            {status === 'skip' ? (
              <Text style={{ color: '#FFFFFF', fontSize: 18, fontWeight: '800' }}>{g.answerWas}: {round.word}</Text>
            ) : (
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 6 }}>
                {word.split('').map((_, i) => (
                  <View key={i} style={{ width: 34, height: 40, borderRadius: 8, alignItems: 'center', justifyContent: 'center', backgroundColor: built[i] ? '#FDE68A' : '#4B5563' }}>
                    <Text style={{ fontSize: 18, fontWeight: '800', color: '#1F2937', textTransform: 'uppercase' }}>{upperL(built[i] ?? '', round.lang)}</Text>
                  </View>
                ))}
              </View>
            )}
            {status === 'ok' ? <Text style={{ color: '#5EEAD4', fontWeight: '800', marginTop: spacing.sm }}>{DISHES[idx % DISHES.length]} ♨️ {g.cooked}</Text> : null}
            {status === 'bad' ? <Text style={{ color: '#FCA5A5', fontWeight: '800', marginTop: spacing.sm }}>{g.tryAgain}</Text> : null}
          </View>

          <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: spacing.sm }}>
            {tiles.map((ch, i) => {
              const used = picked.includes(i);
              return (
                <Pressable key={i} disabled={used || status === 'ok' || status === 'skip'} onPress={() => tapTile(i)}
                  style={{ width: 48, height: 48, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: '#1F8C80', opacity: used ? 0.3 : 1 }}>
                  <Text style={{ color: '#FFFFFF', fontSize: 20, fontWeight: '800', textTransform: 'uppercase' }}>{upperL(ch, round.lang)}</Text>
                </Pressable>
              );
            })}
          </View>

          <View style={{ flexDirection: 'row', gap: spacing.sm }}>
            {status !== 'ok' && status !== 'skip' ? (
              <>
                <Pressable onPress={() => { setPicked([]); setStatus('idle'); }} style={ghostBtn}><Text style={{ color: c.textSecondary, fontWeight: '700' }}>{g.clear}</Text></Pressable>
                <Pressable onPress={() => { setPicked([]); setStatus('skip'); }} style={ghostBtn}><Text style={{ color: c.textSecondary, fontWeight: '700' }}>{g.skip}</Text></Pressable>
              </>
            ) : (
              <Pressable onPress={next} style={[tealBtn, { flex: 1 }]}>
                <Text style={{ color: '#FFFFFF', fontWeight: '800' }}>{idx + 1 >= rounds.length ? g.finish : g.next}</Text>
              </Pressable>
            )}
          </View>
        </View>
      ) : null}

      {done ? (
        <Card style={{ alignItems: 'center', gap: spacing.sm }}>
          <Text style={{ fontSize: 56 }}>🍽️</Text>
          <View style={{ flexDirection: 'row' }}>
            <AnimatedMascot who="lexa" pose="mutlu" size={80} anim="bounce" trigger="d1" />
            <AnimatedMascot who="lexo" pose="mutlu" size={80} anim="bounce" trigger="d2" />
          </View>
          <Text style={{ fontSize: 22, fontWeight: '800', color: c.text }}>{g.kitchenDone}</Text>
          <Text style={{ fontSize: 20 }}>{DISHES.slice(0, cooked).join(' ')}</Text>
          <Text style={{ color: c.textMuted }}>{g.score.replace('{c}', String(cooked)).replace('{t}', String(rounds.length))}</Text>
          <RewardLine g={g} game="kitchen" score={cooked} total={rounds.length} />
          <Pressable onPress={again} style={[tealBtn, { alignSelf: 'stretch', marginTop: spacing.sm }]}>
            <Text style={{ color: '#FFFFFF', fontWeight: '800' }}>{g.again}</Text>
          </Pressable>
        </Card>
      ) : null}
      <BackBar fallback="/(app)/lexo-games" />
    </ScreenContainer>
  );
}

export default withSource(LexaKitchenScreen);
