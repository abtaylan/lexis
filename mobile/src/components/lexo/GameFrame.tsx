// src/components/lexo/GameFrame.tsx — Lexo & Lexa oyunları için ortak çerçeve, buton ve sonuç kartı.
import React from 'react';
import { ActivityIndicator, Pressable, Text, View, type ViewStyle } from 'react-native';
import { useRouter } from 'expo-router';
import { useThemeColors } from '@/hooks/useThemeColors';
import { radius, spacing } from '@/constants/theme';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { ScreenNavBar } from '@/components/ui/ScreenNavBar';
import { Card } from '@/components/ui/Card';
import { AnimatedMascot } from '@/components/lexo/AnimatedMascot';
import { LexoLexaMascot } from '@/components/LexoLexaMascot';

type G = Record<string, string>;

export function GameFrame({ g, emoji, title, loading, error, empty, emptyText, children }: {
  g: G; emoji: string; title: string; loading?: boolean; error?: boolean; empty?: boolean; emptyText?: string; children?: React.ReactNode;
}) {
  const c = useThemeColors();
  return (
    <ScreenContainer>
      <ScreenNavBar />
      <Text style={{ color: c.text, fontSize: 20, fontWeight: '800', marginBottom: spacing.md }}>{emoji} {title}</Text>
      {loading ? <ActivityIndicator color={c.primary} style={{ marginTop: spacing.xxl }} /> : null}
      {error ? <Text style={{ color: c.danger }}>{g.error}</Text> : null}
      {!loading && !error && empty ? (
        <View style={{ alignItems: 'center', marginTop: spacing.xl }}>
          <LexoLexaMascot who="lexo" pose="uykulu" size={110} />
          <Text style={{ color: c.textMuted, textAlign: 'center', marginTop: spacing.md }}>{emptyText ?? g.empty}</Text>
        </View>
      ) : null}
      {!loading && !error && !empty ? children : null}
    </ScreenContainer>
  );
}

export function BigButton({ label, color, onPress, disabled, style }: { label: string; color: string; onPress: () => void; disabled?: boolean; style?: ViewStyle }) {
  return (
    <Pressable onPress={onPress} disabled={disabled} style={[{ backgroundColor: color, borderRadius: radius.lg, paddingVertical: 14, alignItems: 'center', opacity: disabled ? 0.4 : 1 }, style]}>
      <Text style={{ color: '#FFFFFF', fontWeight: '800' }}>{label}</Text>
    </Pressable>
  );
}

export function ResultCard({ g, emoji, title, lines, color, onAgain }: { g: G; emoji: string; title: string; lines: string[]; color: string; onAgain: () => void }) {
  const c = useThemeColors();
  const router = useRouter();
  return (
    <Card style={{ alignItems: 'center', gap: spacing.sm }}>
      <Text style={{ fontSize: 52 }}>{emoji}</Text>
      <View style={{ flexDirection: 'row' }}>
        <AnimatedMascot who="lexo" pose="mutlu" size={80} anim="bounce" trigger="r1" />
        <AnimatedMascot who="lexa" pose="mutlu" size={80} anim="bounce" trigger="r2" />
      </View>
      <Text style={{ fontSize: 22, fontWeight: '800', color: c.text, textAlign: 'center' }}>{title}</Text>
      {lines.map((l, i) => <Text key={i} style={{ color: c.textMuted }}>{l}</Text>)}
      <BigButton label={g.again} color={color} onPress={onAgain} style={{ alignSelf: 'stretch', marginTop: spacing.sm }} />
      <Pressable onPress={() => router.replace('/(app)/lexo-games' as never)}><Text style={{ color: c.textMuted, paddingVertical: 6 }}>{g.back}</Text></Pressable>
    </Card>
  );
}

/** Tur başlığı kartı (tur numarası + maskot + büyük kelime/ipucu). */
export function PromptCard({ children }: { children: React.ReactNode }) {
  return <Card style={{ alignItems: 'center' }}>{children}</Card>;
}
