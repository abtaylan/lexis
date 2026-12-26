// src/components/lexo/GameFrame.tsx — Lexo & Lexa oyunları için ortak çerçeve, buton ve sonuç kartı.
import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, Text, View, type ViewStyle } from 'react-native';
import { useRouter } from 'expo-router';
import { useThemeColors } from '@/hooks/useThemeColors';
import { radius, spacing } from '@/constants/theme';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { BackBar } from '@/components/lexo/BackBar';
import { Card } from '@/components/ui/Card';
import { AnimatedMascot } from '@/components/lexo/AnimatedMascot';
import { LexoLexaMascot } from '@/components/LexoLexaMascot';
import { lexoGamesApi } from '@/api/lexoGames';
import { useLocale } from '@/i18n';
import { gameSourceT } from '@/i18n/gameSourceStrings';
import { SourceBadge } from '@/components/lexo/SourcePicker';
import { useGameSource } from '@/store/gameSource';

type G = Record<string, string>;

export function GameFrame({ g, emoji, title, loading, error, empty, emptyText, noSource, children }: {
  g: G; emoji: string; title: string; loading?: boolean; error?: boolean; empty?: boolean; emptyText?: string; noSource?: boolean; children?: React.ReactNode;
}) {
  const c = useThemeColors();
  const source = useGameSource();
  const { locale } = useLocale();
  const fallback = source.kind === 'system' ? g.empty : gameSourceT(locale).notEnough;
  return (
    <ScreenContainer>
      <Text style={{ color: c.text, fontSize: 20, fontWeight: '800', marginBottom: spacing.md }}>{emoji} {title}</Text>
      {noSource ? null : <SourceBadge />}
      {loading ? <ActivityIndicator color={c.primary} style={{ marginTop: spacing.xxl }} /> : null}
      {error ? <Text style={{ color: c.danger }}>{g.error}</Text> : null}
      {!loading && !error && empty ? (
        <View style={{ alignItems: 'center', marginTop: spacing.xl }}>
          <LexoLexaMascot who="lexo" pose="uykulu" size={110} />
          <Text style={{ color: c.textMuted, textAlign: 'center', marginTop: spacing.md }}>{emptyText ?? fallback}</Text>
        </View>
      ) : null}
      {!loading && !error && !empty ? children : null}
      <BackBar fallback="/(app)/lexo-games" />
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

/** Tur bitince bir kez sunucuya bildirir ve kazanılan XP'yi gösterir (günlük sınır sunucuda). */
export function RewardLine({ g, game, score, total }: { g: G; game: string; score: number; total: number }) {
  const c = useThemeColors();
  const [res, setRes] = useState<{ xp_gained: number; capped: boolean; new_badges?: string[] } | null>(null);
  const sent = useRef(false);
  useEffect(() => {
    if (sent.current || score <= 0) return;
    sent.current = true;
    lexoGamesApi.complete(game, score, total).then(setRes).catch(() => {});
  }, [game, score, total]);
  if (!res) return null;
  const badge = res.new_badges && res.new_badges.length > 0 ? <Text style={{ color: '#8B5CF6', fontWeight: '800' }}>🏅 {g.newBadge}</Text> : null;
  if (res.xp_gained > 0) return <><Text style={{ color: '#F59E0B', fontWeight: '800' }}>⭐ {g.xpGained.replace('{n}', String(res.xp_gained))}</Text>{badge}</>;
  if (badge) return badge;
  return res.capped ? <Text style={{ color: c.textMuted, fontSize: 12 }}>{g.xpCapped}</Text> : null;
}

export function ResultCard({ g, emoji, title, lines, color, onAgain, game, score, total }: { g: G; emoji: string; title: string; lines: string[]; color: string; onAgain: () => void; game?: string; score?: number; total?: number }) {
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
      {game && score !== undefined && total !== undefined ? <RewardLine g={g} game={game} score={score} total={total} /> : null}
      <BigButton label={g.again} color={color} onPress={onAgain} style={{ alignSelf: 'stretch', marginTop: spacing.sm }} />
    </Card>
  );
}

/** Tur başlığı kartı (tur numarası + maskot + büyük kelime/ipucu). */
export function PromptCard({ children }: { children: React.ReactNode }) {
  return <Card style={{ alignItems: 'center' }}>{children}</Card>;
}
