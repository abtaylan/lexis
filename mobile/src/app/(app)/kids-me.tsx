// src/app/(app)/kids-me.tsx — Çocuk modu "Ben" sekmesi (13 Aralık 2026): karakterlerin (giydirilmiş), XP / yıldız / seri / seviye / sıra kutuları,
// Gardırop ve Liderlik kısayolları. Yetişkin istatistik sayfasının (stats) yerine çocuk sekmesi buraya bağlıdır.
import React from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useState } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useLocale } from '@/i18n';
import { useAuth } from '@/store/auth';
import { statsApi } from '@/api/stats';
import { kidTourApi } from '@/api/kidTour';
import { useKidTourProgress } from '@/lib/kidTourProgress';
import { useWardrobe } from '@/lib/kidWardrobe';
import { kidMeT } from '@/lib/kidMeStrings';
import { setKidTint, useResetKidTint } from '@/store/kidTint';
import { DressedMascot } from '@/components/DressedMascot';
import { kidPremT } from '@/lib/kidPremiumStrings';
import { useKidMode } from '@/store/kidMode';
import { KidPinModal } from '@/components/kids/KidPinModal';
import { replayKidTour } from '@/components/kids/KidTour';
import { kidOnboardT } from '@/lib/kidOnboardStrings';

function Tile({ emoji, value, label, color, i }: { emoji: string; value: string; label: string; color: string; i: number }) {
  return (
    <Animated.View entering={FadeInDown.delay(80 * i).duration(350)} style={{ width: '48%', borderRadius: 20, padding: 14, backgroundColor: color, borderBottomWidth: 5, borderBottomColor: 'rgba(0,0,0,0.28)' }}>
      <Text style={{ fontSize: 26 }}>{emoji}</Text>
      <Text style={{ marginTop: 4, color: '#fff', fontSize: 26, fontWeight: '900' }}>{value}</Text>
      <Text numberOfLines={1} style={{ color: 'rgba(255,255,255,0.9)', fontSize: 13, fontWeight: '700' }}>{label}</Text>
    </Animated.View>
  );
}

