// src/app/(app)/lexo-roadmap.tsx — Macera Yol Haritası (4 Aralık 2026): her sezon = bir seviye.
// Bölüm quizi bitince çıkartma (✅), tam puanla ⭐; 10 bölüm bitince sezon rozeti 🎖️.
import React from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { useLocale } from '@/i18n';
import { useThemeColors } from '@/hooks/useThemeColors';
import { radius, spacing } from '@/constants/theme';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { ScreenNavBar } from '@/components/ui/ScreenNavBar';
import { AnimatedMascot } from '@/components/lexo/AnimatedMascot';
import { cartoonApi } from '@/api/cartoon';

const L = {
  tr: { title: 'Macera Yol Haritası', sub: 'Her sezon bir seviye. Quizleri bitir, çıkartmaları topla, sezon rozetini kap!', season: 'Sezon', soon: 'Yakında', done: 'quiz tamam', error: 'Yüklenemedi.', legend: '✅ quiz tamam · ⭐ tam puan' },
  en: { title: 'Adventure Roadmap', sub: 'Every season is a level. Finish the quizzes, collect stickers, win the season badge!', season: 'Season', soon: 'Coming soon', done: 'quizzes done', error: 'Could not load.', legend: '✅ quiz done · ⭐ perfect score' },
};

export default function LexoRoadmap() {
  const { locale } = useLocale();
  const t = locale === 'tr' ? L.tr : L.en;
  const c = useThemeColors();
  const q = useQuery({ queryKey: ['cartoon-roadmap'], queryFn: cartoonApi.roadmap, staleTime: 0 });
  return (
    <ScreenContainer>
      <ScreenNavBar />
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
      {(q.data?.seasons ?? []).map((s) => {
        const open = s.published > 0;
        const pct = Math.round((s.done / s.total) * 100);
        return (
          <View key={s.season} style={{ backgroundColor: c.surface, borderColor: c.border, borderWidth: 1, borderRadius: radius.lg, padding: spacing.md, marginBottom: spacing.sm, opacity: open ? 1 : 0.55 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <Text style={{ color: c.text, fontSize: 15, fontWeight: '800' }}>{t.season} {s.season}</Text>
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
      })}
    </ScreenContainer>
  );
}
