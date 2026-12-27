// components/essay/common.tsx — Yazma Atölyesi ekranlarının ortak parçaları.
import React from 'react';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';
import { useLocale } from '@/i18n';
import { essayT } from '@/i18n/essayStrings';
import { useThemeColors } from '@/hooks/useThemeColors';
import { spacing } from '@/constants/theme';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { categoryColor, type EssayPhrase } from '@/lib/essayTypes';
import { findPhrases } from '@/lib/essayCheck';

export function useEssayT() {
  const { uiLocale } = useLocale();
  return essayT(uiLocale);
}

export function Heading({ title, subtitle }: { title: string; subtitle?: string }) {
  const c = useThemeColors();
  return (
    <View style={{ marginBottom: spacing.md }}>
      <Text accessibilityRole="header" style={{ fontSize: 20, fontWeight: '800', color: c.text }}>{title}</Text>
      {subtitle ? <Text style={{ fontSize: 14, lineHeight: 20, marginTop: spacing.xs, color: c.textSecondary }}>{subtitle}</Text> : null}
    </View>
  );
}

export function Loading() {
  const c = useThemeColors();
  return (
    <View style={{ marginTop: spacing.xxl, alignItems: 'center' }}>
      <ActivityIndicator color={c.primary} />
    </View>
  );
}

export function Note({ text }: { text: string }) {
  const c = useThemeColors();
  return (
    <Card style={{ marginTop: spacing.md }}>
      <Text style={{ color: c.textMuted, fontSize: 14, lineHeight: 20 }}>{text}</Text>
    </Card>
  );
}

export function LoadError({ onRetry }: { onRetry: () => void }) {
  const t = useEssayT();
  return (
    <View style={{ marginTop: spacing.lg, gap: spacing.sm }}>
      <Note text={t.error} />
      <Button title={t.retry} variant="secondary" onPress={onRetry} />
    </View>
  );
}

export function Chip({ label, active, onPress, bg, ink }: { label: string; active?: boolean; onPress?: () => void; bg: string; ink: string }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: !!active }}
      style={{ minHeight: 44, justifyContent: 'center', paddingHorizontal: 14, borderRadius: 999, backgroundColor: bg, borderWidth: 2, borderColor: active ? ink : 'transparent' }}
    >
      <Text style={{ color: ink, fontWeight: active ? '800' : '600', fontSize: 13 }}>{label}</Text>
    </Pressable>
  );
}

/** Metindeki kalıpları kendi renginde vurgular. */
export function PhraseText({ text, phrases, color }: { text: string; phrases: EssayPhrase[]; color: string }) {
  const parts: React.ReactNode[] = [];
  let last = 0;
  findPhrases(text, phrases).forEach((m, i) => {
    if (m.start > last) parts.push(text.slice(last, m.start));
    const k = categoryColor(m.category);
    parts.push(
      <Text key={i} style={{ backgroundColor: k.bg, color: k.ink, fontWeight: '700' }}>
        {text.slice(m.start, m.end)}
      </Text>,
    );
    last = m.end;
  });
  parts.push(text.slice(last));
  return <Text style={{ fontSize: 15, lineHeight: 23, color }}>{parts}</Text>;
}

function inline(s: string) {
  return s.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g).map((p, i) => {
    if (p.startsWith('**')) return <Text key={i} style={{ fontWeight: '800' }}>{p.slice(2, -2)}</Text>;
    if (p.length > 2 && p.startsWith('*') && p.endsWith('*')) return <Text key={i} style={{ fontStyle: 'italic' }}>{p.slice(1, -1)}</Text>;
    return p;
  });
}

/** Ders metinleri için küçük markdown: paragraf, liste, kalın, italik. */
export function MiniMarkdown({ source, color }: { source: string; color: string }) {
  return (
    <View style={{ gap: 6 }}>
      {source.split('\n').filter((l) => l.trim()).map((line, i) => {
        const li = line.match(/^\s*(-|\d+\.)\s+(.*)$/);
        const style = { fontSize: 15, lineHeight: 23, color };
        return li ? (
          <View key={i} style={{ flexDirection: 'row', gap: 8 }}>
            <Text style={style}>{li[1] === '-' ? '•' : li[1]}</Text>
            <Text style={[style, { flex: 1 }]}>{inline(li[2])}</Text>
          </View>
        ) : (
          <Text key={i} style={style}>{inline(line)}</Text>
        );
      })}
    </View>
  );
}
