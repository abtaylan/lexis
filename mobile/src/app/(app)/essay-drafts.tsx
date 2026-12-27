// src/app/(app)/essay-drafts.tsx — Taslaklarım.
import React, { useCallback } from 'react';
import { Alert, Pressable, Text, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { essayApi } from '@/api/essay';
import { useThemeColors } from '@/hooks/useThemeColors';
import { spacing } from '@/constants/theme';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { Card } from '@/components/ui/Card';
import { Heading, Loading, LoadError, Note, useEssayT } from '@/components/essay/common';
import { fill } from '@/i18n/essayStrings';

export default function EssayDraftsScreen() {
  const t = useEssayT();
  const c = useThemeColors();
  const q = useQuery({ queryKey: ['essay-drafts'], queryFn: essayApi.drafts });
  const templates = useQuery({ queryKey: ['essay-templates'], queryFn: essayApi.templates });
  const refetch = q.refetch;
  useFocusEffect(useCallback(() => { refetch(); }, [refetch]));

  const remove = (id: string) =>
    Alert.alert(t.delConfirm, undefined, [
      { text: t.cancel, style: 'cancel' },
      { text: t.del, style: 'destructive', onPress: () => { essayApi.deleteDraft(id).then(() => refetch()).catch(() => Alert.alert(t.saveError)); } },
    ]);

  return (
    <ScreenContainer>
      <Heading title={t.myDrafts} />
      {q.isLoading ? (
        <Loading />
      ) : q.isError ? (
        <LoadError onRetry={() => refetch()} />
      ) : !q.data?.length ? (
        <Note text={t.noDrafts} />
      ) : (
        <View style={{ gap: spacing.sm }}>
          {q.data.map((d) => {
            const target = templates.data?.find((x) => x.slug === d.template_slug)?.word_target;
            return (
              <Card key={d.id} style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
                <Pressable
                  accessibilityRole="button"
                  style={{ flex: 1 }}
                  onPress={() => router.push({ pathname: '/(app)/essay-write', params: { template: d.template_slug ?? '', draft: d.id, n: String(Date.now()) } })}
                >
                  <Text style={{ color: c.text, fontSize: 15, fontWeight: '700' }}>{d.title || t.untitled}</Text>
                  <Text style={{ color: c.textMuted, fontSize: 12, marginTop: 2 }}>
                    {new Date(d.updated_at).toLocaleDateString()}{target ? ` · ${fill(t.wordsN, { n: d.word_count, t: target })}` : ''}
                  </Text>
                </Pressable>
                <Pressable accessibilityRole="button" accessibilityLabel={t.del} onPress={() => remove(d.id)} style={{ minWidth: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center' }}>
                  <Text style={{ color: c.danger, fontSize: 13, fontWeight: '700' }}>{t.del}</Text>
                </Pressable>
              </Card>
            );
          })}
        </View>
      )}
    </ScreenContainer>
  );
}
