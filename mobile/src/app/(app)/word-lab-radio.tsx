// src/app/(app)/word-lab-radio.tsx — "Haftalık Radyo" (Kelime Atölyesi, 9 Aralık 2026). Web: web/src/app/(app)/word-lab/radio/page.tsx
// Zayıf kelimeler sırayla seslendirilir: kelime (öğrenme dili) -> anlam (arayüz dili) -> örnek (öğrenme dili). expo-speech.
import React, { useEffect, useRef, useState } from 'react';
import { Text, View } from 'react-native';
import * as Speech from 'expo-speech';
import { useQuery } from '@tanstack/react-query';
import { useLocale } from '@/i18n';
import { wordLabT } from '@/i18n/wordLabStrings';
import { wordLabApi } from '@/api/wordLab';
import { useThemeColors } from '@/hooks/useThemeColors';
import { radius, spacing } from '@/constants/theme';
import { Btn, WLShell } from '@/components/wordlab/WLShell';

export default function WordLabRadio() {
  const { locale } = useLocale();
  const s = wordLabT(locale);
  const c = useThemeColors();
  const q = useQuery({ queryKey: ['wl-radio'], queryFn: wordLabApi.weeklyRadio });
  const [playing, setPlaying] = useState(false);
  const [cur, setCur] = useState(-1);
  const alive = useRef(false);

  const say = (text: string, language: string) =>
    new Promise<void>((res) => Speech.speak(text, { language, onDone: () => res(), onStopped: () => res(), onError: () => res() }));

  const play = async () => {
    const d = q.data;
    if (!d?.items.length) return;
    alive.current = true; setPlaying(true);
    for (let i = 0; i < d.items.length && alive.current; i++) {
      const it = d.items[i];
      setCur(i);
      await say(it.word, d.lang);
      if (!alive.current) break;
      await say(it.meaning, locale);
      if (!alive.current) break;
      if (it.example) await say(it.example, d.lang);
      await new Promise((r) => setTimeout(r, 600));
    }
    alive.current = false; setPlaying(false); setCur(-1);
  };
  const stop = () => { alive.current = false; Speech.stop(); setPlaying(false); setCur(-1); };
  useEffect(() => () => { alive.current = false; Speech.stop(); }, []);

  const d = q.data;
  return (
    <WLShell title={s.radioTitle} sub={s.radioSub} loading={q.isLoading} error={q.isError} onRetry={() => q.refetch()} empty={!!d && !d.available}>
      {d?.available && (
        <View style={{ gap: spacing.md }}>
          <Btn label={playing ? s.radioStop : s.radioPlay} onPress={playing ? stop : play} />
          {d.items.map((it, i) => (
            <View key={it.id} style={{ borderWidth: 1, borderColor: i === cur ? c.primary : c.border, backgroundColor: i === cur ? c.primarySoft : c.surface, borderRadius: radius.md, padding: spacing.sm }}>
              {i === cur && <Text style={{ color: c.primary, fontSize: 11, fontWeight: '800' }}>🔊 {s.radioNow}</Text>}
              <Text style={{ color: c.text, fontWeight: '800', fontSize: 15 }}>{it.word}</Text>
              <Text style={{ color: c.textMuted }}>{it.meaning}</Text>
            </View>
          ))}
        </View>
      )}
    </WLShell>
  );
}
