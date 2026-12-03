// src/app/(app)/lexo-games.tsx — Lexo & Lexa oyunları ana ekranı (4 Aralık 2026).
// Kompakt kart ızgarası, bölümlere ayrılmış (kelime / hız / cümle-hikâye).
// Oyun listesi `GAMES` (@/api/lexoGames) içinden gelir.
import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useLocale } from '@/i18n';
import { useThemeColors } from '@/hooks/useThemeColors';
import { radius, spacing } from '@/constants/theme';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { ScreenNavBar } from '@/components/ui/ScreenNavBar';
import { AnimatedMascot } from '@/components/lexo/AnimatedMascot';
import { LexoLexaMascot } from '@/components/LexoLexaMascot';
import { GAMES, gamesT, type GameSection } from '@/api/lexoGames';

const SECTIONS: { id: GameSection; key: string; icon: string }[] = [
  { id: 'words', key: 'secWords', icon: '🔤' },
  { id: 'speed', key: 'secSpeed', icon: '⚡' },
  { id: 'story', key: 'secStory', icon: '📚' },
];

export default function LexoGamesHub() {
  const router = useRouter();
  const { locale } = useLocale();
  const g = gamesT(locale);
  const c = useThemeColors();
  return (
    <ScreenContainer>
      <ScreenNavBar />
      <View style={{ alignItems: 'center', marginBottom: spacing.md }}>
        <View style={{ flexDirection: 'row' }}>
          <AnimatedMascot who="lexo" pose="merhaba" size={60} anim="idle" />
          <AnimatedMascot who="lexa" pose="mutlu" size={60} anim="idle" />
        </View>
        <Text style={{ color: c.text, fontSize: 21, fontWeight: '800', marginTop: 4 }}>{g.hubTitle}</Text>
        <Text style={{ color: c.textMuted, fontSize: 12, marginTop: 2, textAlign: 'center' }}>{g.hubSub}</Text>
      </View>
      {SECTIONS.map((sec) => (
        <View key={sec.id} style={{ marginBottom: spacing.md }}>
          <Text style={{ color: c.textMuted, fontSize: 11, fontWeight: '800', letterSpacing: 1, marginBottom: spacing.sm }}>{sec.icon} {g[sec.key].toUpperCase()}</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
            {GAMES.filter((x) => x.section === sec.id).map((x) => (
              <Pressable key={x.id} disabled={x.soon} onPress={() => router.push(x.route as never)}
                style={{ width: '48.5%', backgroundColor: x.from, borderRadius: radius.lg, padding: spacing.md, opacity: x.soon ? 0.55 : 1 }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <LexoLexaMascot who={x.who} pose={x.pose} size={40} />
                  <Text style={{ fontSize: 22 }}>{x.emoji}</Text>
                </View>
                <Text style={{ color: '#FFFFFF', fontSize: 14, fontWeight: '800', marginTop: 6 }}>{g[x.name]}</Text>
                <Text numberOfLines={2} style={{ color: 'rgba(255,255,255,0.85)', fontSize: 11, marginTop: 2, minHeight: 28 }}>{g[x.desc]}</Text>
                <View style={{ alignSelf: 'flex-start', backgroundColor: '#FFFFFF', borderRadius: radius.full, paddingHorizontal: 10, paddingVertical: 3, marginTop: 6 }}>
                  <Text style={{ color: '#2D2A6E', fontWeight: '800', fontSize: 11 }}>{x.soon ? g.soon : `${g.play} ▶`}</Text>
                </View>
              </Pressable>
            ))}
          </View>
        </View>
      ))}
    </ScreenContainer>
  );
}
