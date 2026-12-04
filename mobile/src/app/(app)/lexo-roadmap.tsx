// src/app/(app)/lexo-roadmap.tsx — Macera Yol Haritası (4 Aralık 2026): her sezon = bir seviye.
// Bölüm quizi bitince çıkartma (✅), tam puanla ⭐; 10 bölüm bitince sezon rozeti 🎖️.
// 5 Aralık 2026: hikâye bazlı (Hikâye 1, 2, 3 …) — backend `stories` listesi; yeni hikâye eklenince
// (cartoon.py::STORIES) bu ekranda kod değişmeden yeni bir sekme olarak çıkar.
import React, { useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, Text, View } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { useLocale } from '@/i18n';
import { useThemeColors } from '@/hooks/useThemeColors';
import { radius, spacing } from '@/constants/theme';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { BackBar } from '@/components/lexo/BackBar';
import { AnimatedMascot } from '@/components/lexo/AnimatedMascot';
import { cartoonApi, type RoadmapSeason, type RoadmapStory } from '@/api/cartoon';

const L = {
  tr: { title: 'Macera Yol Haritası', sub: 'Her sezon bir seviye. Quizleri bitir, çıkartmaları topla, sezon rozetini kap!', story: 'HİKÂYE', season: 'Sezon', soon: 'Yakında', done: 'quiz tamam', error: 'Yüklenemedi.', legend: '✅ quiz tamam · ⭐ tam puan', storySoon: 'Bu hikâye çok yakında başlıyor!', quizzes: 'quiz', badges: 'rozet' },
  en: { title: 'Adventure Roadmap', sub: 'Every season is a level. Finish the quizzes, collect stickers, win the season badge!', story: 'STORY', season: 'Season', soon: 'Coming soon', done: 'quizzes done', error: 'Could not load.', legend: '✅ quiz done · ⭐ perfect score', storySoon: 'This story is starting very soon!', quizzes: 'quizzes', badges: 'badges' },
};

const STORY_COLORS = ['#3B8BDD', '#F59E0B', '#14B8A6', '#EC4899'];