export default function KidsMeScreen() {
  useResetKidTint();
  const { locale } = useLocale();
  const t = kidMeT(locale);
  const { user } = useAuth();
  const prog = useKidTourProgress();
  const { outfits } = useWardrobe();
  const stats = useQuery({ queryKey: ['kids-stats'], queryFn: statsApi.getSummary });
  const remote = useQuery({ queryKey: ['kid-tour-remote'], queryFn: kidTourApi.get, staleTime: 30_000 });
  const board = useQuery({ queryKey: ['kid-board'], queryFn: kidTourApi.board, staleTime: 30_000 });
  const starTotal = Object.values(prog.stars).reduce((a, b) => a + b, 0);
  const streak = (stats.data as { current_streak?: number } | undefined)?.current_streak ?? 0;
  const rank = board.data?.me?.rank;
  const kp = kidPremT(locale);
  const { leaveKidMode } = useKidMode();
  const [pinOpen, setPinOpen] = useState(false);
  // Premium ANA HESABA bağlı: sunucu is_premium/premium_tier/premium_until'e göre kota ve kilitleri uygular.
  const expired = !!user?.premium_until && new Date(user.premium_until).getTime() < Date.now();
  const tier = user?.is_premium && !expired ? (user.premium_tier ?? 'gold') : null;
  const tierName = tier ? kp[tier] : kp.free;
  const go = (route: string, color: string) => { setKidTint(color); router.push(route as never); };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#14286E' }} edges={['top']}>
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 32, gap: 14 }}>
        <Text accessibilityRole="header" style={{ color: '#fff', fontSize: 24, fontWeight: '800' }}>{user?.display_name ?? t.title}</Text>
        <View style={{ borderRadius: 28, backgroundColor: '#4C6FFF', paddingVertical: 18, borderBottomWidth: 6, borderBottomColor: '#2E4FD0', alignItems: 'center' }}>
          <Text style={{ color: '#fff', fontSize: 14, fontWeight: '800', marginBottom: 8 }}>{t.title}</Text>
          <View style={{ flexDirection: 'row', gap: 24, paddingTop: 14 }}>
            <DressedMascot who="lexo" size={120} outfit={outfits.lexo} />
            <DressedMascot who="lexa" size={120} outfit={outfits.lexa} />
          </View>
        </View>

        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, justifyContent: 'space-between' }}>
          <Tile i={0} emoji="⭐" value={String(prog.xp)} label={t.xp} color="#E8731F" />
          <Tile i={1} emoji="🌟" value={String(starTotal)} label={t.stars} color="#C28A00" />
          <Tile i={2} emoji="✅" value={String(prog.done.size)} label={t.topics} color="#17996B" />
          <Tile i={3} emoji="🔥" value={String(streak)} label={t.streak} color="#E0457B" />
          <Tile i={4} emoji="🎓" value={remote.data?.cefr_level ?? '-'} label={t.level} color="#9A4CF0" />
          <Tile i={5} emoji="🏆" value={rank ? `#${rank}` : '-'} label={t.rank} color="#0E9FB5" />
        </View>

        <Pressable accessibilityRole="button" disabled={tier === 'gold'} onPress={() => setPinOpen(true)} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, borderRadius: 20, padding: 14, backgroundColor: tier ? '#17996B' : '#3B4FA8', borderBottomWidth: 5, borderBottomColor: 'rgba(0,0,0,0.28)' }}>
          <Text style={{ fontSize: 30 }}>👑</Text>
          <View style={{ flex: 1 }}>
            <Text style={{ color: '#fff', fontSize: 17, fontWeight: '800' }}>{kp.member}: {tierName}</Text>
            <Text style={{ color: 'rgba(255,255,255,0.9)', fontSize: 12 }}>{tier ? kp.noAds : kp.parentHint}</Text>
          </View>
          {tier !== 'gold' ? <Text style={{ fontSize: 20 }}>🔒</Text> : null}
        </Pressable>
        <Pressable accessibilityRole="button" onPress={() => go('/(app)/kids-wardrobe', '#E0457B')} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, borderRadius: 20, padding: 14, backgroundColor: '#E0457B', borderBottomWidth: 5, borderBottomColor: 'rgba(0,0,0,0.28)' }}>
          <Text style={{ fontSize: 30 }}>👗</Text>
          <View style={{ flex: 1 }}>
            <Text style={{ color: '#fff', fontSize: 17, fontWeight: '800' }}>{t.dress}</Text>
            <Text style={{ color: 'rgba(255,255,255,0.9)', fontSize: 12 }}>{t.hint}</Text>
          </View>
        </Pressable>
        <Pressable accessibilityRole="button" onPress={replayKidTour} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, borderRadius: 20, padding: 14, backgroundColor: '#3B4A8F', borderBottomWidth: 5, borderBottomColor: 'rgba(0,0,0,0.28)' }}>
          <Text style={{ fontSize: 30 }}>🎬</Text>
          <Text style={{ flex: 1, color: '#fff', fontSize: 17, fontWeight: '800' }}>{kidOnboardT(locale).wt}</Text>
        </Pressable>
        <Pressable accessibilityRole="button" onPress={() => go('/(app)/kids-board', '#E8731F')} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, borderRadius: 20, padding: 14, backgroundColor: '#E8731F', borderBottomWidth: 5, borderBottomColor: 'rgba(0,0,0,0.28)' }}>
          <Text style={{ fontSize: 30 }}>🏆</Text>
          <Text style={{ flex: 1, color: '#fff', fontSize: 17, fontWeight: '800' }}>{t.board}</Text>
        </Pressable>
      </ScrollView>
      {pinOpen && <KidPinModal mode="verify" onCancel={() => setPinOpen(false)} onDone={async () => { setPinOpen(false); await leaveKidMode(); router.replace('/(app)/premium' as never); }} />}
    </SafeAreaView>
  );
}
