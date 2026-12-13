// src/app/(app)/kids-songs.tsx — Çocuk modu "Şarkılar" (13 Aralık 2026). Web karşılığı: web/src/app/(app)/kids/songs/page.tsx.
// Sistemdeki Lexis Clip (Müzikle Öğren) şarkıları çocuk için uygundur; seçilen dilin şarkıları seviyeye göre listelenir,
// dokununca mevcut Clip oynatıcısı o şarkıyla açılır (clip?song=<id>). Dilde şarkı yoksa "yakında gelecek". Alt sekme: BackBar YOK.
import React from 'react';
import { ActivityIndicator, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { setKidTint, useResetKidTint } from '@/store/kidTint';
import { useQuery } from '@tanstack/react-query';
import { Music2 } from 'lucide-react-native';
import { useLocale } from '@/i18n';
import { useAuth } from '@/store/auth';
import { clipsApi, type ClipSong } from '@/api/clips';
import { kidTourT } from '@/lib/kidTourStrings';
import { parkT } from '@/lib/kidParkStrings';
import { LexoLexaMascot } from '@/components/LexoLexaMascot';
import { RoadMascot } from '@/components/KidCheer';

const COL = ['#4C6FFF', '#9A4CF0', '#E0457B', '#E8731F', '#17996B', '#0E9FB5'];
const LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'] as const;

function SongCard({ s, color }: { s: ClipSong; color: string }) {
  const mins = s.duration_sec ? `${Math.floor(s.duration_sec / 60)}:${String(Math.round(s.duration_sec % 60)).padStart(2, '0')}` : '';
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={s.title}
      onPress={() => { setKidTint(color); router.push({ pathname: '/(app)/clip', params: { song: s.id } } as never); }}
      style={{ flexDirection: 'row', alignItems: 'center', gap: 12, borderRadius: 18, padding: 12, backgroundColor: color, borderBottomWidth: 5, borderBottomColor: 'rgba(0,0,0,0.28)' }}
    >
      <View style={{ width: 48, height: 48, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.25)' }}>
        <Music2 size={26} color="#fff" />
      </View>
      <View style={{ flex: 1 }}>
        <Text numberOfLines={2} style={{ color: '#fff', fontSize: 16, fontWeight: '800' }}>{s.title}</Text>
        <Text style={{ color: 'rgba(255,255,255,0.9)', fontSize: 12, fontWeight: '700' }}>{s.level}{mins ? ` · ${mins}` : ''}</Text>
      </View>
      <Text style={{ fontSize: 22 }}>▶️</Text>
    </Pressable>
  );
}

export default function KidsSongsScreen() {
  useResetKidTint();
  const { locale } = useLocale();
  const t = kidTourT(locale);
  const p = parkT(locale);
  const { user } = useAuth();
  const lang = user?.learning_lang ?? 'en';
  const songsQ = useQuery({ queryKey: ['kid-clip-songs', lang], queryFn: () => clipsApi.songs(lang), staleTime: 60_000 });
  const songs = songsQ.data ?? [];
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#14286E' }} edges={['top']}>
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 32, gap: 10 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <View style={{ width: 96, height: 64 }}>
            <RoadMascot who="lexo" pose="mutlu" size={56} variant={0} style={{ left: 0, top: 0 }} />
            <RoadMascot who="lexa" pose="mutlu" size={56} variant={1} style={{ left: 38, top: 0 }} />
          </View>
          <View style={{ flex: 1 }}>
            <Text accessibilityRole="header" style={{ fontSize: 24, fontWeight: '800', color: '#fff' }}>{t.songsTitle}</Text>
            <Text style={{ color: '#AEBBEA', fontSize: 13 }}>{p.songsHint}</Text>
          </View>
        </View>
        {songsQ.isLoading && <ActivityIndicator color="#AEBBEA" style={{ marginTop: 24 }} />}
        {!songsQ.isLoading && songs.length === 0 && (
          <View style={{ marginTop: 24, alignItems: 'center', borderRadius: 24, backgroundColor: '#1F3A8F', paddingHorizontal: 24, paddingVertical: 36 }}>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <LexoLexaMascot who="lexo" pose="uykulu" size={72} />
              <LexoLexaMascot who="lexa" pose="uykulu" size={72} />
            </View>
            <Text style={{ marginTop: 16, textAlign: 'center', fontSize: 17, fontWeight: '800', color: '#fff' }}>{p.songsNone}</Text>
          </View>
        )}
        {LEVELS.map((lv, li) => {
          const list = songs.filter((x) => x.level === lv);
          if (list.length === 0) return null;
          return (
            <View key={lv} style={{ gap: 8, marginTop: 8 }}>
              <Text style={{ color: '#FFC83D', fontSize: 14, fontWeight: '900' }}>{p.songsLevel} {lv}</Text>
              {list.map((sg, i) => <SongCard key={sg.id} s={sg} color={COL[(li + i) % COL.length]} />)}
            </View>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
}
