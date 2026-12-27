// src/app/(app)/essay-home.tsx — Yazma Atölyesi ana ekranı (Hazırlık Yazma Yolu).
import React, { useCallback, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { essayApi } from '@/api/essay';
import { useThemeColors } from '@/hooks/useThemeColors';
import { radius, spacing } from '@/constants/theme';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { Card } from '@/components/ui/Card';
import { Loading, LoadError, Note, useEssayT } from '@/components/essay/common';
import { fill } from '@/i18n/essayStrings';
import { CATEGORY_COLORS, TRACK_CATEGORY, type EssayLessonSummary } from '@/lib/essayTypes';
import { STAGES, extraT, pathPosition, pathResume, pathT } from '@/lib/essayPath';
import { useLocale } from '@/i18n';

export default function EssayHomeScreen() {
  const t = useEssayT();
  const c = useThemeColors();
  const { uiLocale } = useLocale();
  const p = pathT(uiLocale);
  const x = extraT(uiLocale);
  const [trackSel, setTrack] = useState('exam');
  const [stageSel, setStage] = useState<string | null>(null);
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

  const openLesson = (slug: string, step?: number) =>
    router.push({ pathname: '/(app)/essay-lesson', params: { slug, step: step ? String(step) : '' } } as never);
  const all = lessons.data ?? [];
  const bySlug = new Map(all.map((l) => [l.slug, l]));
  const next = pathResume(all);
  const pos = next ? pathPosition(next.slug) : null;
  const stageKey = stageSel ?? (pos ? STAGES[pos.s - 1].key : STAGES[0].key);
  const stage = STAGES.find((s) => s.key === stageKey) ?? STAGES[0];
  const trackList = tracks.data?.tracks ?? [];
  const isPath = trackSel === 'exam';
  const color = isPath ? stage.color : CATEGORY_COLORS[TRACK_CATEGORY[trackSel] ?? 'transition'].line;
  const items = isPath
    ? stage.slugs.map((s) => bySlug.get(s)).filter((l): l is EssayLessonSummary => !!l)
    : all.filter((l) => l.track_slug === trackSel).sort((a, b) => a.sort_order - b.sort_order);
  const done = items.filter((l) => l.completed).length;
  const doing = items.filter((l) => !l.completed && l.step > 1).length;
  const pathItems = STAGES.flatMap((s) => s.slugs).map((s) => bySlug.get(s)).filter((l): l is EssayLessonSummary => !!l);
  const hues = ['#378ADD', '#7B5CFA', '#10B981', '#F59E0B', '#EF4444', '#06B6D4', '#EC4899', '#84CC16', '#0EA5E9'];
  const stat = (v: string, l: string, tint: string) => (
    <Card key={l} style={{ flex: 1, alignItems: 'center', paddingVertical: spacing.sm, paddingHorizontal: spacing.xs }}>
      <Text style={{ fontSize: 20, fontWeight: '800', color: tint }}>{v}</Text>
      <Text style={{ fontSize: 11, color: c.textMuted, textAlign: 'center' }}>{l}</Text>
    </Card>
  );

  return (
    <ScreenContainer>
      {tracks.isLoading || (available && lessons.isLoading) ? (
        <Loading />
      ) : tracks.isError || lessons.isError ? (
        <LoadError onRetry={() => { refetchTracks(); refetchLessons(); }} />
      ) : !available ? (
        <Note text={t.soon} />
      ) : (
        <View style={{ gap: spacing.md }}>
          <View style={{ borderRadius: 24, padding: spacing.lg, backgroundColor: '#16214D' }}>
            <Text style={{ fontSize: 11, fontWeight: '700', color: '#FFFFFF80', letterSpacing: 1.5 }}>{p.path}</Text>
            <Text accessibilityRole="header" style={{ fontSize: 24, fontWeight: '800', color: '#FFFFFF', marginTop: 4 }}>{t.title}</Text>
            <Text style={{ fontSize: 13, lineHeight: 19, color: '#FFFFFFB3', marginTop: 6 }}>{p.how}</Text>
            <View style={{ flexDirection: 'row', gap: 6, marginTop: spacing.md }}>
              {[[`${pathItems.length}`, x.lessons], [`${STAGES.length}`, x.stages], [`${pathItems.filter((l) => l.completed).length}`, x.done], ['B1–C1', x.level]].map(([v, l]) => (
                <View key={l} style={{ flex: 1, borderRadius: radius.md, backgroundColor: '#FFFFFF1A', paddingVertical: 10, alignItems: 'center' }}>
                  <Text style={{ fontSize: 17, fontWeight: '800', color: '#FFFFFF' }}>{v}</Text>
                  <Text numberOfLines={1} style={{ fontSize: 9, color: '#FFFFFF99' }}>{l}</Text>
                </View>
              ))}
            </View>
            {next && pos ? (
              <Pressable accessibilityRole="button" onPress={() => openLesson(next.slug)} style={{ marginTop: spacing.md, borderRadius: radius.md, backgroundColor: '#FFFFFF', padding: spacing.md }}>
                <Text style={{ fontSize: 11, fontWeight: '800', color: '#1E2F8A' }}>{p.next} · {fill(p.at, pos)}</Text>
                <Text style={{ fontSize: 16, fontWeight: '800', color: '#1E2F8A', marginTop: 2 }}>{next.title_tr} →</Text>
              </Pressable>
            ) : null}
          </View>

          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
            {trackList.map((tr) => {
              const on = trackSel === tr.slug;
              return (
                <Pressable key={tr.id} accessibilityRole="button" accessibilityState={{ selected: on }} onPress={() => setTrack(tr.slug)}
                  style={{ borderRadius: 999, paddingHorizontal: spacing.lg, minHeight: 40, justifyContent: 'center', backgroundColor: on ? '#378ADD' : c.border }}>
                  <Text style={{ fontSize: 13, fontWeight: '700', color: on ? '#FFFFFF' : c.text }}>{tr.slug === 'exam' ? p.path : tr.name_tr}</Text>
                </Pressable>
              );
            })}
          </View>

          {isPath ? (
            <>
              <View style={{ flexDirection: 'row', gap: 6 }}>
                {STAGES.map((s, i) => {
                  const on = s.key === stage.key;
                  return (
                    <Pressable key={s.key} accessibilityRole="button" accessibilityLabel={p[s.title]} accessibilityState={{ selected: on }} onPress={() => setStage(s.key)}
                      style={{ flex: 1, minHeight: 48, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center', backgroundColor: on ? s.color : c.border }}>
                      <Text style={{ fontSize: 17, fontWeight: '800', color: on ? '#FFFFFF' : c.text }}>{i + 1}</Text>
                    </Pressable>
                  );
                })}
              </View>
              <Text style={{ textAlign: 'center', fontSize: 14, fontWeight: '800', color: c.text }}>{p[stage.title]}</Text>
              <Text style={{ textAlign: 'center', fontSize: 13, color: c.textSecondary, marginTop: -spacing.sm }}>{p[stage.desc]}</Text>
            </>
          ) : null}

          <View style={{ flexDirection: 'row', gap: spacing.sm }}>
            {stat(`${items.length}`, x.lessons, c.text)}
            {stat(`${doing}`, x.doing, c.text)}
            {stat(`${done}/${items.length}`, x.done, c.success)}
          </View>

          {items.map((l, n) => (
            <Card key={l.id} style={{ gap: spacing.sm }}>
              <View style={{ flexDirection: 'row', gap: spacing.md }}>
                <View style={{ width: 48, height: 48, borderRadius: 16, backgroundColor: l.completed ? color : hues[n % hues.length], alignItems: 'center', justifyContent: 'center' }}>
                  <Text style={{ color: '#FFFFFF', fontSize: 19, fontWeight: '800' }}>{l.completed ? '✓' : n + 1}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 15, fontWeight: '800', color: c.text }}>{l.title_tr}</Text>
                  <Text style={{ fontSize: 12, color: c.textSecondary }}>{l.summary_tr} · {l.level.toUpperCase()}</Text>
                  <Text style={{ fontSize: 11, fontWeight: '700', color: l.completed ? c.success : '#378ADD', marginTop: 2 }}>{l.completed ? x.done : l.step > 1 ? x.doing : x.fresh}</Text>
                </View>
              </View>
              <View style={{ flexDirection: 'row', gap: spacing.sm }}>
                <Pressable accessibilityRole="button" onPress={() => openLesson(l.slug, 4)} style={{ flex: 1, minHeight: 44, borderRadius: radius.md, backgroundColor: '#E4E9FF', alignItems: 'center', justifyContent: 'center' }}>
                  <Text style={{ color: '#1E2F8A', fontSize: 13, fontWeight: '700' }}>{x.practice}</Text>
                </Pressable>
                <Pressable accessibilityRole="button" onPress={() => openLesson(l.slug)} style={{ flex: 1, minHeight: 44, borderRadius: radius.md, backgroundColor: '#4C6FFF', alignItems: 'center', justifyContent: 'center' }}>
                  <Text style={{ color: '#FFFFFF', fontSize: 13, fontWeight: '700' }}>{x.open}</Text>
                </Pressable>
              </View>
            </Card>
          ))}

          <Text style={{ fontSize: 14, fontWeight: '800', color: c.text, marginTop: spacing.sm }}>{p.tools}</Text>
          <View style={{ flexDirection: 'row', gap: spacing.sm }}>
            {([
              [t.templates, '/(app)/essay-templates'],
              [t.phraseLib, '/(app)/essay-phrases'],
              [t.myDrafts, '/(app)/essay-drafts'],
            ] as const).map(([label, route]) => (
              <Pressable key={route} accessibilityRole="button" onPress={() => router.push(route as never)} style={{ flex: 1 }}>
                <Card style={{ flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: spacing.md, paddingHorizontal: spacing.xs }}>
                  <Text style={{ color: c.text, fontSize: 13, fontWeight: '700', textAlign: 'center' }}>{label}</Text>
                </Card>
              </Pressable>
            ))}
          </View>
        </View>
      )}
    </ScreenContainer>
  );
}
