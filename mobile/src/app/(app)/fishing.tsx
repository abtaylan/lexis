// mobile/src/app/(app)/fishing.tsx — Olta Düellosu: sisteme karşı yol haritası (web app/(app)/fishing/page.tsx'in mobil karşılığı).
// 5 bölüm (Gölet → Nehir → Göl → Derin Göl → Okyanus), her bölümde 5 maç düğümü:
// ✓ tamamlanan, ▶ "Devam et" aktif, 🔒 kilitli; en sonda "Yakında" kartı.
// Kişiye karşı oynamak için düello odası (mod seçici → Olta Düellosu).
// Geri butonu: ScreenContainer'ın altta otomatik eklediği mavi Geri çubuğu (navParent: fishing → duels).
import React, { useCallback, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { AxiosError } from 'axios';
import { Check, Fish, Lock, Play, Sparkles, Users } from 'lucide-react-native';
import { fishingApi } from '@/api/duels';
import type { FishingRoadmap, FishingStage } from '@/api/types';
import { fishStrings, type FishStrings } from '@/i18n/fishingStrings';
import { useLocale } from '@/i18n';
import { useThemeColors } from '@/hooks/useThemeColors';
import { radius, spacing } from '@/constants/theme';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { ScreenNavBar } from '@/components/ui/ScreenNavBar';
import { Card } from '@/components/ui/Card';

const STAGE_TINT: Record<FishingStage['key'], string> = {
  pond: '#E8F8EE',
  river: '#E6F4FB',
  lake: '#E8EEFB',
  deep: '#ECEAFB',
  ocean: '#F1E9FB',
};

function stageName(t: FishStrings, key: FishingStage['key']): string {
  return { pond: t.stagePond, river: t.stageRiver, lake: t.stageLake, deep: t.stageDeep, ocean: t.stageOcean }[key];
}
function botName(t: FishStrings, bot: FishingStage['bot']): string {
  return { kolay: t.botEasy, orta: t.botMedium, zor: t.botHard, usta: t.botMaster }[bot];
}

export default function FishingRoadmapScreen() {
  const { locale } = useLocale();
  const t = fishStrings(locale);
  const c = useThemeColors();
  const [roadmap, setRoadmap] = useState<FishingRoadmap | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [startingKey, setStartingKey] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setRoadmap(await fishingApi.getRoadmap());
      setError(null);
    } catch {
      setError(t.error);
    }
  }, [t.error]);

  // maçtan dönünce ilerleme tazelensin
  useFocusEffect(
    useCallback(() => {
      void load();
    }, [load]),
  );

  const play = async (stage: number, node: number) => {
    setStartingKey(`${stage}-${node}`);
    try {
      const duel = await fishingApi.play(stage, node);
      router.push({ pathname: '/(app)/duel-room', params: { id: duel.id } });
    } catch (err) {
      // 403 quota_exceeded: genel interceptor Premium modalını zaten açar
      if (!(err instanceof AxiosError && err.response?.status === 403)) setError(t.error);
    } finally {
      setStartingKey(null);
    }
  };

  const header = (
    <View style={styles.headerRow}>
      <View style={[styles.headerIcon, { backgroundColor: '#0EA5E9' }]}>
        <Fish color="#fff" size={20} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={{ color: c.text, fontSize: 18, fontWeight: '700' }}>{t.title}</Text>
        <Text style={{ color: c.textMuted, fontSize: 12, marginTop: 1 }}>{t.subtitle}</Text>
      </View>
    </View>
  );

  if (!roadmap) {
    return (
      <ScreenContainer>
        <ScreenNavBar />
        {header}
        {error ? (
          <Text style={{ color: c.danger, fontSize: 13, textAlign: 'center', paddingVertical: spacing.xl }}>{error}</Text>
        ) : (
          <View style={{ alignItems: 'center', paddingVertical: spacing.xxl }}>
            <ActivityIndicator color={c.primary} />
          </View>
        )}
      </ScreenContainer>
    );
  }

  const quotaText =
    roadmap.quota_limit == null
      ? t.quotaUnlimited
      : t.quotaTpl.replace('{used}', String(roadmap.quota_used)).replace('{limit}', String(roadmap.quota_limit));

  return (
    <ScreenContainer>
      <ScreenNavBar />
      {header}
      <View style={[styles.quota, { backgroundColor: c.primarySoft }]}>
        <Text style={{ color: c.primary, fontSize: 12, fontWeight: '700' }}>{quotaText}</Text>
      </View>

      <Text style={{ color: c.text, fontSize: 15, fontWeight: '700' }}>{t.roadmapTitle}</Text>
      <Text style={{ color: c.textMuted, fontSize: 12, marginBottom: spacing.sm }}>{t.roadmapSub}</Text>
      {error ? <Text style={{ color: c.danger, fontSize: 13, marginBottom: spacing.sm }}>{error}</Text> : null}

      {roadmap.stages.map((stage) => (
        <View
          key={stage.stage}
          style={[
            styles.stageCard,
            { backgroundColor: STAGE_TINT[stage.key], opacity: stage.unlocked ? 1 : 0.7 },
          ]}
        >
          <View style={styles.stageHead}>
            <View style={{ flex: 1 }}>
              <Text style={{ color: '#1f2937', fontSize: 14, fontWeight: '700' }}>
                {stage.stage}. {stageName(t, stage.key)}
              </Text>
              <Text style={{ color: '#6b7280', fontSize: 12 }}>{botName(t, stage.bot)}</Text>
            </View>
            <Text style={{ color: '#6b7280', fontSize: 12, fontWeight: '700' }}>
              {stage.completed}/{stage.total}
            </Text>
          </View>
          <View style={styles.nodesRow}>
            {stage.nodes.map((n) => {
              const key = `${stage.stage}-${n.node}`;
              const playable = n.status !== 'locked';
              const bg = n.status === 'done' ? '#22c55e' : n.status === 'current' ? '#2563eb' : '#d1d5db';
              return (
                <View key={n.node} style={styles.nodeCol}>
                  <Pressable
                    disabled={!playable || startingKey !== null}
                    onPress={() => play(stage.stage, n.node)}
                    accessibilityLabel={`${stageName(t, stage.key)} ${t.matchTpl.replace('{n}', String(n.node))}`}
                    style={({ pressed }) => [
                      styles.node,
                      { backgroundColor: bg, opacity: pressed ? 0.8 : 1 },
                      n.status === 'current' && styles.nodeCurrent,
                    ]}
                  >
                    {startingKey === key ? (
                      <ActivityIndicator color="#fff" size="small" />
                    ) : n.status === 'done' ? (
                      <Check color="#fff" size={20} />
                    ) : n.status === 'current' ? (
                      <Play color="#fff" size={20} fill="#fff" />
                    ) : (
                      <Lock color="#9ca3af" size={16} />
                    )}
                  </Pressable>
                  <Text numberOfLines={1} style={{ color: '#6b7280', fontSize: 11, textAlign: 'center' }}>
                    {n.status === 'current'
                      ? t.continueBtn
                      : n.status === 'done' && n.best_score != null
                        ? `${n.best_score} ${t.ptsLabel}`
                        : n.status === 'locked'
                          ? t.lockedLabel
                          : t.matchTpl.replace('{n}', String(n.node))}
                  </Text>
                </View>
              );
            })}
          </View>
        </View>
      ))}

      {roadmap.next_section_soon && (
        <View style={[styles.soon, { borderColor: c.border }]}>
          <Sparkles color="#F59E0B" size={24} />
          <Text style={{ color: c.text, fontSize: 14, fontWeight: '700', textAlign: 'center' }}>{t.soonTitle}</Text>
          <Text style={{ color: c.textMuted, fontSize: 12, textAlign: 'center' }}>{t.soonSub}</Text>
        </View>
      )}

      <Pressable
        onPress={() => router.push('/(app)/duels')}
        style={[styles.vsBtn, { borderColor: c.border, backgroundColor: c.surface }]}
      >
        <Users color={c.textSecondary} size={16} />
        <Text style={{ color: c.text, fontWeight: '600', fontSize: 13 }}>{t.vsPlayerBtn}</Text>
      </Pressable>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginBottom: spacing.md },
  headerIcon: { width: 40, height: 40, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
  quota: { alignSelf: 'flex-start', borderRadius: 999, paddingHorizontal: 12, paddingVertical: 6, marginBottom: spacing.md },
  stageCard: { borderRadius: radius.lg, padding: spacing.md, gap: spacing.sm, marginBottom: spacing.md },
  stageHead: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  nodesRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 4 },
  nodeCol: { flex: 1, alignItems: 'center', gap: 4 },
  node: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
  nodeCurrent: { borderWidth: 4, borderColor: '#93c5fd' },
  soon: { borderWidth: 2, borderStyle: 'dashed', borderRadius: radius.lg, padding: spacing.lg, alignItems: 'center', gap: 4, marginBottom: spacing.md },
  vsBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.xs, borderWidth: 1, borderRadius: radius.md, paddingVertical: spacing.md },
});
