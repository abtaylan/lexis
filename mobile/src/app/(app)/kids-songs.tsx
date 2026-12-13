// src/app/(app)/kids-songs.tsx — Çocuk modu "Şarkılar" (13 Aralık 2026). Web karşılığı: web/src/app/(app)/kids/songs/page.tsx.
// İlahi grubu ve Müzikle Öğren hazır olana kadar "yakında" ekranı. Çocuk modunun alt sekmesi: BackBar YOK.
import React from 'react';
import { ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocale } from '@/i18n';
import { kidTourT } from '@/lib/kidTourStrings';
import { LexoLexaMascot } from '@/components/LexoLexaMascot';

export default function KidsSongsScreen() {
  const { locale } = useLocale();
  const t = kidTourT(locale);
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#14286E' }} edges={['top']}>
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 32 }}>
        <Text accessibilityRole="header" style={{ fontSize: 24, fontWeight: '800', color: '#fff' }}>{t.songsTitle}</Text>
        <View style={{ marginTop: 32, alignItems: 'center', borderRadius: 24, backgroundColor: '#1F3A8F', paddingHorizontal: 24, paddingVertical: 40 }}>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <LexoLexaMascot who="lexo" pose="mutlu" size={84} />
            <LexoLexaMascot who="lexa" pose="mutlu" size={84} />
          </View>
          <Text style={{ marginTop: 20, textAlign: 'center', fontSize: 18, fontWeight: '800', color: '#fff' }}>{t.songsSoon}</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
