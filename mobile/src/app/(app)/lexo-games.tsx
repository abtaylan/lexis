// src/app/(app)/lexo-games.tsx — Lexo & Lexa oyunları ana ekranı (3 Aralık 2026):
// Hazine Avı + Lexa'nın Mutfağı. Kelimeler yayındaki bölümlerden gelir.
import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useLocale } from '@/i18n';
import { useThemeColors } from '@/hooks/useThemeColors';
import { radius, spacing } from '@/constants/theme';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { ScreenNavBar } from '@/components/ui/ScreenNavBar';
import { AnimatedMascot } from '@/components/lexo/AnimatedMascot';
import { gamesT } from '@/api/lexoGames';

export default function LexoGamesHub() {
  const router = useRouter();
  const { locale } = useLocale();
  const g = gamesT(locale);
  const c = useThemeColors();
  const cards = [
    { route: '/(app)/lexo-treasure', title: g.treasureName, desc: g.treasureDesc, who: 'lexo' as const, pose: 'merhaba' as const, bg: '#534AB7', emoji: '💎' },
    { route: '/(app)/lexo-kitchen', title: g.kitchenName, desc: g.kitchenDesc, who: 'lexa' as const, pose: 'mutlu' as const, bg: '#1F8C80', emoji: '🍲' },
  ];
  return (
    <ScreenContainer>
      <ScreenNavBar />
      <View style={{ alignItems: 'center', marginBottom: spacing.lg }}>
        <View style={{ flexDirection: 'row' }}>
          <AnimatedMascot who="lexo" pose="merhaba" size={72} anim="idle" />
          <AnimatedMascot who="lexa" pose="mutlu" size={72} anim="idle" />
        </View>
        <Text style={{ color: c.text, fontSize: 22, fontWeight: '800', marginTop: spacing.sm }}>{g.hubTitle}</Text>
        <Text style={{ color: c.textMuted, fontSize: 12, marginTop: 2, textAlign: 'center' }}>{g.hubSub}</Text>
      </View>
      <View style={{ gap: spacing.md }}>
        {cards.map((card) => (
          <Pressable key={card.route} onPress={() => router.push(card.route as never)}
            style={{ backgroundColor: card.bg, borderRadius: radius.xl, padding: spacing.lg }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <AnimatedMascot who={card.who} pose={card.pose} size={64} anim="idle" />
              <Text style={{ fontSize: 30 }}>{card.emoji}</Text>
            </View>
            <Text style={{ color: '#FFFFFF', fontSize: 18, fontWeight: '800', marginTop: spacing.sm }}>{card.title}</Text>
            <Text style={{ color: 'rgba(255,255,255,0.85)', fontSize: 13, marginTop: 2 }}>{card.desc}</Text>
            <View style={{ alignSelf: 'flex-start', marginTop: spacing.md, backgroundColor: '#FFFFFF', borderRadius: radius.full, paddingHorizontal: spacing.md, paddingVertical: 6 }}>
              <Text style={{ color: '#2D2A6E', fontWeight: '800', fontSize: 13 }}>{g.play} ▶</Text>
            </View>
          </Pressable>
        ))}
      </View>
    </ScreenContainer>
  );
}
