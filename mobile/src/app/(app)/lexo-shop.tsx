// src/app/(app)/lexo-shop.tsx — "Lexo'nun Dükkânı" (E2, 26 Aralık 2026). Web: web/src/app/(app)/lexo-games/shop/page.tsx
import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useLocale } from '@/i18n';
import { shopFill, shopT } from '@/i18n/shopStrings';
import { shopApi, type ShopState } from '@/api/shop';
import { gamesT } from '@/api/lexoGames';
import { useThemeColors } from '@/hooks/useThemeColors';
import { radius, spacing } from '@/constants/theme';
import { GameFrame, RewardLine } from '@/components/lexo/GameFrame';
import { Card } from '@/components/ui/Card';

export default function ShopScreen() {
  const { locale } = useLocale();
  const g = gamesT(locale);
  const t = shopT(locale);
  const c = useThemeColors();
  const qc = useQueryClient();
  // Gün bu oturumda bittiyse XP bir kez istenir.
  const [finished, setFinished] = useState<number | null>(null);
  const q = useQuery({ queryKey: ['lexo-shop'], queryFn: shopApi.get, staleTime: 0, gcTime: 0 });
  const run = useMutation({
    mutationFn: (fn: () => Promise<ShopState>) => fn(),
    onSuccess: (s) => { qc.setQueryData(['lexo-shop'], s); if (s.finished) setFinished(s.correct); },
    onError: () => { void q.refetch(); },
  });
  const s = q.data;
  const last = s?.last;
  const muted = { color: c.textMuted, fontSize: 12, textAlign: 'center' as const };

  return (
    <GameFrame g={g} emoji="🏪" title={g.shopName} noSource loading={q.isLoading} error={q.isError} empty={false} emptyText={g.empty}>
      {s ? (
        <View style={{ gap: spacing.md }}>
          <Card style={{ alignItems: 'center', gap: 4 }}>
            <Text style={{ fontSize: 40 }}>{['🛒', '🛖', '🏠', '🏪', '🏬', '🏛️', '🏰', '🌟'][s.level - 1]}</Text>
            <Text style={{ color: c.text, fontSize: 18, fontWeight: '800' }}>{shopFill(t.level, { n: s.level })}</Text>
            <Text style={{ color: c.text, fontWeight: '700' }}>🪙 {s.coins}{s.streak > 0 ? ` · 🔥 ${shopFill(t.streak, { n: s.streak })}` : ''}</Text>
            {s.next_level ? <Text style={muted}>{shopFill(t.nextLevel, { n: s.next_level - s.sales })}</Text> : null}
            {s.decor.some((d) => d.owned) ? <Text style={{ fontSize: 24 }}>{s.decor.filter((d) => d.owned).map((d) => d.emoji).join(' ')}</Text> : null}
          </Card>

          {last ? (
            <Text style={{ color: last.ok ? '#10B981' : c.danger, fontWeight: '800', textAlign: 'center' }}>
              {!last.ok ? shopFill(t.missed, { word: last.word, meaning: last.meaning }) : last.type === 'new' ? t.stocked : shopFill(t.sold, { n: last.coins })}
            </Text>
          ) : null}

          {s.customer ? (
            <Card style={{ gap: spacing.sm }}>
              <Text style={muted}>🧑 {shopFill(t.customer, { n: s.served + 1, total: s.total })}</Text>
              <Text style={muted}>{s.customer.type === 'new' ? `📦 ${t.delivery}` : `💬 ${t.order}`}</Text>
              <Text style={{ color: c.text, fontSize: 24, fontWeight: '800', textAlign: 'center' }}>{s.customer.prompt}</Text>
              {s.customer.options.map((option, i) => (
                <Pressable key={option} accessibilityRole="button" disabled={run.isPending} onPress={() => { const n = s.customer!.n; run.mutate(() => shopApi.answer(n, i)); }}
                  style={{ padding: 14, borderRadius: radius.lg, borderWidth: 2, borderColor: c.border, backgroundColor: c.surface, alignItems: 'center', opacity: run.isPending ? 0.6 : 1 }}>
                  <Text style={{ color: c.text, fontWeight: '700', textAlign: 'center' }}>{option}</Text>
                </Pressable>
              ))}
            </Card>
          ) : (
            <Card style={{ alignItems: 'center', gap: spacing.sm }}>
              <Text style={{ fontSize: 40 }}>🌙</Text>
              <Text style={{ color: c.text, fontWeight: '800', textAlign: 'center' }}>{t.closed}</Text>
              <Text style={muted}>{shopFill(t.dayEnd, { n: s.correct, coins: s.bonus })}</Text>
              {finished !== null ? <RewardLine g={g} game="shop" score={finished} total={s.total} /> : null}
            </Card>
          )}

          <Card style={{ gap: spacing.sm }}>
            <Text style={{ color: c.text, fontWeight: '800' }}>{t.decor}</Text>
            {s.decor.filter((d) => !d.owned).map((d) => (
              <View key={d.id} style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                <Text style={{ fontSize: 22 }}>{d.emoji}</Text>
                <Pressable accessibilityRole="button" disabled={s.coins < d.price || run.isPending} onPress={() => run.mutate(() => shopApi.buy(d.id))}
                  style={{ paddingVertical: 8, paddingHorizontal: 16, borderRadius: radius.full, backgroundColor: c.primary, opacity: s.coins < d.price ? 0.4 : 1 }}>
                  <Text style={{ color: '#FFFFFF', fontWeight: '800' }}>{t.buy} · 🪙 {d.price}</Text>
                </Pressable>
              </View>
            ))}
          </Card>

          <Card style={{ gap: 6 }}>
            <Text style={{ color: c.text, fontWeight: '800' }}>{shopFill(t.shelf, { n: s.shelf_count })}</Text>
            {s.shelf.length === 0 ? <Text style={muted}>{t.emptyShelf}</Text> : null}
            {s.shelf.slice(0, 40).map((item) => (
              <View key={item.word} style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 8 }}>
                <Text style={{ color: c.text, fontWeight: '700', flexShrink: 1 }}>{item.word}</Text>
                <Text style={{ color: c.textMuted, flexShrink: 1, textAlign: 'right' }}>{item.meaning} {'⭐'.repeat(item.stars)}</Text>
              </View>
            ))}
          </Card>
        </View>
      ) : null}
    </GameFrame>
  );
}
