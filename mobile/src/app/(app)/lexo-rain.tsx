// src/app/(app)/lexo-rain.tsx — "Kelime Yağmuru": düşen kelimeler arasından anlama uyanı yakala.
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Easing, Pressable, Text, View } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { useLocale } from '@/i18n';
import { useThemeColors } from '@/hooks/useThemeColors';
import { radius, spacing } from '@/constants/theme';
import { gamesT, lexoGamesApi, shuffle } from '@/api/lexoGames';
import { GameFrame, ResultCard, BigButton, PromptCard } from '@/components/lexo/GameFrame';
import { AnimatedMascot } from '@/components/lexo/AnimatedMascot';
import { withSource } from '@/components/lexo/SourcePicker';
import { gameSourceParam } from '@/store/gameSource';

const LIVES = 3;
const COLS = [2, 27, 52, 74];
const FIELD_H = 360;

function Faller({ word, left, dur, delay, onTap, onEnd }: { word: string; left: number; dur: number; delay: number; onTap: () => void; onEnd: () => void }) {
  const y = useRef(new Animated.Value(-50)).current;
  useEffect(() => {
    const anim = Animated.timing(y, { toValue: FIELD_H, duration: dur * 1000, delay: delay * 1000, easing: Easing.linear, useNativeDriver: true });
    anim.start(({ finished }) => { if (finished) onEnd(); });
    return () => anim.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <Animated.View style={{ position: 'absolute', top: 0, left: `${left}%`, transform: [{ translateY: y }] }}>
      <Pressable onPress={onTap} style={{ backgroundColor: '#FFFFFF', borderColor: '#22D3EE', borderWidth: 2, borderRadius: radius.full, paddingHorizontal: 12, paddingVertical: 6 }}>
        <Text style={{ fontWeight: '800', color: '#111827', fontSize: 14 }}>{word}</Text>
      </Pressable>
    </Animated.View>
  );
}

function RainScreen() {
  const { locale } = useLocale();
  const g = gamesT(locale);
  const c = useThemeColors();
  const [session, setSession] = useState(0);
  const q = useQuery({ queryKey: ['lexo-game', 'rain', session, gameSourceParam() ?? 'system'], queryFn: () => lexoGamesApi.pool(30), staleTime: Infinity, gcTime: 0 });
  const pool = useMemo(() => q.data ?? [], [q.data]);
  const [phase, setPhase] = useState<'ready' | 'play' | 'over'>('ready');
  const [round, setRound] = useState(0);
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(LIVES);
  const [flash, setFlash] = useState<'ok' | 'bad' | null>(null);
  const handled = useRef(-1);

  const cur = useMemo(() => {
    if (pool.length < 4) return null;
    const target = pool[round % pool.length];
    const others = shuffle(pool.filter((x) => x.id !== target.id)).slice(0, 3);
    const cols = shuffle(COLS);
    const items = shuffle([target, ...others]).map((w, i) => ({ id: w.id, word: w.word, left: cols[i], dur: 7 + Math.random() * 3, delay: Math.random() * 1.2 }));
    return { target, items };
  }, [pool, round]);

  const lose = () => {
    if (handled.current === round) return;
    handled.current = round;
    setFlash('bad'); setTimeout(() => setFlash(null), 300);
    setLives((l) => { const n = l - 1; if (n <= 0) setPhase('over'); return n; });
    setRound((r) => r + 1);
  };
  const tap = (id: string) => {
    if (!cur || phase !== 'play' || handled.current === round) return;
    if (id === cur.target.id) {
      handled.current = round;
      setScore((s) => s + 1); setFlash('ok'); setTimeout(() => setFlash(null), 300);
      setRound((r) => r + 1);
    } else lose();
  };
  const start = () => { setScore(0); setLives(LIVES); setRound(0); handled.current = -1; setPhase('play'); };

  return (
    <GameFrame g={g} emoji="🌧️" title={g.rainName} loading={q.isLoading} error={q.isError} empty={!q.isLoading && pool.length < 4}>
      {phase === 'ready' ? (
        <PromptCard>
          <AnimatedMascot who="lexo" pose="bekliyor" size={100} anim="idle" />
          <Text style={{ fontSize: 18, fontWeight: '800', color: c.text, marginTop: spacing.sm }}>{g.ready}</Text>
          <Text style={{ color: c.textMuted, marginVertical: spacing.sm, textAlign: 'center' }}>{g.rainDesc}</Text>
          <BigButton label={`${g.start} ▶`} color="#0E7490" onPress={start} style={{ alignSelf: 'stretch' }} />
        </PromptCard>
      ) : null}
      {phase === 'play' && cur ? (
        <View style={{ gap: spacing.sm }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Text style={{ color: c.text, fontWeight: '800' }}>✅ {score}</Text>
            <Text style={{ fontSize: 15 }}>{'❤️'.repeat(lives)}</Text>
          </View>
          <View style={{ backgroundColor: flash === 'ok' ? '#16A34A' : flash === 'bad' ? '#DC2626' : '#0E7490', borderRadius: radius.lg, padding: spacing.sm }}>
            <Text style={{ color: '#FFFFFF', textAlign: 'center', fontWeight: '700', fontSize: 13 }}>{g.catchWord}: “{cur.target.definition}”</Text>
          </View>
          <View key={round} style={{ height: FIELD_H, overflow: 'hidden', borderRadius: radius.lg, borderWidth: 1, borderColor: '#A5F3FC', backgroundColor: '#ECFEFF' }}>
            {cur.items.map((it) => (
              <Faller key={it.id} word={it.word} left={it.left} dur={it.dur} delay={it.delay}
                onTap={() => tap(it.id)} onEnd={() => { if (it.id === cur.target.id) lose(); }} />
            ))}
          </View>
        </View>
      ) : null}
      {phase === 'over' ? (
        <ResultCard g={g} emoji="🌈" title={g.rainDone} lines={[`${g.gameOver} ✅ ${score}`]} color="#0E7490" onAgain={() => { setPhase('ready'); setSession((s) => s + 1); }} game="rain" score={Math.min(score, 15)} total={15} />
      ) : null}
    </GameFrame>
  );
}

export default withSource(RainScreen);
