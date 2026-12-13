// src/app/(app)/kids-wardrobe.tsx — Gardırop (13 Aralık 2026): Lexo/Lexa'yı XP ile açılan parçalarla giydir.
// Parçalar kazanılan XP HARCANARAK satın alınır (bakiye = toplam XP − harcanan). Satın alınanlar + giyilenler cihazda + DB'de (kid_tour_progress.outfit).
import React, { useState } from 'react';
import { Alert, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocale } from '@/i18n';
import { useKidTourProgress } from '@/lib/kidTourProgress';
import { ITEMS, SLOTS, ownedSet, spentXp, useWardrobe, type Item, type Slot } from '@/lib/kidWardrobe';
import { fmtN, shopT } from '@/lib/kidWardrobeShopStrings';
import { wardT } from '@/lib/kidWardrobeStrings';
import { DressedMascot } from '@/components/DressedMascot';
import { BackBar } from '@/components/lexo/BackBar';
import { useThemeColors } from '@/hooks/useThemeColors';

export default function KidsWardrobeScreen() {
  const { locale } = useLocale();
  const themeC = useThemeColors();
  const t = wardT(locale);
  const prog = useKidTourProgress();
  const { outfits, toggle, buy } = useWardrobe();
  const sh = shopT(locale);
  const owned = ownedSet(outfits);
  const balance = Math.max(0, prog.xp - spentXp(outfits));
  const onItem = (it: Item) => {
    if (owned.has(it.id)) { toggle(who, it); return; }
    if (balance < it.xp) { Alert.alert(it.emoji, fmtN(sh.need, it.xp - balance)); return; }
    Alert.alert(it.emoji, fmtN(sh.buyQ, it.xp), [
      { text: sh.cancel, style: 'cancel' },
      { text: sh.buy, onPress: () => { if (buy(it, prog.xp)) toggle(who, it); } },
    ]);
  };
  const [who, setWho] = useState<'lexo' | 'lexa'>('lexo');
  const cur = outfits[who] ?? {};
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: themeC.background }} edges={['top']}>
      <View style={{ paddingHorizontal: 16, paddingTop: 8, paddingBottom: 8, gap: 8, borderBottomWidth: 2, borderBottomColor: 'rgba(255,255,255,0.12)' }}>
        <Text accessibilityRole="header" style={{ color: '#fff', fontSize: 24, fontWeight: '800' }}>{t.title}</Text>
        <View style={{ alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: '#FFC83D', borderRadius: 999, paddingHorizontal: 14, paddingVertical: 6 }}>
          <Text style={{ fontSize: 16 }}>🪙</Text>
          <Text style={{ color: '#3B2A00', fontWeight: '900', fontSize: 15 }}>{sh.bal}: {balance} XP</Text>
        </View>
                <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 12 }}>
          {(['lexo', 'lexa'] as const).map((w) => (
            <Pressable key={w} accessibilityRole="button" accessibilityLabel={w} onPress={() => setWho(w)} style={{ borderRadius: 20, padding: 8, backgroundColor: who === w ? '#4C6FFF' : '#1F3A8F', borderWidth: 3, borderColor: who === w ? '#FFC83D' : 'transparent' }}>
              <DressedMascot who={w} size={who === w ? 100 : 70} outfit={outfits[w]} />
            </Pressable>
          ))}
        </View>
      </View>
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 32, gap: 12 }}>
        <Text style={{ color: '#AEBBEA', fontSize: 12 }}>{sh.note}</Text>
        {SLOTS.map((slot: Slot) => (
          <View key={slot} style={{ gap: 6 }}>
            <Text style={{ color: '#FFC83D', fontSize: 14, fontWeight: '900' }}>{t[slot]}</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              {ITEMS.filter((i) => i.slot === slot).map((it) => {
                const has = owned.has(it.id);
                const afford = balance >= it.xp;
                const on = cur[slot] === it.id;
                return (
                  <Pressable key={it.id} accessibilityRole="button" accessibilityLabel={`${it.emoji} ${has ? '' : `${it.xp} XP`}`} onPress={() => onItem(it)}
                    style={{ width: 84, alignItems: 'center', borderRadius: 16, paddingVertical: 10, backgroundColor: on ? '#17996B' : '#1F3A8F', opacity: has || afford ? 1 : 0.55, borderBottomWidth: 4, borderBottomColor: 'rgba(0,0,0,0.3)' }}>
                    <Text style={{ fontSize: 34 }}>{it.emoji}</Text>
                    {!has && <Text style={{ color: afford ? '#FFC83D' : '#fff', fontSize: 11, fontWeight: '800', marginTop: 2 }}>🪙 {it.xp}</Text>}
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
