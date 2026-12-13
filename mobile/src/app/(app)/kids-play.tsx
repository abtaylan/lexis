// src/app/(app)/kids-play.tsx — Oyun Parkı yeni oyunları (13 Aralık 2026): Dünya Turu'ndaki soru modelleriyle 10'luk oyun turları.
// ?mode=picture|listen|type|mix. Her tur farklı kelimeler; yanlışta yıldız düşer, doğruda XP + maskot + ses. Geri: kids-reinforce.
import React, { useMemo, useRef, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { useLocale } from '@/i18n';
import { userLanguagesApi } from '@/api/languages';
import { TOUR_LANGS } from '@/lib/kidTourData';
import { buildGameQuestions, GAME_MODES, type GameMode } from '@/lib/kidQuestions';
import { cheerT } from '@/lib/kidCheerStrings';
import { parkT } from '@/lib/kidParkStrings';
import { useKidTourProgress } from '@/lib/kidTourProgress';
import { QuizRunner } from '@/components/KidQuiz';
import { LexoLexaMascot } from '@/components/LexoLexaMascot';
import { BackBar } from '@/components/lexo/BackBar';
import { useThemeColors } from '@/hooks/useThemeColors';

export default function KidsPlayScreen() {
  const { locale } = useLocale();
  const p = parkT(locale);
  const c = useThemeColors();
  const ct = cheerT(locale);
  const params = useLocalSearchParams<{ mode?: string }>();
  const mode: GameMode = GAME_MODES.includes(params.mode as GameMode) ? (params.mode as GameMode) : 'mix';
  const prog = useKidTourProgress();
  const streak = useRef(0);
  const [round, setRound] = useState(0);
  const langsQ = useQuery({ queryKey: ['kid-my-languages'], queryFn: userLanguagesApi.getAll, staleTime: 60_000 });
  const activeCode = langsQ.data?.find((l) => l.is_active)?.learning_lang;
  const lang = activeCode && TOUR_LANGS.some((l) => l.code === activeCode) ? activeCode : 'en';
  const rtl = !!TOUR_LANGS.find((l) => l.code === lang)?.rtl;
  const items = useMemo(() => buildGameQuestions(lang, mode, mode === 'mix' ? 12 : 10, round), [lang, mode, round]);
  const title = { picture: p.picture, listen: p.listen, type: p.type, mix: p.mix }[mode];
  const sub = { picture: p.pictureSub, listen: p.listenSub, type: p.typeSub, mix: p.mixSub }[mode];
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: c.background }} edges={['top']}>
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 32 }} keyboardShouldPersistTaps="handled">
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <LexoLexaMascot who={round % 2 === 0 ? 'lexo' : 'lexa'} pose="mutlu" size={52} />
          <View style={{ flex: 1 }}>
            <Text accessibilityRole="header" style={{ color: '#fff', fontSize: 22, fontWeight: '800' }}>{title}</Text>
            <Text style={{ color: '#AEBBEA', fontSize: 13 }}>{sub}</Text>
          </View>
        </View>
        <View style={{ marginTop: 14, borderRadius: 24, backgroundColor: '#fff', padding: 16 }}>
          <QuizRunner
            key={`${mode}-${round}`}
            items={items}
            lang={lang}
            rtl={rtl}
            ct={ct}
            who={round % 2 === 0 ? 'lexo' : 'lexa'}
            streak={streak}
            bonus={0}
            onXp={prog.addXp}
            onComplete={() => {}}
            onContinue={() => setRound((r) => r + 1)}
          />
        </View>
        <BackBar fallback="/(app)/kids-reinforce" />
      </ScrollView>
    </SafeAreaView>
  );
}
