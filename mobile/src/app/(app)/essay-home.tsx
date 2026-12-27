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
import { Heading, Loading, LoadError, Note, useEssayT } from '@/components/essay/common';
import { fill } from '@/i18n/essayStrings';
import { CATEGORY_COLORS, TRACK_CATEGORY, type EssayLessonSummary } from '@/lib/essayTypes';
import { STAGES, pathPosition, pathResume, pathT } from '@/lib/essayPath';
import { useLocale } from '@/i18n';

export default function EssayHomeScreen() {
  const t = useEssayT();
  const c = useThemeColors();
  const { uiLocale } = useLocale();
  const p = pathT(uiLocale);
  const [open, setOpen] = useState<string | null>(null);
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
  const all = lessons.data ?? [];
  const bySlug = new Map(all.map((l) => [l.slug, l]));
  const next = pathResume(all);
  const pos = next ? pathPosition(next.slug) : null;
  const openKey = open ?? (pos ? STAGES[pos.s - 1].key : STAGES[0].key);
  const others = (tracks.data?.tracks ?? []).filter((x) => x.slug !== 'exam');
  const section = { fontSize: 14, fontWeight: '800' as const, color: c.text, marginTop: spacing.sm };

  const row = (l: EssayLessonSummary, n: number, color: string) => (
    <Pressable key={l.id} accessibilityRole="button" onPress={() => openLesson(l.slug)} style={{ flexDirection: 'row', gap: spacing.md, paddingVertical: spacing.sm, minHeight: 44 }}>
      <View style={{ width: 24, height: 24, borderRadius: 12, borderWidth: 2, borderColor: color, backgroundColor: l.completed ? color : 'transparent', alignItems: 'center', justifyContent: 'center' }}>
        <Text style={{ fontSize: 12, fontWeight: '800', color: l.completed ? '#FFFFFF' : color }}>{l.completed ? '✓' : n}</Text>
      </View>
      <View style={{ flex: 1 }}>
        <Text style={{ fontSize: 14, fontWeight: '700', color: c.text }}>{l.title_tr}</Text>
        <Text style={{ fontSize: 13, color: c.textSecondary }}>{l.summary_tr}</Text>
      </View>
    </Pressable>
  );

  return (
    <ScreenContainer>
      <Heading title={t.title} subtitle={p.how} />
      {tracks.isLoading || (available && lessons.isLoading) ? (
        <Loading />
      ) : tracks.isError || lessons.isError ? (
        <LoadError onRetry={() => { refetchTracks(); refetchLessons(); }} />
      ) : !available ? (
        <Note text={t.soon} />
      ) : (
        <View style={{ gap: spacing.md }}>
          {next && pos ? (
            <Pressable accessibilityRole="button" onPress={() => openLesson(next.slug)}>
              <View style={{ borderRadius: radius.lg, padding: spacing.lg, backgroundColor: '#3B5BDB' }}>
                <Text style={{ color: '#FFFFFF', opacity: 0.85, fontSize: 12, fontWeight: '800' }}>{p.next} · {fill(p.at, pos)}</Text>
                <Text style={{ color: '#FFFFFF', fontSize: 19, fontWeight: '800', marginTop: 4 }}>{next.title_tr}</Text>
                <Text style={{ color: '#FFFFFF', fontSize: 13, marginTop: 4 }}>{next.summary_tr}</Text>
                <View style={{ alignSelf: 'flex-start', marginTop: spacing.md, borderRadius: radius.md, backgroundColor: '#FFFFFF', paddingHorizontal: spacing.lg, paddingVertical: 10 }}>
                  <Text style={{ color: '#1E2F8A', fontWeight: '800' }}>{next.step > 1 ? p.cont : p.start} →</Text>
                </View>
              </View>
            </Pressable>
          ) : null}

          <Text style={section}>{p.path}</Text>
          {STAGES.map((stage, i) => {
            const items = stage.slugs.map((s) => bySlug.get(s)).filter((l): l is EssayLessonSummary => !!l);
            const done = items.filter((l) => l.completed).length;
            const isOpen = openKey === stage.key;
            return (
              <Card key={stage.key} style={{ paddingVertical: spacing.md }}>
                <Pressable accessibilityRole="button" accessibilityState={{ expanded: isOpen }} onPress={() => setOpen(isOpen ? '' : stage.key)} style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
                  <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: stage.color, alignItems: 'center', justifyContent: 'center' }}>
                    <Text style={{ color: '#FFFFFF', fontSize: 16, fontWeight: '800' }}>{i + 1}</Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontSize: 16, fontWeight: '800', color: c.text }}>{p[stage.title]}</Text>
                    <Text style={{ fontSize: 13, color: c.textSecondary }}>{p[stage.desc]}</Text>
                    <View style={{ height: 6, borderRadius: 3, marginTop: 6, backgroundColor: c.border }}>
                      <View style={{ height: 6, borderRadius: 3, width: `${items.length ? (done / items.length) * 100 : 0}%`, backgroundColor: stage.color }} />
                    </View>
                  </View>
                  <Text style={{ fontSize: 12, fontWeight: '700', color: c.textMuted }}>{done}/{items.length}</Text>
                </Pressable>
                {isOpen ? <View style={{ marginTop: spacing.sm }}>{items.map((l, n) => row(l, n + 1, stage.color))}</View> : null}
              </Card>
            );
          })}

          <Text style={section}>{p.tools}</Text>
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

          <Text style={section}>{p.others}</Text>
          {others.map((track) => {
            const k = CATEGORY_COLORS[TRACK_CATEGORY[track.slug] ?? 'transition'];
            const isOpen = openKey === track.slug;
            const items = all.filter((l) => l.track_slug === track.slug).sort((a, b) => a.sort_order - b.sort_order);
            return (
              <Card key={track.id} style={{ paddingVertical: spacing.md }}>
                <Pressable accessibilityRole="button" accessibilityState={{ expanded: isOpen }} onPress={() => setOpen(isOpen ? '' : track.slug)} style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md, minHeight: 32 }}>
                  <View style={{ width: 12, height: 12, borderRadius: 6, backgroundColor: k.line }} />
                  <Text style={{ flex: 1, fontSize: 15, fontWeight: '700', color: c.text }}>{track.name_tr}</Text>
                  <Text style={{ fontSize: 12, fontWeight: '700', color: c.textMuted }}>{track.completed_count}/{track.lesson_count}</Text>
                </Pressable>
                {isOpen ? <View style={{ marginTop: spacing.sm }}>{items.map((l, n) => row(l, n + 1, k.line))}</View> : null}
              </Card>
            );
          })}
        </View>
      )}
    </ScreenContainer>
  );
}
