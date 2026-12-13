// src/app/(app)/kids-board.tsx — Çocuk liderlik tablosu (13 Aralık 2026): XP, sonra yıldız sırasına göre ilk 50 + kendi sıran.
// Veri: GET /me/kid-tour/leaderboard. Geri: Dünya Turu (BackBar, sayfa altında).
import React from 'react';
import { ActivityIndicator, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useQuery } from '@tanstack/react-query';
import { Star } from 'lucide-react-native';
import { useLocale } from '@/i18n';
import { kidTourApi } from '@/api/kidTour';
import { boardT } from '@/lib/kidBoardStrings';
import { LexoLexaMascot } from '@/components/LexoLexaMascot';
import { BackBar } from '@/components/lexo/BackBar';
import { useThemeColors } from '@/hooks/useThemeColors';

const MEDAL = ['🥇', '🥈', '🥉'];

export default function KidsBoardScreen() {
  const { locale } = useLocale();
  const themeC = useThemeColors();
  const t = boardT(locale);
  const q = useQuery({ queryKey: ['kid-board'], queryFn: kidTourApi.board, staleTime: 30_000 });
  const top = q.data?.top ?? [];
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: themeC.background }} edges={['top']}>
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 32, gap: 8 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <LexoLexaMascot who="lexa" pose="mutlu" size={56} />
          <View style={{ flex: 1 }}>
            <Text accessibilityRole="header" style={{ color: '#fff', fontSize: 24, fontWeight: '800' }}>{t.title}</Text>
            <Text style={{ color: '#AEBBEA', fontSize: 13 }}>{t.sub}</Text>
          </View>
        </View>
        {q.isLoading && <ActivityIndicator color="#AEBBEA" style={{ marginTop: 24 }} />}
        {!q.isLoading && top.length === 0 && (
          <Text style={{ marginTop: 24, textAlign: 'center', color: '#fff', fontSize: 17, fontWeight: '800' }}>{t.empty}</Text>
        )}
        {q.data?.me && (
          <View style={{ borderRadius: 18, backgroundColor: '#FF8A3D', padding: 12, flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <Text style={{ color: '#fff', fontSize: 15, fontWeight: '800', flex: 1 }}>{t.yourRank}: #{q.data.me.rank ?? '-'}</Text>
            <Text style={{ color: '#fff', fontWeight: '800' }}>{q.data.me.xp} {t.xp}</Text>
          </View>
        )}
        {top.map((r) => (
          <View key={r.rank} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, borderRadius: 16, padding: 12, backgroundColor: r.me ? '#4C6FFF' : '#1F3A8F', borderBottomWidth: 4, borderBottomColor: 'rgba(0,0,0,0.3)' }}>
            <Text style={{ width: 36, textAlign: 'center', fontSize: r.rank <= 3 ? 24 : 16, fontWeight: '800', color: '#fff' }}>{r.rank <= 3 ? MEDAL[r.rank - 1] : r.rank}</Text>
            <View style={{ flex: 1 }}>
              <Text numberOfLines={1} style={{ color: '#fff', fontSize: 16, fontWeight: '800' }}>{r.me ? t.you : r.name}</Text>
              {r.cefr_level ? <Text style={{ color: '#AEBBEA', fontSize: 12, fontWeight: '700' }}>CEFR {r.cefr_level}</Text> : null}
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
              <Star size={14} color="#FFC83D" fill="#FFC83D" />
              <Text style={{ color: '#fff', fontWeight: '700' }}>{r.stars}</Text>
            </View>
            <Text style={{ color: '#FFC83D', fontWeight: '800', minWidth: 64, textAlign: 'right' }}>{r.xp} {t.xp}</Text>
          </View>
        ))}
        <BackBar fallback="/(app)/kids-me" />
      </ScrollView>
    </SafeAreaView>
  );
}
