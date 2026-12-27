// src/app/(app)/essay-home.tsx — Yazma Atölyesi ana ekranı (tasarım D1).
import React, { useCallback, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { essayApi } from '@/api/essay';
import { useThemeColors } from '@/hooks/useThemeColors';
import { radius, spacing } from '@/constants/theme';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { Card } from '@/components/ui/Card';
import { Heading, Loading, LoadError, Note, useEssayT } from '@/components/essay/common';
import { fill } from '@/i18n/essayStrings';
import { CATEGORY_COLORS, TRACK_CATEGORY, type EssayLessonSummary } from '@/lib/essayTypes';

export default function EssayHomeScreen() {
  const t = useEssayT();
  const c = useThemeColors();
  const [openTrack, setOpenTrack] = useState<string | null>(null);
  const tracks = useQuery({ queryKey: ['essay-tracks'], queryFn: essayApi.tracks });
  const lessons = useQuery({ queryKey: ['essay-lessons'], queryFn: () => essayApi.lessons(), enabled: !!tracks.data?.available });

  const refetchTracks = tracks.refetch;
  const refetchLessons = lessons.refetch;
  const available = !!tracks.data?.available;
  useFocusEffect(
    useCallback(() => {
      refetchTracks();
      if (available) refetchLessons();
    }, [available, refetchTracks, refetchLessons]),
  );

  const openLesson = (slug: string) => router.push({ pathname: '/(app)/essay-lesson', params: { slug } });
  const next: EssayLessonSummary | undefined = lessons.data?.find((l) => l.slug === tracks.data?.continue_lesson_slug);

  return (
    <ScreenContainer>
      <Heading title={t.title} subtitle={t.subtitle} />
      {tracks.isLoading ? (
        <Loading />
      ) : tracks.isError ? (
        <LoadError onRetry={() => tracks.refetch()} />
      ) : !available ? (
        <Note text={t.soon} />
      ) : (
        <View style={{ gap: spacing.md }}>
          {next ? (
            <Pressable accessibilityRole="button" onPress={() => openLesson(next.slug)}>
              <View style={{ borderRadius: radius.lg, padding: spacing.lg, backgroundColor: '#3B5BDB' }}>
                <Text style={{ color: '#FFFFFF', fontSize: 12, fontWeight: '800' }}>{t.continueLesson}</Text>
                <Text style={{ color: '#FFFFFF', fontSize: 17, fontWeight: '800', marginTop: 4 }}>{next.title_tr}</Text>
                <View style={{ height: 6, borderRadius: 3, marginTop: spacing.md, backgroundColor: 'rgba(255,255,255,0.3)' }}>
                  <View style={{ height: 6, borderRadius: 3, width: `${(next.step / 4) * 100}%`, backgroundColor: '#FFFFFF' }} />
                </View>
              </View>
            </Pressable>
          ) : null}

          {(tracks.data?.tracks ?? []).map((track) => {
            const k = CATEGORY_COLORS[TRACK_CATEGORY[track.slug] ?? 'transition'];
            const open = openTrack === track.slug;
            const list = (lessons.data ?? []).filter((l) => l.track_slug === track.slug).sort((a, b) => a.sort_order - b.sort_order);
            return (
              <View key={track.id}>
                <Pressable accessibilityRole="button" accessibilityState={{ expanded: open }} onPress={() => setOpenTrack(open ? null : track.slug)}>
                  <View style={{ borderRadius: radius.lg, padding: spacing.lg, backgroundColor: k.bg }}>
                    <Text style={{ color: k.ink, fontSize: 16, fontWeight: '800' }}>{track.name_tr}</Text>
                    <Text style={{ color: k.ink, fontSize: 13, marginTop: 4 }}>
                      {track.lesson_count ? fill(t.lessonsN, { done: track.completed_count, n: track.lesson_count }) : t.noLessons}
                    </Text>
                  </View>
                </Pressable>
                {open && lessons.isLoading ? <Loading /> : null}
                {open
                  ? list.map((l) => (
                      <Pressable key={l.id} accessibilityRole="button" onPress={() => openLesson(l.slug)} style={{ marginTop: spacing.sm }}>
                        <Card style={{ paddingVertical: spacing.md, borderLeftWidth: 4, borderLeftColor: k.line }}>
                          <Text style={{ fontSize: 15, fontWeight: '700', color: c.text }}>
                            {l.completed ? '✓ ' : ''}{l.title_tr}
                          </Text>
                          <Text style={{ fontSize: 13, marginTop: 2, color: c.textSecondary }}>{l.summary_tr}</Text>
                        </Card>
                      </Pressable>
                    ))
                  : null}
              </View>
            );
          })}

          {([
            [t.templates, '/(app)/essay-templates'],
            [t.phraseLib, '/(app)/essay-phrases'],
            [t.myDrafts, '/(app)/essay-drafts'],
          ] as const).map(([label, route]) => (
            <Pressable key={route} accessibilityRole="button" onPress={() => router.push(route as never)}>
              <Card style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: spacing.md }}>
                <Text style={{ color: c.text, fontSize: 15, fontWeight: '700' }}>{label}</Text>
                <Text style={{ color: c.textMuted, fontSize: 15 }}>›</Text>
              </Card>
            </Pressable>
          ))}
        </View>
      )}
    </ScreenContainer>
  );
}
