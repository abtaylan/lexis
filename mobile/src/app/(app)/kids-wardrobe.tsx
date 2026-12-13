// src/app/(app)/kids-wardrobe.tsx — Gardırop (13 Aralık 2026): Lexo/Lexa'yı XP ile açılan parçalarla giydir.
// Parça açma eşiği toplam XP (kidTourProgress). Giyilenler cihazda + DB'de (kid_tour_progress.outfit).
import React, { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocale } from '@/i18n';
import { useKidTourProgress } from '@/lib/kidTourProgress';
import { ITEMS, SLOTS, useWardrobe, type Slot } from '@/lib/kidWardrobe';
import { wardT } from '@/lib/kidWardrobeStrings';
import { DressedMascot } from '@/components/DressedMascot';
import { BackBar } from '@/components/lexo/BackBar';
import { useThemeColors } from '@/hooks/useThemeColors';

export default function KidsWardrobeScreen() {
  const { locale } = useLocale();
  const themeC = useThemeColors();
  const t = wardT(locale);
  const prog = useKidTourProgress();
  const { outfits, toggle } = useWardrobe();
  const [who, setWho] = useState<'lexo' | 'lexa'>('lexo');
  const cur = outfits[who] ?? {};
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: themeC.background }} edges={['top']}>
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 32, gap: 12 }}>
        <Text accessibilityRole="header" style={{ color: '#fff', fontSize: 24, fontWeight: '800' }}>{t.title}</Text>
        <Text style={{ color: '#AEBBEA', fontSize: 13 }}>{t.sub} · {prog.xp} XP</Text>
        <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 12 }}>
          {(['lexo', 'lexa'] as const).map((w) => (
            <Pressable key={w} accessibilityRole="button" accessibilityLabel={w} onPress={() => setWho(w)} style={{ borderRadius: 20, padding: 8, backgroundColor: who === w ? '#4C6FFF' : '#1F3A8F', borderWidth: 3, borderColor: who === w ? '#FFC83D' : 'transparent' }}>
              <DressedMascot who={w} size={who === w ? 150 : 100} outfit={outfits[w]} />
            </Pressable>
          ))}
        </View>
        {SLOTS.map((slot: Slot) => (
          <View key={slot} style={{ gap: 6 }}>
            <Text style={{ color: '#FFC83D', fontSize: 14, fontWeight: '900' }}>{t[slot]}</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              {ITEMS.filter((i) => i.slot === slot).map((it) => {
                const open = prog.xp >= it.xp;
                const on = cur[slot] === it.id;
                return (
                  <Pressable key={it.id} accessibilityRole="button" accessibilityLabel={`${it.emoji} ${open ? '' : `${it.xp} ${t.locked}`}`} disabled={!open} onPress={() => toggle(who, it)}
                    style={{ width: 84, alignItems: 'center', borderRadius: 16, paddingVertical: 10, backgroundColor: on ? '#17996B' : '#1F3A8F', opacity: open ? 1 : 0.55, borderBottomWidth: 4, borderBottomColor: 'rgba(0,0,0,0.3)' }}>
                    <Text style={{ fontSize: 34 }}>{open ? it.emoji : '🔒'}</Text>
                    {!open && <Text style={{ color: '#fff', fontSize: 11, fontWeight: '700', marginTop: 2 }}>{it.xp} XP</Text>}
                  </Pressable>
                );
              })}
            </View>
          </View>
        ))}
        <BackBar fallback="/(app)/kids-me" />
      </ScrollView>
    </SafeAreaView>
  );
}
