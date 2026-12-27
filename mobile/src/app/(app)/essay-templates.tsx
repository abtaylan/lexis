// src/app/(app)/essay-templates.tsx — Taslak seçimi (tasarım D2).
import React, { useState } from 'react';
import { Text, View } from 'react-native';
import { router } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { essayApi } from '@/api/essay';
import { useThemeColors } from '@/hooks/useThemeColors';
import { radius, spacing } from '@/constants/theme';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Chip, Heading, Loading, LoadError, Note, useEssayT } from '@/components/essay/common';
import { CATEGORY_COLORS, TRACK_CATEGORY, categoryColor } from '@/lib/essayTypes';

export default function EssayTemplatesScreen() {
  const t = useEssayT();
  const c = useThemeColors();
  const [track, setTrack] = useState<string | null>(null);
  const tracks = useQuery({ queryKey: ['essay-tracks'], queryFn: essayApi.tracks });
  const q = useQuery({ queryKey: ['essay-templates'], queryFn: essayApi.templates });
  const list = (q.data ?? []).filter((x) => !track || x.track_slug === track);

  return (
    <ScreenContainer>
      <Heading title={t.templates} />
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
        <Chip label={t.all} active={!track} bg="#E4E9FF" ink="#1E2F8A" onPress={() => setTrack(null)} />
        {(tracks.data?.tracks ?? []).map((tr) => {
          const k = CATEGORY_COLORS[TRACK_CATEGORY[tr.slug] ?? 'transition'];
          return <Chip key={tr.slug} label={tr.name_tr} active={track === tr.slug} bg={k.bg} ink={k.ink} onPress={() => setTrack(tr.slug)} />;
        })}
      </View>
      {q.isLoading ? (
        <Loading />
      ) : q.isError ? (
        <LoadError onRetry={() => q.refetch()} />
      ) : !list.length ? (
        <Note text={t.soon} />
      ) : (
        <View style={{ marginTop: spacing.lg, gap: spacing.md }}>
          {list.map((tpl) => (
            <Card key={tpl.id} style={{ gap: spacing.sm }}>
              <Text style={{ color: c.text, fontSize: 16, fontWeight: '800' }}>{tpl.title_tr}</Text>
              <Text style={{ color: c.textSecondary, fontSize: 13, lineHeight: 19 }}>{tpl.description_tr}</Text>
              {tpl.blocks.map((b) => {
                const k = categoryColor(b.color);
                return (
                  <View key={b.key} style={{ borderRadius: radius.md, paddingVertical: 6, paddingHorizontal: spacing.md, backgroundColor: k.bg }}>
                    <Text style={{ color: k.ink, fontSize: 13, fontWeight: '700' }}>{b.name_tr}</Text>
                  </View>
                );
              })}
              <Button title={t.startTemplate} onPress={() => router.push({ pathname: '/(app)/essay-write', params: { template: tpl.slug, n: String(Date.now()) } })} />
            </Card>
          ))}
        </View>
      )}
    </ScreenContainer>
  );
}
