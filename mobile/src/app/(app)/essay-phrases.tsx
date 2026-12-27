// src/app/(app)/essay-phrases.tsx — Kalıp Kütüphanesi (tasarım D4).
import React, { useState } from 'react';
import { Text, View } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { essayApi } from '@/api/essay';
import { useThemeColors } from '@/hooks/useThemeColors';
import { spacing } from '@/constants/theme';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { Card } from '@/components/ui/Card';
import { Chip, Heading, Loading, LoadError, Note, useEssayT } from '@/components/essay/common';
import { CATEGORIES, categoryColor, type EssayCategory, type EssayFormality } from '@/lib/essayTypes';

const CAT_KEY = { opening: 'catOpening', transition: 'catTransition', counter: 'catCounter', recommend: 'catRecommend', conclusion: 'catConclusion' } as const;

export default function EssayPhrasesScreen() {
  const t = useEssayT();
  const c = useThemeColors();
  const [cat, setCat] = useState<EssayCategory>('opening');
  const [formality, setFormality] = useState<EssayFormality | null>(null);
  const q = useQuery({ queryKey: ['essay-phrases'], queryFn: essayApi.phrases });
  const list = (q.data ?? []).filter((p) => p.category === cat && (!formality || p.formality === formality));
  const k = categoryColor(cat);

  return (
    <ScreenContainer>
      <Heading title={t.phraseLib} />
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
        {CATEGORIES.map((x) => (
          <Chip key={x} label={t[CAT_KEY[x]]} active={cat === x} bg={categoryColor(x).bg} ink={categoryColor(x).ink} onPress={() => setCat(x)} />
        ))}
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: spacing.sm }}>
        {([[null, t.all], ['formal', t.formal], ['neutral', t.neutral], ['business', t.business]] as const).map(([v, label]) => (
          <Chip key={label} label={label} active={formality === v} bg="#E4E9FF" ink="#1E2F8A" onPress={() => setFormality(v)} />
        ))}
      </View>
      {q.isLoading ? (
        <Loading />
      ) : q.isError ? (
        <LoadError onRetry={() => q.refetch()} />
      ) : !list.length ? (
        <Note text={q.data?.length ? '—' : t.soon} />
      ) : (
        <View style={{ marginTop: spacing.lg, gap: spacing.sm }}>
          {list.map((p) => (
            <Card key={p.id} style={{ borderLeftWidth: 5, borderLeftColor: k.line, gap: 4 }}>
              <Text selectable style={{ color: c.text, fontSize: 16, fontWeight: '800' }}>{p.text}</Text>
              <Text style={{ color: c.textSecondary, fontSize: 14 }}>{p.meaning_tr}</Text>
              <Text selectable style={{ color: c.text, fontSize: 14, fontStyle: 'italic', lineHeight: 20 }}>{p.example}</Text>
              {p.tip_tr ? <Text style={{ color: c.textMuted, fontSize: 12, lineHeight: 18 }}>💡 {p.tip_tr}</Text> : null}
            </Card>
          ))}
        </View>
      )}
    </ScreenContainer>
  );
}
