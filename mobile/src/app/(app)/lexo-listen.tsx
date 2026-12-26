// src/app/(app)/lexo-listen.tsx — "Dinle ve Bul" (7 Aralık 2026'da açıldı): kelimeyi duy, doğru yazılışı seç.
// Mikrofon gerekmez; cihaz TTS'i (İngilizce) kullanır. Ses dosyası (audio_url) eklenince burası onu tercih edebilir.
import React, { useCallback, useEffect, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import * as Speech from 'expo-speech';
import { prepareTtsSession, releaseTtsSession, speakWord } from '@/lib/tts';
import { useQuery } from '@tanstack/react-query';
import { Volume2 } from 'lucide-react-native';
import { useLocale } from '@/i18n';
import { useThemeColors } from '@/hooks/useThemeColors';
import { radius, spacing } from '@/constants/theme';
import { gamesT, lexoGamesApi } from '@/api/lexoGames';
import { GameFrame, ResultCard, BigButton, PromptCard } from '@/components/lexo/GameFrame';
import { AnimatedMascot } from '@/components/lexo/AnimatedMascot';
import { withSource } from '@/components/lexo/SourcePicker';
import { gameSourceParam } from '@/store/gameSource';
import { ttsLang } from '@/lib/gameText';

function ListenScreen() {
  const { locale } = useLocale();
  const g = gamesT(locale);
  const c = useThemeColors();
  const [session, setSession] = useState(0);
  const q = useQuery({ queryKey: ['lexo-game', 'listen', session, gameSourceParam() ?? 'system'], queryFn: () => lexoGamesApi.listen(6), staleTime: Infinity, gcTime: 0 });
  const rounds = q.data?.rounds ?? [];
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [score, setScore] = useState(0);

  const cur = rounds[idx];
  const over = rounds.length > 0 && idx >= rounds.length;

  const speak = useCallback((text: string, lang?: string) => { void speakWord(text, ttsLang(lang)); }, []);

  // Ekran açıkken iOS ses oturumunu açık tut: ilk kelimenin başı kesilmesin (bkz. lib/tts.ts).
  useEffect(() => { void prepareTtsSession(); return () => releaseTtsSession(); }, []);

  // Seslendirme OTOMATİK başlamaz; kullanıcı ses ikonuna dokununca çalar (8 Aralık 2026 kararı).
  useEffect(() => () => { try { Speech.stop(); } catch { /* sessiz */ } }, [cur]);

  const pick = (opt: string) => {
    if (!cur || picked) return;
    setPicked(opt);
    if (opt === cur.answer) setScore((s) => s + 1);
  };
  const next = () => { setIdx((i) => i + 1); setPicked(null); };
  const again = () => { setIdx(0); setPicked(null); setScore(0); setSession((s) => s + 1); };
  const ok = picked !== null && picked === cur?.answer;

  return (
    <GameFrame g={g} emoji="🎧" title={g.listenName} loading={q.isLoading} error={q.isError} empty={!q.isLoading && rounds.length < 3}>
      {!over && cur ? (
        <View style={{ gap: spacing.md }}>
          <PromptCard>
            <Text style={{ fontSize: 11, fontWeight: '700', color: c.textMuted, letterSpacing: 1 }}>{g.round} {idx + 1}/{rounds.length}</Text>
            <AnimatedMascot who="lexa" pose={picked === null ? 'bekliyor' : ok ? 'mutlu' : 'saskin'} size={80}
              anim={picked === null ? 'idle' : ok ? 'bounce' : 'shake'} trigger={`${idx}-${picked}`} />
            <Pressable onPress={() => speak(cur.tts_text, cur.lang)} accessibilityRole="button" accessibilityLabel={g.hearAgain}
              style={{ width: 72, height: 72, borderRadius: 36, backgroundColor: '#334155', alignItems: 'center', justifyContent: 'center', marginTop: spacing.sm }}>
              <Volume2 color="#FFFFFF" size={32} />
            </Pressable>
            <Text style={{ fontSize: 13, color: c.textMuted, marginTop: spacing.sm, textAlign: 'center' }}>{g.listenPrompt}</Text>
          </PromptCard>
          <View style={{ gap: spacing.sm }}>
            {cur.options.map((opt) => {
              const isAnswer = opt === cur.answer;
              const isPicked = picked === opt;
              const border = picked === null ? c.border : isAnswer ? '#16A34A' : isPicked ? '#DC2626' : c.border;
              const bg = picked === null ? c.surface : isAnswer ? '#DCFCE7' : isPicked ? '#FEE2E2' : c.surface;
              return (
                <Pressable key={opt} disabled={picked !== null} onPress={() => pick(opt)}
                  style={{ borderWidth: 2, borderColor: border, backgroundColor: bg, borderRadius: radius.lg, paddingVertical: 14, paddingHorizontal: spacing.md }}>
                  <Text style={{ color: picked !== null && !isAnswer && !isPicked ? c.textMuted : '#0F172A', fontWeight: '800', fontSize: 17, textAlign: 'center' }}>{opt}</Text>
                </Pressable>
              );
            })}
          </View>
          {picked !== null ? (
            <View style={{ gap: spacing.sm }}>
              <Text style={{ textAlign: 'center', fontWeight: '700', color: ok ? '#3B6D11' : '#DC2626' }}>{ok ? g.correct : `${g.answerWas}: ${cur.answer}`}</Text>
              <BigButton label={idx + 1 >= rounds.length ? g.finish : g.next} color="#334155" onPress={next} />
            </View>
          ) : null}
        </View>
      ) : (
        <ResultCard g={g} emoji="🎧" title={g.listenDone} lines={[g.score.replace('{c}', String(score)).replace('{t}', String(rounds.length))]} color="#334155" onAgain={again} game="listen" score={score} total={rounds.length} />
      )}
    </GameFrame>
  );
}

export default withSource(ListenScreen);
