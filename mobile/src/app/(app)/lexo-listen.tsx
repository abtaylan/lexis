// src/app/(app)/lexo-listen.tsx — "Dinle ve Bul" (ALTYAPI). Telaffuz/ses bölümü tamamlanınca açılacak:
// API (`lexoGamesApi.listen`) ve backend `/cartoon/game/listen` hazır; ses dosyaları (`audio_url`)
// veya cihaz TTS'i eklenince bu ekran tur mantığıyla doldurulur.
import React from 'react';
import { Text, View } from 'react-native';
import { useLocale } from '@/i18n';
import { useThemeColors } from '@/hooks/useThemeColors';
import { spacing } from '@/constants/theme';
import { gamesT } from '@/api/lexoGames';
import { GameFrame } from '@/components/lexo/GameFrame';
import { AnimatedMascot } from '@/components/lexo/AnimatedMascot';

export default function ListenScreen() {
  const { locale } = useLocale();
  const g = gamesT(locale);
  const c = useThemeColors();
  return (
    <GameFrame g={g} emoji="🎧" title={g.listenName}>
      <View style={{ alignItems: 'center', paddingVertical: spacing.xl }}>
        <AnimatedMascot who="lexa" pose="bekliyor" size={110} anim="idle" />
        <Text style={{ color: c.textMuted, textAlign: 'center', marginTop: spacing.md }}>{g.listenSoon}</Text>
      </View>
    </GameFrame>
  );
}
