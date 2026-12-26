// src/app/(app)/lexo-balloon.tsx — "Balon Patlat": doğru anlamı taşıyan balonu patlat.
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Pressable, Text, View } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { useLocale } from '@/i18n';
import { useThemeColors } from '@/hooks/useThemeColors';
import { spacing } from '@/constants/theme';
import { gamesT, lexoGamesApi, shuffle } from '@/api/lexoGames';
import { GameFrame, ResultCard, BigButton, PromptCard } from '@/components/lexo/GameFrame';
import { AnimatedMascot } from '@/components/lexo/AnimatedMascot';
import { withSource } from '@/components/lexo/SourcePicker';
import { gameSourceParam } from '@/store/gameSource';

const TOTAL = 8;
const COLORS = ['#F43F5E', '#3B82F6', '#F59E0B', '#10B981'];

function Balloon({ text, color, burst, reveal, onPress }: { text: string; color: string; burst: boolean; reveal: boolean; onPress: () => void }) {
  const float = useRef(new Animated.Value(0)).current;
  const scale = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    const loop = Animated.loop(Animated.sequence([
      Animated.timing(float, { toValue: -6, duration: 1200 + Math.random() * 600, useNativeDriver: true }),
      Animated.timing(float, { toValue: 0, duration: 1200 + Math.random() * 600, useNativeDriver: true }),
    ]));
    loop.start();
    return () => loop.stop();
  }, [float]);
  useEffect(() => {
    if (burst) Animated.timing(scale, { toValue: 0, duration: 300, useNativeDriver: true }).start();
  }, [burst, scale]);
  return (
    <Animated.View style={{ width: '48.5%', transform: [{ translateY: float }, { scale }] }}>
      <Pressable onPress={onPress} disabled={burst}
        style={{ backgroundColor: reveal ? '#16A34A' : color, borderRadius: 40, minHeight: 104, padding: 12, alignItems: 'center', justifyContent: 'center' }}>
        <Text style={{ color: '#FFFFFF', fontSize: 13, fontWeight: '700', textAlign: 'center' }}>{reveal ? '🎉 ' : ''}{text}</Text>
      </Pressable>
    </Animated.View>
  );
}

function BalloonScreen() {
  const { locale } = useLocale();
  const g = gamesT(locale);
  const c = useThemeColors();
  const [session, setSession] = useState(0);
  const q = useQuery({ queryKey: ['lexo-game', 'balloon', session, gameSourceParam() ?? 'system'], queryFn: () => lexoGamesApi.pool(TOTAL + 8), staleTime: Infinity, gcTime: 0 });
  const [idx, setIdx] = useState(0);
  const [burst, setBurst] = useState<string[]>([]);
  const [won, setWon] = useState(false);
  const [firstTry, setFirstTry] = useState(0);

  const rounds = useMemo(() => {
    const pool = q.data ?? [];
    if (pool.length < 4) return [];
    return pool.slice(0, TOTAL).map((w) => {
      const others = shuffle(pool.filter((x) => x.id !== w.id)).slice(0, 3).map((x) => x.definition);
      return { id: w.id, word: w.word, definition: w.definition, options: shuffle([...others, w.definition]) };
    });
  }, [q.data]);
  const round = rounds[idx];
  const done = rounds.length > 0 && idx >= rounds.length;
  const lost = burst.length >= 2 && !won;

  const pop = (opt: string) => {
    if (!round || won || lost || burst.includes(opt)) return;
    if (opt === round.definition) { setWon(true); if (burst.length === 0) setFirstTry((n) => n + 1); }
    else setBurst((b) => [...b, opt]);
  };
  const next = () => { setIdx((i) => i + 1); setBurst([]); setWon(false); };
  const again = () => { setIdx(0); setBurst([]); setWon(false); setFirstTry(0); setSession((s) => s + 1); };

  return (
    <GameFrame g={g} emoji="🎈" title={g.balloonName} loading={q.isLoading} error={q.isError} empty={!q.isLoading && rounds.length === 0}>
      {!done && round ? (
        <View style={{ gap: spacing.md }}>
          <PromptCard>
            <Text style={{ fontSize: 11, fontWeight: '700', color: c.textMuted, letterSpacing: 1 }}>{g.round} {idx + 1}/{rounds.length}</Text>
            <AnimatedMascot who="lexa" pose={won ? 'mutlu' : lost ? 'saskin' : 'dusunuyor'} size={80} anim={won ? 'bounce' : lost ? 'shake' : 'idle'} trigger={`${idx}-${won}-${lost}`} />
            <Text style={{ fontSize: 30, fontWeight: '800', color: c.text }}>{round.word}</Text>
            <Text style={{ fontSize: 12, color: c.textMuted, marginTop: 2 }}>{g.balloonHint}</Text>
          </PromptCard>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
            {round.options.map((opt, i) => (
              <Balloon key={`${idx}-${opt}`} text={opt} color={COLORS[i % 4]} burst={burst.includes(opt)} reveal={(won || lost) && opt === round.definition} onPress={() => pop(opt)} />
            ))}
          </View>
          {(won || lost) ? (
            <View style={{ gap: spacing.sm }}>
              <Text style={{ textAlign: 'center', fontWeight: '700', color: won ? '#3B6D11' : '#DC2626' }}>{won ? g.correct : g.wrong}</Text>
              <BigButton label={idx + 1 >= rounds.length ? g.finish : g.next} color="#E11D48" onPress={next} />
            </View>
          ) : null}
        </View>
      ) : (
        <ResultCard g={g} emoji="🎈" title={g.balloonDone} lines={[g.score.replace('{c}', String(firstTry)).replace('{t}', String(rounds.length))]} color="#E11D48" onAgain={again} game="balloon" score={firstTry} total={rounds.length} />
      )}
    </GameFrame>
  );
}

export default withSource(BalloonScreen);
