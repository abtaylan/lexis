// src/app/(app)/lexo-games.tsx — Lexo & Lexa oyunları ana ekranı (4 Aralık 2026).
// Kompakt kart ızgarası, bölümlere ayrılmış (kelime / hız / cümle-hikâye).
// Oyun listesi `GAMES` (@/api/lexoGames) içinden gelir.
import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { useLocale } from '@/i18n';
import { useThemeColors } from '@/hooks/useThemeColors';
import { radius, spacing } from '@/constants/theme';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { BackBar } from '@/components/lexo/BackBar';
import { AnimatedMascot } from '@/components/lexo/AnimatedMascot';
import { LexoLexaMascot } from '@/components/LexoLexaMascot';
import { GAMES, gamesT, lexoGamesApi, type GameSection } from '@/api/lexoGames';
import { gameSourceT } from '@/i18n/gameSourceStrings';
import { SourcePicker } from '@/components/lexo/SourcePicker';
import { useGameSource } from '@/store/gameSource';

const SECTIONS: { id: GameSection; key: string; icon: string }[] = [
  { id: 'words', key: 'secWords', icon: '🔤' },
  { id: 'speed', key: 'secSpeed', icon: '⚡' },
  { id: 'story', key: 'secStory', icon: '📚' },
];

export default function LexoGamesHub() {
  const router = useRouter();
  const { locale } = useLocale();
  const g = gamesT(locale);
  const source = useGameSource();
  const t = gameSourceT(locale);
  const c = useThemeColors();
  const status = useQuery({ queryKey: ['lexo-game-status'], queryFn: () => lexoGamesApi.status(), staleTime: 30_000 });
  const streak = status.data?.streak ?? 0;
  const done = status.data?.daily_done ?? false;
  return (
    <ScreenContainer>
      <View style={{ alignItems: 'center', marginBottom: spacing.md }}>
        <View style={{ flexDirection: 'row' }}>
          <AnimatedMascot who="lexo" pose="merhaba" size={60} anim="idle" />
          <AnimatedMascot who="lexa" pose="mutlu" size={60} anim="idle" />
        </View>
        <Text style={{ color: c.text, fontSize: 21, fontWeight: '800', marginTop: 4 }}>{g.hubTitle}</Text>
        <Text style={{ color: c.textMuted, fontSize: 12, marginTop: 2, textAlign: 'center' }}>{g.hubSub}</Text>
      </View>
      <Pressable onPress={() => router.push('/(app)/lexo-daily' as never)}
        style={{ backgroundColor: '#EA580C', borderRadius: radius.lg, padding: spacing.md, flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginBottom: spacing.md }}>
        <Text style={{ fontSize: 34 }}>🔥</Text>
        <View style={{ flex: 1 }}>
          <Text style={{ color: '#FFFFFF', fontSize: 16, fontWeight: '800' }}>{g.dailyName}</Text>
          <Text style={{ color: 'rgba(255,255,255,0.9)', fontSize: 11 }}>{done ? g.todayDone : g.dailyDesc}</Text>
          {streak > 0 ? <Text style={{ color: '#FFFFFF', fontSize: 11, fontWeight: '800', marginTop: 2 }}>{g.streakDays.replace('{n}', String(streak))}</Text> : null}
        </View>
        <View style={{ backgroundColor: '#FFFFFF', borderRadius: radius.full, paddingHorizontal: 12, paddingVertical: 5 }}>
          <Text style={{ color: '#9A3412', fontWeight: '800', fontSize: 12 }}>{done ? '✓' : `${g.play} ▶`}</Text>
        </View>
      </Pressable>
      <SourcePicker />
      {SECTIONS.map((sec) => (
        <View key={sec.id} style={{ marginBottom: spacing.md }}>
          <Text style={{ color: c.textMuted, fontSize: 11, fontWeight: '800', letterSpacing: 1, marginBottom: spacing.sm }}>{sec.icon} {g[sec.key].toUpperCase()}</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
            {GAMES.filter((x) => x.section === sec.id).map((g0) => ({ ...g0, off: g0.id === 'story' && source.kind !== 'system' })).map((x) => (
              <Pressable key={x.id} disabled={x.soon || x.off} onPress={() => router.push(x.route as never)}
                style={{ width: '48.5%', backgroundColor: x.from, borderRadius: radius.lg, padding: spacing.md, opacity: x.soon || x.off ? 0.55 : 1 }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <LexoLexaMascot who={x.who} pose={x.pose} size={40} />
                  <Text style={{ fontSize: 22 }}>{x.emoji}</Text>
                </View>
                <Text style={{ color: '#FFFFFF', fontSize: 14, fontWeight: '800', marginTop: 6 }}>{g[x.name]}</Text>
                <Text numberOfLines={2} style={{ color: 'rgba(255,255,255,0.85)', fontSize: 11, marginTop: 2, minHeight: 28 }}>{g[x.desc]}</Text>
                <View style={{ alignSelf: 'flex-start', backgroundColor: '#FFFFFF', borderRadius: radius.full, paddingHorizontal: 10, paddingVertical: 3, marginTop: 6 }}>
                  <Text style={{ color: '#2D2A6E', fontWeight: '800', fontSize: 11 }}>{x.off ? t.storyOnly : x.soon ? g.soon : `${g.play} ▶`}</Text>
                </View>
              </Pressable>
            ))}
          </View>
        </View>
      ))}
      <BackBar fallback="/(app)/lexo-lexa-hub" />
    </ScreenContainer>
  );
}
