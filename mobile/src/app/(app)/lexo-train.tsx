// src/app/(app)/lexo-train.tsx — "Hızlı Tren": 30 saniyede kelime + anlam doğru mu yanlış mı?
import React, { useEffect, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { useLocale } from '@/i18n';
import { useThemeColors } from '@/hooks/useThemeColors';
import { radius, spacing } from '@/constants/theme';
import { gamesT, lexoGamesApi, type PoolWord } from '@/api/lexoGames';
import { GameFrame, ResultCard, BigButton, PromptCard } from '@/components/lexo/GameFrame';
import { AnimatedMascot } from '@/components/lexo/AnimatedMascot';
import { withSource } from '@/components/lexo/SourcePicker';
import { gameSourceParam } from '@/store/gameSource';

const DURATION = 30;
interface CardT { word: string; shown: string; truth: boolean }

function makeCard(pool: PoolWord[]): CardT {
  const w = pool[Math.floor(Math.random() * pool.length)];
  if (Math.random() < 0.5) return { word: w.word, shown: w.definition, truth: true };
  const others = pool.filter((x) => x.id !== w.id);
  return { word: w.word, shown: others[Math.floor(Math.random() * others.length)].definition, truth: false };
}

function TrainScreen() {
  const { locale } = useLocale();
  const g = gamesT(locale);
  const c = useThemeColors();
  const [session, setSession] = useState(0);
  const q = useQuery({ queryKey: ['lexo-game', 'train', session, gameSourceParam() ?? 'system'], queryFn: () => lexoGamesApi.pool(30), staleTime: Infinity, gcTime: 0 });
  const pool = q.data ?? [];
  const [phase, setPhase] = useState<'ready' | 'play' | 'over'>('ready');
  const [left, setLeft] = useState(DURATION);
  const [card, setCard] = useState<CardT | null>(null);
  const [right, setRight] = useState(0);
  const [wrong, setWrong] = useState(0);
  const [streak, setStreak] = useState(0);
  const [best, setBest] = useState(0);
  const [flash, setFlash] = useState<'ok' | 'bad' | null>(null);

  const start = () => { setRight(0); setWrong(0); setStreak(0); setBest(0); setLeft(DURATION); setCard(makeCard(pool)); setPhase('play'); };
  useEffect(() => {
    if (phase !== 'play') return;
    const t = setInterval(() => setLeft((l) => l - 1), 1000);
    return () => clearInterval(t);
  }, [phase]);
  useEffect(() => { if (phase === 'play' && left <= 0) setPhase('over'); }, [left, phase]);

  const answer = (said: boolean) => {
    if (phase !== 'play' || !card) return;
    const ok = said === card.truth;
    setFlash(ok ? 'ok' : 'bad'); setTimeout(() => setFlash(null), 250);
    if (ok) { setRight((r) => r + 1); setStreak((s) => { const n = s + 1; setBest((b) => Math.max(b, n)); return n; }); }
    else { setWrong((w) => w + 1); setStreak(0); }
    setCard(makeCard(pool));
  };
  const pct = ((DURATION - left) / DURATION) * 100;

  return (
    <GameFrame g={g} emoji="🚂" title={g.trainName} loading={q.isLoading} error={q.isError} empty={!q.isLoading && pool.length < 4}>
      {phase === 'ready' ? (
        <PromptCard>
          <AnimatedMascot who="lexo" pose="merhaba" size={100} anim="idle" />
          <Text style={{ fontSize: 18, fontWeight: '800', color: c.text, marginTop: spacing.sm }}>{g.ready}</Text>
          <Text style={{ color: c.textMuted, marginVertical: spacing.sm, textAlign: 'center' }}>{g.trainDesc}</Text>
          <BigButton label={`${g.start} ▶`} color="#1D4ED8" onPress={start} style={{ alignSelf: 'stretch' }} />
        </PromptCard>
      ) : null}
      {phase === 'play' && card ? (
        <View style={{ gap: spacing.md }}>
          <View style={{ height: 30, borderRadius: 15, backgroundColor: c.border, overflow: 'hidden', justifyContent: 'center' }}>
            <View style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: `${pct}%`, backgroundColor: 'rgba(59,130,246,0.35)' }} />
            <Text style={{ position: 'absolute', left: `${Math.min(pct, 92)}%`, fontSize: 20 }}>🚂</Text>
          </View>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Text style={{ color: c.text, fontWeight: '800' }}>⏱ {left}{g.seconds}</Text>
            <Text style={{ color: c.text, fontWeight: '800' }}>✅ {right}</Text>
            <Text style={{ color: c.text, fontWeight: '800' }}>🔥 {streak}</Text>
          </View>
          <View style={{ borderRadius: radius.xl, borderWidth: 2, padding: spacing.lg, alignItems: 'center', backgroundColor: c.surface,
            borderColor: flash === 'ok' ? '#16A34A' : flash === 'bad' ? '#EF4444' : c.border }}>
            <Text style={{ fontSize: 30, fontWeight: '800', color: c.text }}>{card.word}</Text>
            <Text style={{ fontSize: 15, color: c.textSecondary, marginTop: spacing.sm, textAlign: 'center' }}>= {card.shown}</Text>
            <Text style={{ fontSize: 11, color: c.textMuted, marginTop: spacing.sm }}>{g.isMeaning}</Text>
          </View>
          <View style={{ flexDirection: 'row', gap: spacing.sm }}>
            <Pressable onPress={() => answer(false)} style={{ flex: 1, backgroundColor: '#EF4444', borderRadius: radius.lg, paddingVertical: 18, alignItems: 'center' }}>
              <Text style={{ color: '#FFFFFF', fontWeight: '800', fontSize: 16 }}>✗ {g.no}</Text>
            </Pressable>
            <Pressable onPress={() => answer(true)} style={{ flex: 1, backgroundColor: '#22C55E', borderRadius: radius.lg, paddingVertical: 18, alignItems: 'center' }}>
              <Text style={{ color: '#FFFFFF', fontWeight: '800', fontSize: 16 }}>✓ {g.yes}</Text>
            </Pressable>
          </View>
        </View>
      ) : null}
      {phase === 'over' ? (
        <ResultCard g={g} emoji="🚉" title={g.trainDone} lines={[`✅ ${right}  ·  ❌ ${wrong}`, `${g.best}: ${best}`]} color="#1D4ED8" onAgain={() => { setPhase('ready'); setSession((s) => s + 1); }} game="train" score={Math.min(right, 20)} total={20} />
      ) : null}
    </GameFrame>
  );
}

export default withSource(TrainScreen);