function SeasonCard({ s, t }: { s: RoadmapSeason; t: typeof L.tr }) {
  const c = useThemeColors();
  const open = s.published > 0;
  const pct = Math.round((s.done / s.total) * 100);
  return (
    <View style={{ backgroundColor: c.surface, borderColor: c.border, borderWidth: 1, borderRadius: radius.lg, padding: spacing.md, marginBottom: spacing.sm, opacity: open ? 1 : 0.55 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <Text style={{ color: c.text, fontSize: 15, fontWeight: '800' }}>{t.season} {s.local_season ?? s.season}</Text>
        {s.level ? <Text style={{ color: '#6D4FC2', backgroundColor: '#F1ECFD', fontSize: 11, fontWeight: '800', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 99, overflow: 'hidden' }}>{s.level}</Text> : null}
        <Text style={{ marginLeft: 'auto', fontSize: 22 }}>{s.badge ? '🎖️' : '🔒'}</Text>
      </View>
      {open ? (
        <>
          <View style={{ height: 8, borderRadius: 4, backgroundColor: c.border, marginTop: 8, overflow: 'hidden' }}>
            <View style={{ width: `${pct}%`, height: 8, backgroundColor: '#8B5CF6' }} />
          </View>
          <Text style={{ color: c.textMuted, fontSize: 11, marginTop: 4 }}>{s.done}/{s.total} {t.done}</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 8 }}>
            {Array.from({ length: s.total }, (_, i) => {
              const st = s.stickers.find((x) => x.episode === i + 1)?.state ?? 'none';
              return (
                <View key={i} style={{ width: 30, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center', backgroundColor: st === 'perfect' ? '#FEF3C7' : st === 'done' ? '#CCFBF1' : c.border }}>
                  <Text style={{ fontSize: 13, fontWeight: '700', color: c.textMuted }}>{st === 'perfect' ? '⭐' : st === 'done' ? '✅' : i + 1}</Text>
                </View>
              );
            })}
          </View>
        </>
      ) : (
        <Text style={{ color: c.textMuted, fontSize: 12, marginTop: 6 }}>{t.soon}</Text>
      )}
    </View>
  );
}

export default function LexoRoadmap() {
  const { locale } = useLocale();
  const t = locale === 'tr' ? L.tr : L.en;
  const c = useThemeColors();
  const q = useQuery({ queryKey: ['cartoon-roadmap'], queryFn: cartoonApi.roadmap, staleTime: 0 });
  const [sel, setSel] = useState<number | null>(null);

  // Eski backend `stories` döndürmüyorsa tek hikâyelik görünüme düşer.
  const stories: RoadmapStory[] = q.data?.stories ?? (q.data ? [{ story: 0, key: 'lexo', title: { tr: "Lexo'nun Hikâyesi", en: "Lexo's Story" }, published: 0, total: 90, done: 0, badges: 0, seasons: q.data.seasons }] : []);
  // Varsayılan: ilerleme olan / yayında bölümü olan en son hikâye.
  const defaultStory = [...stories].reverse().find((s) => s.done > 0) ?? stories.find((s) => s.published > 0) ?? stories[0];
  const active = stories.find((s) => s.story === sel) ?? defaultStory;
  const storyTitle = (s: RoadmapStory) => s.title[locale] ?? s.title.en ?? s.key;

  return (
    <ScreenContainer>
      <BackBar fallback="/(app)/lexo-lexa-hub" />
      <View style={{ alignItems: 'center', marginBottom: spacing.md }}>
        <View style={{ flexDirection: 'row' }}>
          <AnimatedMascot who="lexo" pose="mutlu" size={60} anim="idle" />
          <AnimatedMascot who="lexa" pose="merhaba" size={60} anim="idle" />
        </View>
        <Text style={{ color: c.text, fontSize: 21, fontWeight: '800', marginTop: 4 }}>{t.title}</Text>
        <Text style={{ color: c.textMuted, fontSize: 12, marginTop: 2, textAlign: 'center' }}>{t.sub}</Text>
        <Text style={{ color: c.textMuted, fontSize: 11, marginTop: 6 }}>{t.legend}</Text>
      </View>
      {q.isLoading ? <ActivityIndicator color={c.primary} /> : null}
      {q.isError ? <Text style={{ color: '#EF4444' }}>{t.error}</Text> : null}

      {stories.length > 1 ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: spacing.sm, paddingBottom: spacing.sm }} style={{ marginBottom: spacing.sm }}>
          {stories.map((s) => {
            const on = active?.story === s.story;
            const col = STORY_COLORS[s.story % STORY_COLORS.length];
            const soon = s.published === 0;
            return (
              <Pressable
                key={s.story}
                onPress={() => setSel(s.story)}
                style={{ width: 168, padding: spacing.md, borderRadius: radius.lg, backgroundColor: on ? col : c.surface, borderWidth: 1, borderColor: on ? col : c.border }}
              >
                <Text style={{ fontSize: 11, fontWeight: '800', letterSpacing: 0.5, color: on ? 'rgba(255,255,255,0.8)' : c.textMuted }}>
                  {t.story} {s.story + 1}{soon ? ` · ${t.soon.toUpperCase()}` : ''}
                </Text>
                <Text numberOfLines={2} style={{ fontSize: 15, fontWeight: '800', marginTop: 2, color: on ? '#FFFFFF' : c.text }}>{storyTitle(s)}</Text>
                <Text style={{ fontSize: 11, marginTop: 4, color: on ? 'rgba(255,255,255,0.85)' : c.textMuted }}>
                  {s.done}/{s.total} {t.quizzes} · 🎖️ {s.badges}/{s.seasons.length}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      ) : null}

      {active ? (
        <>
          <Text style={{ color: c.text, fontSize: 16, fontWeight: '800', marginBottom: spacing.sm }}>{t.story} {active.story + 1} · {storyTitle(active)}</Text>
          {active.published === 0 ? <Text style={{ color: c.textMuted, fontSize: 12, marginBottom: spacing.sm }}>{t.storySoon}</Text> : null}
          {active.seasons.map((s) => <SeasonCard key={s.season} s={s} t={t} />)}
        </>
      ) : null}
    </ScreenContainer>
  );
}
