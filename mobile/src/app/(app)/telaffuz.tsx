// src/app/(app)/telaffuz.tsx — Telaffuz bölümü (Aralık 2026). Duolingo benzeri: dinle, söyle, anında geri bildirim.
// Üç etkinlik, hepsi mevcut /games/sessions akışını kullanır (yeni uç nokta yok):
//   listen_pick  -> session mode 'multiple_choice' (word_to_meaning): kelimeyi DUY, anlamını seç. Mikrofon gerekmez.
//   speaking     -> session mode 'speaking': kelimeyi duy/gör, SÖYLE.
//   speak_recall -> session mode 'speak_recall': anlamı gör, hedef dildeki kelimeyi SÖYLE.
// Ses tanıma CİHAZ İÇİ (expo-speech-recognition, requiresOnDeviceRecognition). Ses kaydı sunucuya gitmez;
// sunucuya yalnızca is_correct gider. XP kuralı: yalnızca İLK denemede doğruysa (sunucu zaten uyguluyor);
// bu yüzden her kelimede sonuç SADECE ilk denemede gönderilir, sonraki denemeler serbest pratiktir.
// Yaş kapısını geçemeyen (13 yaş altı) veya cevabı olmayan hesaplarda konuşma etkinlikleri kapalıdır.
// Bkz. docs/telaffuz-plani.md.
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Platform, Pressable, Text, View } from 'react-native';
import * as Speech from 'expo-speech';
import { ExpoSpeechRecognitionModule, useSpeechRecognitionEvent } from 'expo-speech-recognition';
import { useQueryClient } from '@tanstack/react-query';
import { Mic, Volume2 } from 'lucide-react-native';
import { useLocale } from '@/i18n';
import { useAuth } from '@/store/auth';
import { useThemeColors } from '@/hooks/useThemeColors';
import { radius, spacing } from '@/constants/theme';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { Card } from '@/components/ui/Card';
import { BackBar } from '@/components/lexo/BackBar';
import { gamesApi } from '@/api/games';
import { getAgeGateAnswer } from '@/lib/ageGate';
import { judgeSpeech, type SpeechJudgement } from '@/lib/speechScore';
import type { GameFinishResult, GameMode, NextWordResult } from '@/api/types';

type Activity = 'listen_pick' | 'speaking' | 'speak_recall';
type Stage = 'menu' | 'loading' | 'playing' | 'done' | 'error';

const ROUNDS = 10;

// Aşama 1: yalnızca Türkçe ve İngilizce (docs/telaffuz-plani.md §1). "Dinle ve seç" her dilde çalışır.
const RECOGNITION_LOCALE: Record<string, string> = { en: 'en-US', tr: 'tr-TR' };
const TTS_LOCALE: Record<string, string> = {
  en: 'en-US', tr: 'tr-TR', de: 'de-DE', fr: 'fr-FR', es: 'es-ES', it: 'it-IT', ja: 'ja-JP',
  ar: 'ar-SA', ru: 'ru-RU', pt: 'pt-PT', nl: 'nl-NL', ko: 'ko-KR', zh: 'zh-CN',
};

