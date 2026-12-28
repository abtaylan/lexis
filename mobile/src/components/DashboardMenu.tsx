// src/components/DashboardMenu.tsx — Dashboard gruplu menü (8 Aralık 2026).
// Maskot ikonlu başlıklar, yatay kaydırmalı kutucuklar, premium rozetleri
// (taç = premium kilitli, ölçer = günlük sınırlı) ve 4x2 Sosyal Medya ızgarası.
import React from 'react';
import { Linking, Pressable, ScrollView, Text, View, useWindowDimensions } from 'react-native';
import { router } from 'expo-router';
import Svg, { Path } from 'react-native-svg';
import { Crown, Gauge, ChevronRight } from 'lucide-react-native';
import { LexoLexaMascot, type MascotPose, type MascotWho } from '@/components/LexoLexaMascot';
import { useThemeColors } from '@/hooks/useThemeColors';
import { radius, spacing } from '@/constants/theme';
import { SOCIAL_ACCOUNTS } from '@/constants/socialLinks';
import { registerTourTarget } from '@/lib/tourRegistry';

export type MenuBadge = 'crown' | 'gauge';
export interface MenuItem {
  key: string;
  icon: React.ComponentType<{ color?: string; size?: number }>;
  label: string;
  route: string;
  bg: string;
  fg: string;
  badge?: MenuBadge;
}
export interface MenuGroup {
  key: string;
  title: string;
  mascots: { who: MascotWho; pose: MascotPose }[];
  /** İsteğe bağlı: başlığın solunda renkli kutu içinde ikon (mascots boşsa). */
  icon?: React.ComponentType<{ color?: string; size?: number }>;
  iconBg?: string;
  iconFg?: string;
  items: MenuItem[];
}

export function DashboardMenu({
  groups,
  social,
}: {
  groups: MenuGroup[];
  social: { title: string; all: string; legendCrown: string; legendGauge: string };
}) {
  const c = useThemeColors();
  const { width } = useWindowDimensions();
  const pageW = width - spacing.lg * 2;
  const cellW = Math.floor((pageW - spacing.sm * 3) / 4);
  const pages: (typeof SOCIAL_ACCOUNTS)[] = [];
  for (let i = 0; i < SOCIAL_ACCOUNTS.length; i += 8) pages.push(SOCIAL_ACCOUNTS.slice(i, i + 8));

  return (
    <View style={{ gap: spacing.md }}>
      {groups.map((g) => (
        <View key={g.key} ref={(n) => registerTourTarget(`menu-${g.key}`, n)} collapsable={false}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: spacing.xs }}>
            {g.icon && (
              <View style={{ width: 28, height: 28, borderRadius: radius.md, backgroundColor: g.iconBg, alignItems: 'center', justifyContent: 'center' }}>
                <g.icon color={g.iconFg} size={18} />
              </View>
            )}
            <View style={{ flexDirection: 'row', alignItems: 'flex-end' }}>
              {g.mascots.map((m) => (
                <LexoLexaMascot key={m.who} who={m.who} pose={m.pose} size={26} />
              ))}
            </View>
            <Text style={{ color: c.text, fontSize: 15, fontWeight: '800' }}>{g.title}</Text>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: spacing.sm, paddingRight: spacing.md }}>
            {g.items.map((it) => (
              <Pressable
                key={it.key}
                // http ile başlayan öğe (News in Lexis) tarayıcıda açılır.
                onPress={() => (it.route.startsWith('http') ? Linking.openURL(it.route) : router.push(it.route as never))}
                style={({ pressed }) => ({
                  width: 88,
                  alignItems: 'center',
                  gap: 6,
                  paddingVertical: spacing.sm,
                  paddingHorizontal: 4,
                  borderRadius: radius.lg,
                  borderWidth: 1,
                  borderColor: c.border,
                  backgroundColor: c.surface,
                  opacity: pressed ? 0.7 : 1,
                })}
              >
                <View style={{ width: 40, height: 40, borderRadius: radius.md, backgroundColor: it.bg, alignItems: 'center', justifyContent: 'center' }}>
                  <it.icon color={it.fg} size={22} />
                </View>
                <Text numberOfLines={2} style={{ color: c.text, fontSize: 11.5, fontWeight: '700', textAlign: 'center', minHeight: 30 }}>
                  {it.label}
                </Text>
                {it.badge && (
                  <View style={{ position: 'absolute', top: 4, right: 4, width: 18, height: 18, borderRadius: 9, backgroundColor: it.badge === 'crown' ? '#F5B301' : '#378ADD', alignItems: 'center', justifyContent: 'center' }}>
                    {it.badge === 'crown' ? <Crown color="#fff" size={11} /> : <Gauge color="#fff" size={11} />}
                  </View>
                )}
              </Pressable>
            ))}
          </ScrollView>
        </View>
      ))}

      <View>
        <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: spacing.xs }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, flex: 1 }}>
            <LexoLexaMascot who="lexa" pose="merhaba" size={26} />
            <Text style={{ color: c.text, fontSize: 15, fontWeight: '800' }}>{social.title}</Text>
          </View>
          <Pressable onPress={() => router.push('/(app)/social' as never)} style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Text style={{ color: c.primary, fontSize: 12, fontWeight: '800' }}>{social.all}</Text>
            <ChevronRight color={c.primary} size={14} />
          </Pressable>
        </View>
        <ScrollView horizontal pagingEnabled showsHorizontalScrollIndicator={false}>
          {pages.map((p, pi) => (
            <View key={pi} style={{ width: pageW, flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
              {p.map((a) => (
                <Pressable key={a.id} onPress={() => Linking.openURL(a.url)} style={{ width: cellW, alignItems: 'center', gap: 4 }}>
                  <View style={{ width: 48, height: 48, borderRadius: radius.md, backgroundColor: a.color, alignItems: 'center', justifyContent: 'center' }}>
                    <Svg width={26} height={26} viewBox="0 0 24 24"><Path d={a.path} fill="#fff" /></Svg>
                  </View>
                  <Text numberOfLines={1} style={{ color: c.textMuted, fontSize: 10.5, fontWeight: '700' }}>{a.name}</Text>
                </Pressable>
              ))}
            </View>
          ))}
        </ScrollView>
      </View>

      <View style={{ flexDirection: 'row', gap: spacing.md, justifyContent: 'center' }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
          <Crown color="#F5B301" size={12} />
          <Text style={{ color: c.textMuted, fontSize: 10.5 }}>{social.legendCrown}</Text>
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
          <Gauge color="#378ADD" size={12} />
          <Text style={{ color: c.textMuted, fontSize: 10.5 }}>{social.legendGauge}</Text>
        </View>
      </View>
    </View>
  );
}
