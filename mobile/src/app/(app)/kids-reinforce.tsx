// src/app/(app)/kids-reinforce.tsx — Çocuk modu "Pekiştir" merkezi (12 Aralık 2026). Web: kids/reinforce/page.tsx.
// Yalnızca kelime kartı değil: tekrar (kartlar, mini sınav, Kelime Atölyesi etkinlikleri) + oyunla pekiştirme
// (eşleştirme, harf dizme, dinle-bul, boşluk doldur…). Sosyal/rekabet etkinlikleri bilerek yok.
import { teachT } from '@/i18n/teachStrings';
import { FOCUS_STRINGS } from '@/i18n/focusStrings';
import React from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { setKidTint, useResetKidTint } from '@/store/kidTint';
import { useQuery } from '@tanstack/react-query';
import { useLocale } from '@/i18n';
import { kidT } from '@/lib/kidStrings';
import { GAMES, gamesT, lexoGamesApi } from '@/api/lexoGames';
import { wordLabT } from '@/i18n/wordLabStrings';
import { wordSetT } from '@/i18n/wordSetStrings';
import { LexoLexaMascot } from '@/components/LexoLexaMascot';
import { parkT } from '@/lib/kidParkStrings';
import { upper } from '@/lib/kidText';

interface Act { route: string; emoji: string; color: string; title: string; sub?: string }

function ActCard({ a }: { a: Act }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={a.title}
      onPress={() => { setKidTint(a.color); router.push(a.route as never); }}
      style={{ flexDirection: 'row', alignItems: 'center', gap: 12, borderRadius: 16, padding: 12, backgroundColor: a.color, borderBottomWidth: 4, borderBottomColor: 'rgba(0,0,0,0.25)' }}
    >
      <View style={{ width: 48, height: 48, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.2)' }}>
        <Text style={{ fontSize: 24 }}>{a.emoji}</Text>
      </View>
      <View style={{ flex: 1 }}>
        <Text numberOfLines={1} style={{ color: '#fff', fontSize: 16, fontWeight: '800' }}>{a.title}</Text>
        {a.sub ? <Text numberOfLines={1} style={{ color: 'rgba(255,255,255,0.85)', fontSize: 12 }}>{a.sub}</Text> : null}
      </View>
    </Pressable>
  );
}

export default function KidsReinforceScreen() {
  useResetKidTint();
  const { locale } = useLocale();
  const t = kidT(locale);
  const g = gamesT(locale) as unknown as Record<string, string>;
  const wl = wordLabT(locale);
  const ws = wordSetT(locale);
  const pk = parkT(locale);
  const status = useQuery({ queryKey: ['lexo-game-status'], queryFn: () => lexoGamesApi.status(), staleTime: 30_000 });
  const done = status.data?.daily_done ?? false;

  const review: Act[] = [
    { route: '/(app)/homework', emoji: '📝', color: '#7C3AED', title: teachT(locale).homework },
    { route: '/(app)/word-sets', emoji: '📦', color: '#E8731F', title: ws.kidTitle, sub: ws.sub },
    { route: '/(app)/flashcards', emoji: '🗂️', color: '#4C6FFF', title: t.actCards },
    { route: '/(app)/quiz', emoji: '📝', color: '#7B5CFA', title: t.actQuiz },
    { route: '/(app)/word-lab-teach', emoji: '🎓', color: '#2FB8A8', title: wl.teachTitle },
    { route: '/(app)/word-lab-map', emoji: '🗺️', color: '#0EA5E9', title: wl.mapTitle },
    { route: '/(app)/word-lab-radio', emoji: '📻', color: '#F59E0B', title: wl.radioTitle },
    { route: '/(app)/word-lab-card', emoji: '🩹', color: '#EC4899', title: wl.cardTitle },
    { route: '/(app)/focus', emoji: '⏱️', color: '#17996B', title: (FOCUS_STRINGS[locale] ?? FOCUS_STRINGS.en).nav },
  ];
  const fresh: Act[] = [
    { route: '/(app)/kids-play?mode=picture', emoji: '🖼️', color: '#E0457B', title: pk.picture, sub: pk.pictureSub },
    { route: '/(app)/kids-play?mode=listen', emoji: '👂', color: '#9A4CF0', title: pk.listen, sub: pk.listenSub },
    { route: '/(app)/kids-play?mode=type', emoji: '⌨️', color: '#0E9FB5', title: pk.type, sub: pk.typeSub },
    { route: '/(app)/kids-play?mode=mix', emoji: '🎲', color: '#E8731F', title: pk.mix, sub: pk.mixSub },
  ];
  const play: Act[] = GAMES.filter((x) => (x.section === 'words' || x.section === 'story') && !x.soon).map((x) => ({
    route: x.route,
    emoji: x.emoji,
    color: x.from,
    title: g[x.name],
    sub: g[x.desc],
  }));

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#14286E' }} edges={['top']}>
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 32, gap: 12 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <View style={{ flexDirection: 'row' }}>
            <LexoLexaMascot who="lexo" pose="mutlu" size={52} />
            <LexoLexaMascot who="lexa" pose="merhaba" size={52} style={{ marginLeft: -12 }} />
          </View>
          <View style={{ flex: 1 }}>
            <Text accessibilityRole="header" style={{ color: '#fff', fontSize: 24, fontWeight: '800' }}>{t.menuReinforce}</Text>
            <Text style={{ color: '#AEBBEA', fontSize: 13 }}>{t.reinforceSub}</Text>
          </View>
        </View>

        <Pressable
          accessibilityRole="button"
          onPress={() => router.push('/(app)/lexo-daily' as never)}
          style={{ flexDirection: 'row', alignItems: 'center', gap: 12, borderRadius: 16, padding: 16, backgroundColor: '#EF4444', borderBottomWidth: 4, borderBottomColor: 'rgba(0,0,0,0.25)' }}
        >
          <Text style={{ fontSize: 36 }}>🔥</Text>
          <View style={{ flex: 1 }}>
            <Text style={{ color: '#fff', fontSize: 16, fontWeight: '800' }}>{g.dailyName}</Text>
            <Text style={{ color: 'rgba(255,255,255,0.9)', fontSize: 12 }}>{done ? g.todayDone : g.dailyDesc}</Text>
          </View>
        </Pressable>

        {fresh.map((a) => <ActCard key={a.route} a={a} />)}

        <Text style={{ marginTop: 8, color: '#AEBBEA', fontSize: 12, fontWeight: '800', letterSpacing: 1 }}>{upper(t.secReview, locale)}</Text>
        {review.map((a) => <ActCard key={a.route} a={a} />)}

        <Text style={{ marginTop: 8, color: '#AEBBEA', fontSize: 12, fontWeight: '800', letterSpacing: 1 }}>{upper(t.secPlay, locale)}</Text>
        {play.map((a) => <ActCard key={a.route} a={a} />)}
      </ScrollView>
    </SafeAreaView>
  );
}
