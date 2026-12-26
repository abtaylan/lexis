// src/app/(app)/lexo-lang.tsx — "Hangi Dil?" (D3, 26 Aralık 2026): cümleyi dinle, 13 dilden hangisi olduğunu bul.
// Cihaz TTS'i kullanılır; cihazda o dilin sesi yoksa cümle yazılı gösterilir.
import React, { useEffect, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import * as Speech from 'expo-speech';
import { useQuery } from '@tanstack/react-query';
import { Volume2 } from 'lucide-react-native';
import { useLocale } from '@/i18n';
import { useThemeColors } from '@/hooks/useThemeColors';
import { radius, spacing } from '@/constants/theme';
import { gamesT, lexoGamesApi } from '@/api/lexoGames';
import { GameFrame, ResultCard, BigButton, PromptCard } from '@/components/lexo/GameFrame';
import { AnimatedMascot } from '@/components/lexo/AnimatedMascot';
import { prepareTtsSession, releaseTtsSession, speakWord } from '@/lib/tts';
import { ttsLang } from '@/lib/gameText';
import { NATIVE_NAMES, hasVoice, langName, whichT, type WhichMode } from '@/lib/whichLang';

const COLOR = '#115E59';

export default function WhichLangScreen() {
  const { locale } = useLocale();
  const g = gamesT(locale);
  const t = whichT(locale);
  const c = useThemeColors();
  const [mode, setMode] = useState<WhichMode | null>(null);
  const [session, setSession] = useState(0);
  const q = useQuery({ queryKey: ['lexo-game', 'lang', mode, locale, session], queryFn: () => lexoGamesApi.whichLang(mode as WhichMode, locale), enabled: !!mode, staleTime: Infinity, gcTime: 0 });
  const rounds = q.data ?? [];
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [voices, setVoices] = useState<string[]>([]);

  const cur = rounds[idx];
  const over = rounds.length > 0 && idx >= rounds.length;

  useEffect(() => {
    void prepareTtsSession();
    Speech.getAvailableVoicesAsync().then((v) => setVoices(v.map((x) => x.language))).catch(() => {});
    return () => releaseTtsSession();
  }, []);
  useEffect(() => () => { try { Speech.stop(); } catch { /* sessiz */ } }, [cur]);

  const start = (m: WhichMode) => { setIdx(0); setPicked(null); setScore(0); setMode(m); setSession((s) => s + 1); };
  const pick = (opt: string) => {
    if (!cur || picked) return;
    setPicked(opt);
    if (opt === cur.lang) setScore((s) => s + 1);
  };
  const next = () => { setIdx((i) => i + 1); setPicked(null); };
  const ok = picked !== null && picked === cur?.lang;
  const voiced = cur ? hasVoice(voices, cur.lang) : true;

  return (
    <GameFrame g={g} emoji="🌍" title={g.langName} noSource loading={!!mode && q.isLoading} error={q.isError} empty={!!mode && !q.isLoading && !q.isError && rounds.length < 3} emptyText={g.empty}>
      {!mode ? (
        <View style={{ gap: spacing.md }}>
          <PromptCard>
            <AnimatedMascot who="lexo" pose="dusunuyor" size={90} anim="idle" trigger="ready" />
            <Text style={{ color: c.textMuted, textAlign: 'center', marginTop: spacing.sm }}>{t.intro}</Text>
          </PromptCard>
          <BigButton label={t.normal} color="#0D9488" onPress={() => start('normal')} />
          <BigButton label={t.hard} color={COLOR} onPress={() => start('hard')} />
        </View>
      ) : !over && cur ? (
        <View style={{ gap: spacing.md }}>
          <PromptCard>
            <Text style={{ fontSize: 11, fontWeight: '700', color: c.textMuted, letterSpacing: 1 }}>{g.round} {idx + 1}/{rounds.length}</Text>
            <AnimatedMascot who="lexo" pose={picked === null ? 'bekliyor' : ok ? 'mutlu' : 'saskin'} size={70}
              anim={picked === null ? 'idle' : ok ? 'bounce' : 'shake'} trigger={`${idx}-${picked}`} />
            {voiced ? (
              <>
                <Pressable onPress={() => void speakWord(cur.text, ttsLang(cur.lang))} accessibilityRole="button" accessibilityLabel={t.listen}
                  style={{ width: 72, height: 72, borderRadius: 36, backgroundColor: COLOR, alignItems: 'center', justifyContent: 'center', marginTop: spacing.sm }}>
                  <Volume2 color="#FFFFFF" size={32} />
                </Pressable>
                <Pressable onPress={() => void speakWord(cur.text, ttsLang(cur.lang), undefined, 0.6)} style={{ padding: spacing.sm }}>
                  <Text style={{ color: c.textMuted, fontWeight: '700' }}>🐢 {t.slow}</Text>
                </Pressable>
              </>
            ) : (
              <Text style={{ color: c.textMuted, fontSize: 12, textAlign: 'center', marginTop: spacing.sm }}>{t.noVoice}</Text>
            )}
            {!voiced || picked !== null ? <Text style={{ color: c.text, fontSize: 19, fontWeight: '700', textAlign: 'center', marginTop: spacing.sm }}>{cur.text}</Text> : null}
            {picked !== null && cur.meaning ? <Text style={{ color: c.textMuted, textAlign: 'center', marginTop: 4 }}>{t.meaning}: {cur.meaning}</Text> : null}
            <Text style={{ fontSize: 13, color: c.textMuted, marginTop: spacing.sm, textAlign: 'center' }}>{t.question}</Text>
          </PromptCard>
          <View style={{ gap: spacing.sm }}>
            {cur.options.map((opt) => {
              const isAnswer = opt === cur.lang;
              const isPicked = picked === opt;
              const border = picked === null ? c.border : isAnswer ? '#16A34A' : isPicked ? '#DC2626' : c.border;
              const bg = picked === null ? c.surface : isAnswer ? '#DCFCE7' : isPicked ? '#FEE2E2' : c.surface;
              const fg = picked === null ? c.text : isAnswer || isPicked ? '#0F172A' : c.textMuted;
              return (
                <Pressable key={opt} disabled={picked !== null} onPress={() => pick(opt)}
                  style={{ borderWidth: 2, borderColor: border, backgroundColor: bg, borderRadius: radius.lg, paddingVertical: 12, paddingHorizontal: spacing.md }}>
                  <Text style={{ color: fg, fontWeight: '800', fontSize: 17, textAlign: 'center' }}>{langName(opt, locale)}</Text>
                  {NATIVE_NAMES[opt] !== langName(opt, locale) ? <Text style={{ color: fg, fontSize: 12, textAlign: 'center', opacity: 0.7 }}>{NATIVE_NAMES[opt]}</Text> : null}
                </Pressable>
              );
            })}
          </View>
          {picked !== null ? (
            <View style={{ gap: spacing.sm }}>
              <Text style={{ textAlign: 'center', fontWeight: '700', color: ok ? '#3B6D11' : '#DC2626' }}>{ok ? t.right : `${t.answer}: ${langName(cur.lang, locale)}`}</Text>
              <BigButton label={idx + 1 >= rounds.length ? g.finish : g.next} color={COLOR} onPress={next} />
            </View>
          ) : null}
        </View>
      ) : over ? (
        <ResultCard g={g} emoji="🌍" title={g.langDone} lines={[g.score.replace('{c}', String(score)).replace('{t}', String(rounds.length))]} color={COLOR} onAgain={() => { setMode(null); setIdx(0); }} game="lang" score={score} total={rounds.length} />
      ) : null}
    </GameFrame>
  );
}