const STR = {
  tr: {
    title: 'Telaffuz', sub: 'Dinle, söyle, anında geri bildirim al.',
    listenPick: 'Dinle ve seç', listenPickDesc: 'Kelimeyi duy, anlamını bul. Mikrofon gerekmez.',
    speaking: 'Dinle ve söyle', speakingDesc: 'Kelimeyi duy ve sen de söyle.',
    speakRecall: 'Gör ve söyle', speakRecallDesc: 'Anlamı gör, kelimeyi söyle. Daha zor.',
    soon: 'Bu dil için konuşma etkinliği yakında. Şimdilik Türkçe ve İngilizce.',
    childOff: 'Konuşma etkinlikleri bu hesapta kapalı.',
    noSupport: 'Bu cihaz cihaz içi konuşma tanımayı desteklemiyor.',
    tapMic: 'Mikrofona dokun ve söyle', listening: 'Dinliyorum…', heard: 'Duyduğum',
    again: 'Tekrar dene (pratik)', next: 'Sonraki', skip: 'Geç', hear: 'Dinle',
    good: 'Harika!', miss: 'Neredeyse', answerWas: 'Doğrusu', scoreLbl: 'Puan',
    noHear: 'Seni duyamadım, tekrar dene.', denied: 'Mikrofon veya konuşma tanıma izni gerekli. Ayarlardan açabilirsin.',
    langNo: 'Bu dil cihazında çevrimdışı desteklenmiyor.', genericErr: 'Bir sorun oluştu.',
    practiceNote: 'Bu deneme pratik, puana yazılmaz.',
    doneTitle: 'Tamamlandı', doneScore: 'Doğru', doneXp: 'Kazanılan XP', playAgain: 'Tekrar oyna', menu: 'Menü',
    loading: 'Hazırlanıyor…', retry: 'Tekrar dene',
  },
  en: {
    title: 'Pronunciation', sub: 'Listen, speak, get instant feedback.',
    listenPick: 'Listen & choose', listenPickDesc: 'Hear the word, find its meaning. No microphone needed.',
    speaking: 'Listen & speak', speakingDesc: 'Hear the word and say it yourself.',
    speakRecall: 'See & speak', speakRecallDesc: 'See the meaning, say the word. Harder.',
    soon: 'Speaking activities for this language are coming soon. English and Turkish for now.',
    childOff: 'Speaking activities are turned off for this account.',
    noSupport: 'This device does not support on-device speech recognition.',
    tapMic: 'Tap the microphone and speak', listening: 'Listening…', heard: 'I heard',
    again: 'Try again (practice)', next: 'Next', skip: 'Skip', hear: 'Listen',
    good: 'Great!', miss: 'Almost', answerWas: 'Correct', scoreLbl: 'Score',
    noHear: 'I could not hear you, try again.', denied: 'Microphone and speech recognition permission is required. You can enable it in Settings.',
    langNo: 'This language is not supported offline on your device.', genericErr: 'Something went wrong.',
    practiceNote: 'This try is practice only and is not scored.',
    doneTitle: 'Finished', doneScore: 'Correct', doneXp: 'XP earned', playAgain: 'Play again', menu: 'Menu',
    loading: 'Getting ready…', retry: 'Try again',
  },
} as const;
type Strings = Record<keyof (typeof STR)['en'], string>;

