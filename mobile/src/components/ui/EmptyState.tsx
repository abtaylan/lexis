import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useThemeColors } from '@/hooks/useThemeColors';
import { spacing } from '@/constants/theme';
import { LexoLexaMascot, type MascotPose, type MascotWho } from '@/components/LexoLexaMascot';

// Boş/hata ekranlarında Lexo & Lexa görünür. Kardeş seçimi başlığa göre sabittir
// (aynı ekran her seferinde aynı karakteri gösterir). mascot={false} ile kapatılır.
function pickWho(seed: string): MascotWho {
  let n = 0;
  for (let i = 0; i < seed.length; i++) n += seed.charCodeAt(i);
  return n % 2 === 0 ? 'lexo' : 'lexa';
}

export function EmptyState({ title, subtitle, mascot = true, pose = 'bekliyor' }: { title: string; subtitle?: string; mascot?: boolean; pose?: MascotPose }) {
  const c = useThemeColors();
  return (
    <View style={styles.wrap}>
      {mascot ? <LexoLexaMascot who={pickWho(title)} pose={pose} size={84} style={styles.mascot} /> : null}
      <Text style={[styles.title, { color: c.textSecondary }]}>{title}</Text>
      {subtitle ? <Text style={[styles.subtitle, { color: c.textMuted }]}>{subtitle}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { paddingVertical: spacing.xxl, alignItems: 'center', paddingHorizontal: spacing.lg },
  mascot: { marginBottom: spacing.sm },
  title: { fontSize: 14, fontWeight: '600', textAlign: 'center' },
  subtitle: { fontSize: 12, marginTop: 4, textAlign: 'center' },
});
