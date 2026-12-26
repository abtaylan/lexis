// src/components/lexo/SourcePicker.tsx — A1 "Her Sete Her Oyun": Lexo oyunlarının kelime kaynağı seçici. Web: web/src/components/lexo/SourcePicker.tsx.
import React, { useEffect } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { useLocale } from '@/i18n';
import { gameSourceT } from '@/i18n/gameSourceStrings';
import { wordSetsApi } from '@/api/wordSets';
import { useThemeColors } from '@/hooks/useThemeColors';
import { useIsKidMode } from '@/store/kidMode';
import { setGameSource, useGameSource, type GameSource } from '@/store/gameSource';
import { radius, spacing } from '@/constants/theme';

const MIN_CARDS = 4;

export function sourceKey(s: GameSource): string {
  return s.kind === 'set' ? `set:${s.id}` : s.kind;
}

/** Kaynak değişince oyun ekranını baştan kurar (sekme düzeninde ekranlar açık kaldığı için gerekli). */
export function withSource(Screen: React.ComponentType) {
  return function SourcedGame() {
    const source = useGameSource();
    return <Screen key={sourceKey(source)} />;
  };
}

/** Oyun başlığının altında: Sistem dışı kaynak seçiliyse adını gösterir. */
export function SourceBadge() {
  const source = useGameSource();
  const { locale } = useLocale();
  const t = gameSourceT(locale);
  const c = useThemeColors();
  if (source.kind === 'system') return null;
  return (
    <Text style={{ color: c.textMuted, fontSize: 12, fontWeight: '700', marginTop: -spacing.sm, marginBottom: spacing.md }}>
      📚 {source.kind === 'set' ? source.name : t.weak}
    </Text>
  );
}

export function SourcePicker({ systemHint }: { systemHint?: string } = {}) {
  const router = useRouter();
  const source = useGameSource();
  const { locale } = useLocale();
  const t = gameSourceT(locale);
  const c = useThemeColors();
  const kid = useIsKidMode();
  const [picking, setPicking] = React.useState(false);
  const list = useQuery({ queryKey: ['ws-list'], queryFn: wordSetsApi.list });
  const sets = list.data?.sets ?? [];

  // Seçili set silinmişse (ya da başka hesaba geçildiyse) Sistem'e dön; adı değiştiyse güncelle.
  useEffect(() => {
    if (!list.data || source.kind !== 'set') return;
    const found = list.data.sets.find((x) => x.id === source.id);
    if (!found || found.count < MIN_CARDS) setGameSource({ kind: 'system' });
    else if (found.name !== source.name) setGameSource({ kind: 'set', id: found.id, name: found.name });
  }, [list.data, source]);

  const showSets = picking || source.kind === 'set';
  const chip = (label: string, on: boolean, onPress: () => void, disabled?: boolean) => (
    <Pressable key={label} accessibilityRole="button" accessibilityState={{ selected: on, disabled }} disabled={disabled} onPress={onPress}
      style={{ paddingVertical: 8, paddingHorizontal: 14, borderRadius: radius.full, borderWidth: 1.5, opacity: disabled ? 0.45 : 1,
        borderColor: on ? (kid ? '#FF8A3D' : c.primary) : c.border, backgroundColor: on ? (kid ? '#FF8A3D' : c.primary) : c.surface }}>
      <Text style={{ color: on ? '#FFFFFF' : c.text, fontWeight: '700', fontSize: 13 }}>{label}</Text>
    </Pressable>
  );
  const hint = source.kind === 'system' ? (systemHint ?? t.systemHint) : source.kind === 'weak' ? t.weakHint : source.name;

  return (
    <View style={{ marginBottom: spacing.md }}>
      <Text style={{ color: c.textMuted, fontSize: 11, fontWeight: '800', marginBottom: spacing.sm }}>📚 {t.title}</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
        {chip(t.system, source.kind === 'system' && !picking, () => { setPicking(false); setGameSource({ kind: 'system' }); })}
        {chip(kid ? t.kidSets : t.sets, showSets, () => setPicking(true))}
        {chip(t.weak, source.kind === 'weak' && !picking, () => { setPicking(false); setGameSource({ kind: 'weak' }); })}
      </View>
      {showSets ? (
        <View style={{ marginTop: spacing.sm, gap: spacing.sm }}>
          {list.data && sets.length === 0 ? <Text style={{ color: c.textMuted, fontSize: 12 }}>{t.noSets}</Text> : null}
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
            {sets.map((x) => chip(`${x.name} · ${t.cardsN.replace('{n}', String(x.count))}`, source.kind === 'set' && source.id === x.id,
              () => { setPicking(false); setGameSource({ kind: 'set', id: x.id, name: x.name }); }, x.count < MIN_CARDS))}
            {chip(`+ ${t.newSet}`, false, () => router.push('/(app)/word-sets' as never))}
          </View>
          {sets.some((x) => x.count < MIN_CARDS) ? <Text style={{ color: c.textMuted, fontSize: 11 }}>{t.needMore}</Text> : null}
        </View>
      ) : (
        <Text style={{ color: c.textMuted, fontSize: 11, marginTop: 6 }}>{hint}</Text>
      )}
    </View>
  );
}