export default function TelaffuzScreen() {
  const { locale } = useLocale();
  const t: Strings = locale === 'tr' ? STR.tr : STR.en;
  const c = useThemeColors();
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const learningLang = user?.learning_lang ?? 'en';
  const recogLocale = RECOGNITION_LOCALE[learningLang];
  const ttsLocale = TTS_LOCALE[learningLang];

  const [stage, setStage] = useState<Stage>('menu');
  const [activity, setActivity] = useState<Activity | null>(null);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [current, setCurrent] = useState<NextWordResult | null>(null);
  const [round, setRound] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [xp, setXp] = useState(0);
  const [finish, setFinish] = useState<GameFinishResult | null>(null);

  // konuşma etkinliği durumu
  const [childBlocked, setChildBlocked] = useState(true); // yaş cevabı bilinmiyorsa güvenli taraf: kapalı
  const [onDevice, setOnDevice] = useState(false);
  const [listening, setListening] = useState(false);
  const [judgement, setJudgement] = useState<SpeechJudgement | null>(null);
  const [submitted, setSubmitted] = useState(false); // bu kelimenin SONUCU sunucuya gitti mi (ilk deneme)
  const [message, setMessage] = useState('');
  // dinle ve seç
  const [selectedText, setSelectedText] = useState<string | null>(null);

  const startedAt = useRef<number>(0);
  const alive = useRef(true);
  useEffect(() => () => { alive.current = false; Speech.stop(); try { ExpoSpeechRecognitionModule.abort(); } catch { /* sessiz */ } }, []);

  useEffect(() => {
    (async () => {
      const ans = await getAgeGateAnswer();
      setChildBlocked(!ans || ans.isChild);
    })();
    try {
      setOnDevice(Platform.OS !== 'web' && ExpoSpeechRecognitionModule.supportsOnDeviceRecognition());
    } catch {
      setOnDevice(false);
    }
  }, []);

  const speakingAvailable = !childBlocked && onDevice && !!recogLocale;

  const speak = useCallback((text: string) => {
    if (!text) return;
    try {
      Speech.stop();
      Speech.speak(text, { language: ttsLocale, onError: () => { try { Speech.speak(text); } catch { /* sessiz */ } } });
    } catch { /* sessiz */ }
  }, [ttsLocale]);

  // ── konuşma tanıma olayları ──
  const spokenRef = useRef<(alts: string[]) => void>(() => {});
  useSpeechRecognitionEvent('result', (e) => {
    if (!e.isFinal) return;
    const alts = e.results.map((r) => r.transcript).filter(Boolean);
    if (alts.length === 0) return;
    spokenRef.current(alts);
  });
  useSpeechRecognitionEvent('end', () => setListening(false));
  useSpeechRecognitionEvent('error', (e) => {
    setListening(false);
    if (e.error === 'not-allowed') setMessage(t.denied);
    else if (e.error === 'language-not-supported' || e.error === 'service-not-allowed') setMessage(t.langNo);
    else if (e.error === 'no-speech' || e.error === 'speech-timeout') setMessage(t.noHear);
    else if (e.error !== 'aborted') setMessage(t.genericErr);
  });

  const loadNext = useCallback(async (sid: string, nextRound: number, act: Activity) => {
    try {
      if (nextRound >= ROUNDS) {
        const fin = await gamesApi.finishSession(sid);
        if (!alive.current) return;
        setFinish(fin);
        setStage('done');
        return;
      }
      const nw = await gamesApi.nextWord(sid);
      if (!alive.current) return;
      if (nw.finished || !nw.word) {
        const fin = await gamesApi.finishSession(sid);
        if (!alive.current) return;
        setFinish(fin);
        setStage('done');
        return;
      }
      setCurrent(nw);
      setRound(nextRound);
      setJudgement(null);
      setSubmitted(false);
      setSelectedText(null);
      setMessage('');
      startedAt.current = Date.now();
      setStage('playing');
      if (act !== 'speak_recall') speak(nw.word);
    } catch {
      if (alive.current) setStage('error');
    }
  }, [speak]);

  const start = async (act: Activity) => {
    setActivity(act);
    setStage('loading');
    setRound(0); setCorrectCount(0); setXp(0); setFinish(null); setCurrent(null);
    const mode: GameMode = act === 'listen_pick' ? 'multiple_choice' : act;
    const direction = act === 'listen_pick' ? 'word_to_meaning' : 'meaning_to_word';
    try {
      const session = await gamesApi.createSession(mode, 'general', direction);
      setSessionId(session.id);
      await loadNext(session.id, 0, act);
    } catch {
      setStage('error');
    }
  };

  const submit = async (isCorrect: boolean) => {
    if (!sessionId || !current) return;
    setSubmitted(true);
    if (isCorrect) setCorrectCount((n) => n + 1);
    try {
      const res = await gamesApi.submitAttempt(sessionId, {
        word_id: current.word_id ?? undefined,
        general_word_id: current.general_word_id ?? undefined,
        is_correct: isCorrect,
        time_taken_ms: Date.now() - startedAt.current,
      });
      setXp((x) => x + res.xp_awarded);
      queryClient.invalidateQueries({ queryKey: ['xp'] });
      queryClient.invalidateQueries({ queryKey: ['stats-summary'] });
    } catch { /* sessiz */ }
  };

  const goNext = () => {
    if (!sessionId || !activity) return;
    loadNext(sessionId, round + 1, activity);
  };

  // Konuşma sonucu: SADECE ilk deneme sunucuya gider; sonrakiler serbest pratik.
  function handleSpoken(alts: string[]) {
    if (!current?.word) return;
    const j: SpeechJudgement = judgeSpeech(alts, current.word, learningLang);
    setJudgement(j);
    setMessage('');
    if (!submitted) submit(j.correct);
    if (j.correct) setTimeout(() => { if (alive.current) goNext(); }, 1400);
  }
  spokenRef.current = handleSpoken;

  const startListening = async () => {
    if (listening || !recogLocale) return;
    setMessage('');
    try {
      const perm = await ExpoSpeechRecognitionModule.requestPermissionsAsync();
      if (!perm.granted) { setMessage(t.denied); return; }
      Speech.stop();
      setListening(true);
      ExpoSpeechRecognitionModule.start({
        lang: recogLocale,
        interimResults: false,
        maxAlternatives: 5,
        requiresOnDeviceRecognition: true, // ses cihazdan çıkmaz; desteklenmiyorsa 'language-not-supported' döner
        continuous: false,
        // contextualStrings KASITLI OLARAK verilmiyor: tanıyıcıyı hedef kelimeye yönlendirmek yanlış telaffuzu "düzeltip" puanı şişirir.
      });
    } catch {
      setListening(false);
      setMessage(t.genericErr);
    }
  };

  const skip = async () => {
    if (!submitted) await submit(false);
    goNext();
  };

  // ── Dinle ve seç cevabı (multiple_choice word_to_meaning: doğru = anlam metni) ──
  const pickOption = async (text: string) => {
    if (selectedText || !current) return;
    setSelectedText(text);
    const ok = text === current.meaning;
    await submit(ok);
    setTimeout(() => { if (alive.current) goNext(); }, ok ? 900 : 1600);
  };

  // ───────────────────────── render ─────────────────────────
  const Tile = ({ icon, title, desc, disabled, onPress }: { icon: React.ReactNode; title: string; desc: string; disabled?: boolean; onPress: () => void }) => (
    <Pressable onPress={onPress} disabled={disabled} style={{ opacity: disabled ? 0.45 : 1 }}>
      <Card style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginBottom: spacing.sm }}>
        <View style={{ width: 44, height: 44, borderRadius: radius.lg, backgroundColor: c.primarySoft ?? c.surface, alignItems: 'center', justifyContent: 'center' }}>{icon}</View>
        <View style={{ flex: 1 }}>
          <Text style={{ color: c.text, fontWeight: '800', fontSize: 15 }}>{title}</Text>
          <Text style={{ color: c.textMuted, fontSize: 12, marginTop: 2 }}>{desc}</Text>
        </View>
      </Card>
    </Pressable>
  );

  const backBar = <BackBar fallback="/(app)/game" onPress={stage === 'menu' ? undefined : () => { Speech.stop(); setStage('menu'); }} />;

  if (stage === 'menu') {
    const speakNote = childBlocked ? t.childOff : !recogLocale ? t.soon : !onDevice ? t.noSupport : '';
    return (
      <ScreenContainer>
        <Text style={{ color: c.text, fontSize: 22, fontWeight: '800' }}>{t.title}</Text>
        <Text style={{ color: c.textMuted, fontSize: 13, marginBottom: spacing.md }}>{t.sub}</Text>
        <Tile icon={<Volume2 color={c.primary} size={22} />} title={t.listenPick} desc={t.listenPickDesc} onPress={() => start('listen_pick')} />
        <Tile icon={<Mic color={c.primary} size={22} />} title={t.speaking} desc={t.speakingDesc} disabled={!speakingAvailable} onPress={() => start('speaking')} />
        <Tile icon={<Mic color={c.primary} size={22} />} title={t.speakRecall} desc={t.speakRecallDesc} disabled={!speakingAvailable} onPress={() => start('speak_recall')} />
        {speakNote ? <Text style={{ color: c.textMuted, fontSize: 12, marginTop: spacing.xs }}>{speakNote}</Text> : null}
        {backBar}
      </ScreenContainer>
    );
  }

  if (stage === 'loading') {
    return (
      <ScreenContainer>
        <View style={{ alignItems: 'center', paddingVertical: spacing.xl }}>
          <ActivityIndicator color={c.primary} />
          <Text style={{ color: c.textMuted, marginTop: spacing.sm }}>{t.loading}</Text>
        </View>
      </ScreenContainer>
    );
  }

  if (stage === 'error') {
    return (
      <ScreenContainer>
        <Text style={{ color: c.danger, textAlign: 'center', marginVertical: spacing.lg }}>{t.genericErr}</Text>
        <Pressable onPress={() => activity && start(activity)} style={{ backgroundColor: c.primary, borderRadius: radius.lg, paddingVertical: 14, alignItems: 'center' }}>
          <Text style={{ color: '#FFFFFF', fontWeight: '800' }}>{t.retry}</Text>
        </Pressable>
        {backBar}
      </ScreenContainer>
    );
  }

  if (stage === 'done') {
    return (
      <ScreenContainer>
        <Card style={{ alignItems: 'center', paddingVertical: spacing.xl }}>
          <Text style={{ color: c.text, fontSize: 22, fontWeight: '800' }}>{t.doneTitle}</Text>
          <Text style={{ color: c.text, fontSize: 40, fontWeight: '900', marginTop: spacing.sm }}>{correctCount}/{ROUNDS}</Text>
          <Text style={{ color: c.textMuted }}>{t.doneScore}</Text>
          <Text style={{ color: c.success, fontWeight: '800', marginTop: spacing.md }}>+{finish?.xp_earned ?? xp} {t.doneXp}</Text>
        </Card>
        <Pressable onPress={() => activity && start(activity)} style={{ backgroundColor: c.primary, borderRadius: radius.lg, paddingVertical: 14, alignItems: 'center', marginTop: spacing.md }}>
          <Text style={{ color: '#FFFFFF', fontWeight: '800' }}>{t.playAgain}</Text>
        </Pressable>
        {backBar}
      </ScreenContainer>
    );
  }

  // stage === 'playing'
  const isPick = activity === 'listen_pick';
  const isRecall = activity === 'speak_recall';
  const revealWord = isPick ? selectedText !== null : isRecall ? judgement !== null : true;
  const passed = judgement?.correct === true;

  return (
    <ScreenContainer>
      <Text style={{ color: c.textMuted, fontSize: 12, fontWeight: '700', marginBottom: spacing.sm }}>{round + 1} / {ROUNDS}</Text>

      <Card style={{ alignItems: 'center', paddingVertical: spacing.lg, marginBottom: spacing.md }}>
        {isRecall ? (
          <Text style={{ color: c.text, fontSize: 22, fontWeight: '800', textAlign: 'center' }}>{current?.meaning}</Text>
        ) : (
          <Pressable onPress={() => current?.word && speak(current.word)} accessibilityRole="button" accessibilityLabel={t.hear}
            style={{ width: 72, height: 72, borderRadius: 36, backgroundColor: c.primary, alignItems: 'center', justifyContent: 'center' }}>
            <Volume2 color="#FFFFFF" size={32} />
          </Pressable>
        )}
        {revealWord && !isRecall ? <Text style={{ color: c.text, fontSize: 24, fontWeight: '800', marginTop: spacing.md, textAlign: 'center' }}>{current?.word}</Text> : null}
        {!isPick && !isRecall ? <Text style={{ color: c.textMuted, marginTop: 4, textAlign: 'center' }}>{current?.meaning}</Text> : null}
        {isRecall ? (
          <Pressable onPress={() => current?.word && speak(current.word)} style={{ marginTop: spacing.sm, flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <Volume2 color={c.primary} size={16} />
            <Text style={{ color: c.primary, fontWeight: '700', fontSize: 12 }}>{t.hear}</Text>
          </Pressable>
        ) : null}
        {isRecall && judgement ? <Text style={{ color: c.text, fontSize: 20, fontWeight: '800', marginTop: spacing.md }}>{current?.word}</Text> : null}
      </Card>

      {isPick ? (
        <View style={{ gap: spacing.sm }}>
          {(current?.options ?? []).map((opt) => {
            const isCorrectOpt = opt.text === current?.meaning;
            const answered = selectedText !== null;
            const isSel = selectedText === opt.text;
            const border = answered ? (isCorrectOpt ? c.success : isSel ? c.danger : c.border) : c.border;
            const bg = answered ? (isCorrectOpt ? c.successSoft : isSel ? c.dangerSoft : c.surface) : c.surface;
            return (
              <Pressable key={opt.id} disabled={answered} onPress={() => pickOption(opt.text)}
                style={{ borderWidth: 2, borderColor: border, backgroundColor: bg, borderRadius: radius.lg, padding: spacing.md }}>
                <Text style={{ color: c.text, fontWeight: '700', fontSize: 15 }}>{opt.text}</Text>
              </Pressable>
            );
          })}
        </View>
      ) : (
        <View style={{ alignItems: 'center' }}>
          {judgement ? (
            <View style={{ alignItems: 'center', marginBottom: spacing.md }}>
              <Text style={{ color: passed ? c.success : c.danger, fontSize: 20, fontWeight: '900' }}>{passed ? t.good : t.miss}</Text>
              <Text style={{ color: c.textMuted, marginTop: 2 }}>{t.scoreLbl}: {judgement.score}</Text>
              <Text style={{ color: c.textMuted, fontSize: 12, marginTop: 2 }}>{t.heard}: “{judgement.best}”</Text>
              {!passed ? <Text style={{ color: c.text, fontWeight: '700', marginTop: 4 }}>{t.answerWas}: {current?.word}</Text> : null}
              {!passed && submitted ? <Text style={{ color: c.textMuted, fontSize: 11, marginTop: 4 }}>{t.practiceNote}</Text> : null}
            </View>
          ) : null}
          {message ? <Text style={{ color: c.danger, textAlign: 'center', marginBottom: spacing.sm }}>{message}</Text> : null}
          {!passed ? (
            <Pressable onPress={startListening} disabled={listening} accessibilityRole="button"
              style={{ width: 84, height: 84, borderRadius: 42, backgroundColor: listening ? c.danger : c.primary, alignItems: 'center', justifyContent: 'center' }}>
              <Mic color="#FFFFFF" size={36} />
            </Pressable>
          ) : null}
          <Text style={{ color: c.textMuted, fontSize: 12, marginTop: spacing.sm }}>
            {listening ? t.listening : judgement && !passed ? t.again : !judgement ? t.tapMic : ''}
          </Text>
          <View style={{ flexDirection: 'row', gap: spacing.sm, marginTop: spacing.md }}>
            {judgement && !passed ? (
              <Pressable onPress={goNext} style={{ borderWidth: 2, borderColor: c.border, borderRadius: radius.lg, paddingVertical: 10, paddingHorizontal: 20 }}>
                <Text style={{ color: c.text, fontWeight: '800' }}>{t.next}</Text>
              </Pressable>
            ) : null}
            {!judgement ? (
              <Pressable onPress={skip} style={{ paddingVertical: 10, paddingHorizontal: 20 }}>
                <Text style={{ color: c.textMuted, fontWeight: '700' }}>{t.skip}</Text>
              </Pressable>
            ) : null}
          </View>
        </View>
      )}
      {backBar}
    </ScreenContainer>
  );
}
