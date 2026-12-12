// src/components/kids/KidTabBar.tsx — çocuk modunda alt sekme çubuğu (12 Aralık 2026). Normal sekme çubuğunun
// yerine (app)/_layout.tsx'te takılır: Öğren, Pekiştir, Oyunlar, Lexo ve Lexa, İlerleme + kilitli "Ebeveyn".
// Ebeveyn düğmesi PIN sorar; doğrulanınca çocuk modu kapanır ve dashboard'a dönülür.
import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { router, useSegments } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BarChart3, BookOpen, Gamepad2, Lock, Repeat2 } from 'lucide-react-native';
import { useLocale } from '@/i18n';
import { kidT } from '@/lib/kidStrings';
import { useKidMode } from '@/store/kidMode';
import { LexoLexaMascot } from '@/components/LexoLexaMascot';
import { KidPinModal } from '@/components/kids/KidPinModal';

type Href = Parameters<typeof router.navigate>[0];

export function KidTabBar() {
  const { locale } = useLocale();
  const t = kidT(locale);
  const segments = useSegments();
  const insets = useSafeAreaInsets();
  const { leaveKidMode } = useKidMode();
  const [pinOpen, setPinOpen] = useState(false);
  const current = segments[segments.length - 1];

  const items: { name: string; href: string; label: string; icon: (color: string) => React.ReactNode }[] = [
    { name: 'kids', href: '/(app)/kids', label: t.menuLearn, icon: (c) => <BookOpen size={22} color={c} /> },
    { name: 'kids-reinforce', href: '/(app)/kids-reinforce', label: t.menuReinforce, icon: (c) => <Repeat2 size={22} color={c} /> },
    { name: 'game', href: '/(app)/game', label: t.menuGames, icon: (c) => <Gamepad2 size={22} color={c} /> },
    { name: 'lexo-lexa', href: '/(app)/lexo-lexa', label: t.menuLexo, icon: () => <LexoLexaMascot who="lexo" pose="mutlu" size={22} /> },
    { name: 'stats', href: '/(app)/stats', label: t.menuProgress, icon: (c) => <BarChart3 size={22} color={c} /> },
  ];

  return (
    <>
      <View style={{ flexDirection: 'row', backgroundColor: '#fff', borderTopLeftRadius: 24, borderTopRightRadius: 24, paddingTop: 6, paddingBottom: Math.max(insets.bottom, 6), paddingHorizontal: 4 }}>
        {items.map((it) => {
          const active = current === it.name;
          const color = active ? '#14286E' : '#6B76A8';
          return (
            <Pressable
              key={it.name}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
              accessibilityLabel={it.label}
              onPress={() => router.navigate(it.href as Href)}
              style={{ flex: 1, alignItems: 'center', gap: 2, borderRadius: 12, paddingVertical: 6, backgroundColor: active ? '#E8EDFF' : 'transparent' }}
            >
              {it.icon(color)}
              <Text numberOfLines={1} style={{ fontSize: 10, fontWeight: active ? '800' : '600', color }}>{it.label}</Text>
            </Pressable>
          );
        })}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t.menuParent}
          onPress={() => setPinOpen(true)}
          style={{ flex: 1, alignItems: 'center', gap: 2, paddingVertical: 6 }}
        >
          <Lock size={22} color="#6B76A8" />
          <Text numberOfLines={1} style={{ fontSize: 10, fontWeight: '600', color: '#6B76A8' }}>{t.menuParent}</Text>
        </Pressable>
      </View>
      {pinOpen && (
        <KidPinModal
          mode="verify"
          onCancel={() => setPinOpen(false)}
          onDone={async () => {
            setPinOpen(false);
            await leaveKidMode();
            router.replace('/(app)/dashboard');
          }}
        />
      )}
    </>
  );
}
