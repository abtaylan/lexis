// src/app/(app)/kids.tsx — Çocuk modu ana ekranı: "Dünya Turu" (13 Aralık 2026). Web karşılığı: web/src/app/(app)/kids/page.tsx.
// Sistem CEFR mantığıyla çalışır: tüm yol A1→C2 tek akışta görünür (İngilizcede MEB 2–8. sınıf içeriği A1–B1 olarak, sonrası B2–C2).
// Her konu: kural kartı + 4 soru (görselli, dinle-seç, cümle, dinle-yaz). Her yanlış cevapta 1 yıldız azalır (en az 1).
// Doğru cevapta maskot konuşma baloncuğuyla iltifat eder, ses + havai fişek; seri yapınca ekstra iltifat; yanlışta teselli.
// Bölüm renkleri başlıktan yol arka planına aynıdır ve sonraki bölüme doğru geçiş yapar. Bu ekranda BackBar YOK (çocuk modunun ana sekmesi).
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Modal, Pressable, ScrollView, Text, TextInput, View, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { FadeInDown, SlideInRight, ZoomIn } from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';
import { useQuery } from '@tanstack/react-query';
import { Check, Flame, Lock, Play, Star, Volume2, X } from 'lucide-react-native';
import { useLocale } from '@/i18n';
import { statsApi } from '@/api/stats';
import { userLanguagesApi } from '@/api/languages';
import { kidTourT, type KidTourStrings } from '@/lib/kidTourStrings';
import { getTour, TOUR_LANGS, type TourLesson, type TourLevel, type TourTheme } from '@/lib/kidTourData';
import { useKidTourProgress } from '@/lib/kidTourProgress';
import { lessonText } from '@/lib/kidTourI18n';
import { themeName, themeSub } from '@/lib/kidTourThemes';
import { buildChestQuestions, buildTopicQuestions, norm, TTS_LOCALE, type KQ } from '@/lib/kidQuestions';
import { cheerT, pickLine, type CheerPack } from '@/lib/kidCheerStrings';
import { playKid } from '@/lib/kidSounds';
import { prepareTtsSession, releaseTtsSession, speakWord } from '@/lib/tts';
import { LexoLexaMascot, type MascotPose, type MascotWho } from '@/components/LexoLexaMascot';
import { CheerBurst, Fireworks, RoadMascot, StarRow } from '@/components/KidCheer';

// Komşu renkler birbirinden ayrık; bölüm arası geçişte gradient kullanılır.
const COL = ['#4C6FFF', '#9A4CF0', '#E0457B', '#E8731F', '#C28A00', '#17996B', '#0E9FB5'];
const STEP = 104;
const R = 28;
const CHEER_MS = 1600;
const MEB_TO_CEFR: Record<string, string> = { '2': 'A1', '3': 'A1', '4': 'A1', '5': 'A2', '6': 'A2', '7': 'B1', '8': 'B1' };
const cefrOf = (lv: TourLevel) => MEB_TO_CEFR[lv.id] ?? lv.id;

type Sheet =
  | { kind: 'lesson'; key: string; lesson: TourLesson; theme: TourTheme }
  | { kind: 'chest'; key: string; theme: TourTheme }
  | null;

const starsFor = (mistakes: number) => (mistakes === 0 ? 3 : mistakes === 1 ? 2 : 1);

function PrimaryBtn({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={{ marginTop: 16, borderRadius: 16, backgroundColor: '#FF8A3D', borderBottomWidth: 4, borderBottomColor: '#C85F1F', paddingVertical: 13, alignItems: 'center' }}>
      <Text style={{ fontSize: 16, fontWeight: '800', color: '#fff' }}>{label}</Text>
    </Pressable>
  );
}

function SpeakBtn({ text, lang, size = 64 }: { text: string; lang: string; size?: number }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="🔊"
      onPress={() => speakWord(text, TTS_LOCALE[lang])}
      style={{ width: size, height: size, borderRadius: size / 2, alignItems: 'center', justifyContent: 'center', backgroundColor: '#4C6FFF', borderBottomWidth: 5, borderBottomColor: '#2E4FD0' }}
    >
      <Volume2 size={size * 0.5} color="#fff" />
    </Pressable>
  );
}

/** Tek bir sorunun gövdesi: tipine göre görsel/ses/yazma. Sonucu üst bileşene bildirir. */
function QItem({
  item, lang, rtl, ct, gloss, onWrong, onRight,
}: {
  item: KQ; lang: string; rtl: boolean; ct: CheerPack; gloss?: string;
  onWrong: () => void; onRight: (firstTry: boolean) => void;
}) {
  const [wrong, setWrong] = useState<number[]>([]);
  const [ok, setOk] = useState(false);
  const [typed, setTyped] = useState('');
  const [typeWrong, setTypeWrong] = useState(0);
  const dirStyle = { writingDirection: (rtl ? 'rtl' : 'ltr') as 'rtl' | 'ltr', textAlign: 'center' as const };
  const hasAudio = item.kind === 'listenPick' || item.kind === 'listenType';

  useEffect(() => {
    if (!hasAudio) return;
    const say = item.kind === 'listenPick' || item.kind === 'listenType' ? item.say : '';
    const h = setTimeout(() => speakWord(say, TTS_LOCALE[lang]), 450);
    return () => clearTimeout(h);
  }, [item, hasAudio, lang]);

  const opts = item.kind === 'cloze' ? item.q.opts : item.kind === 'listenType' ? [] : item.opts;
  const ans = item.kind === 'cloze' ? item.q.ans : item.kind === 'listenType' ? -1 : item.ans;

  const pick = (i: number) => {
    if (ok || wrong.includes(i)) return;
    if (i === ans) {
      setOk(true);
      if (item.kind === 'cloze' && item.full) setTimeout(() => speakWord(item.full as string, TTS_LOCALE[lang]), 500);
      onRight(wrong.length === 0);
    } else {
      setWrong((w) => [...w, i]);
      onWrong();
    }
  };
  const check = () => {
    if (item.kind !== 'listenType' || ok || !typed.trim()) return;
    if (norm(typed) === norm(item.answer)) {
      setOk(true);
      onRight(typeWrong === 0);
    } else {
      setTypeWrong((n) => n + 1);
      onWrong();
      if (typeWrong + 1 >= 3) {
        setTyped(item.answer);
        setOk(true);
        onRight(false);
      }
    }
  };

  return (
    <View>
      <Text style={{ textAlign: 'center', fontSize: 13, fontWeight: '800', color: '#6B76A8', marginBottom: 6 }}>
        {item.kind === 'picture' ? ct.picture : item.kind === 'listenPick' ? ct.listen : item.kind === 'listenType' ? ct.type : ''}
      </Text>
      <Animated.View entering={ZoomIn.springify().damping(14)} style={{ borderRadius: 20, backgroundColor: '#E8EDFF', paddingHorizontal: 16, paddingVertical: 16, alignItems: 'center', gap: 10 }}>
        {item.kind === 'picture' && (
          <>
            <Text style={{ fontSize: 72 }}>{item.emoji}</Text>
            <SpeakBtn text={item.say} lang={lang} size={44} />
          </>
        )}
        {(item.kind === 'listenPick' || item.kind === 'listenType') && <SpeakBtn text={item.say} lang={lang} size={72} />}
        {item.kind === 'cloze' && <Text style={[{ fontSize: 22, fontWeight: '800', color: '#14286E' }, dirStyle]}>{item.q.stem}</Text>}
      </Animated.View>
      {item.kind === 'cloze' && gloss ? <Text style={{ marginTop: 8, textAlign: 'center', fontSize: 14, fontWeight: '600', color: '#6B76A8' }}>{gloss}</Text> : null}

      {item.kind === 'listenType' ? (
        <View style={{ marginTop: 14 }}>
          <TextInput
            value={typed}
            onChangeText={setTyped}
            editable={!ok}
            autoCapitalize="none"
            autoCorrect={false}
            placeholder={ct.placeholder}
            placeholderTextColor="#9AA5D1"
            onSubmitEditing={check}
            style={{ borderRadius: 16, borderWidth: 2, borderColor: ok ? '#17996B' : typeWrong ? '#FCA5A5' : '#D5DCF5', backgroundColor: ok ? '#E3F7EE' : '#fff', paddingHorizontal: 16, paddingVertical: 12, fontSize: 22, fontWeight: '800', color: '#14286E', textAlign: 'center' }}
          />
          {typeWrong >= 1 && !ok ? <Text style={{ marginTop: 6, textAlign: 'center', fontSize: 14, fontWeight: '700', color: '#6B76A8' }}>{item.answer.slice(0, typeWrong)}…</Text> : null}
          {!ok ? <PrimaryBtn label={ct.check} onPress={check} /> : null}
        </View>
      ) : (
        <View style={{ marginTop: 14, gap: 8 }}>
          {opts.map((o, i) => {
            const isWrong = wrong.includes(i);
            const isRight = ok && i === ans;
            return (
              <Animated.View key={`${i}-${o}`} entering={FadeInDown.delay(120 + i * 70).springify().damping(15)}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityState={{ selected: isRight, disabled: isWrong }}
                  onPress={() => pick(i)}
                  disabled={isWrong || ok}
                  style={{ borderRadius: 18, borderWidth: 2, borderBottomWidth: 5, paddingVertical: 12, paddingHorizontal: 16, borderColor: isRight ? '#17996B' : isWrong ? '#FCA5A5' : '#D5DCF5', backgroundColor: isRight ? '#E3F7EE' : isWrong ? '#FEF2F2' : '#fff' }}
                >
                  <Text style={[{ fontSize: 19, fontWeight: '700', color: isRight ? '#0E6B49' : isWrong ? '#F87171' : '#14286E', textDecorationLine: isWrong ? 'line-through' : 'none' }, dirStyle]}>{o}</Text>
                </Pressable>
              </Animated.View>
            );
          })}
        </View>
      )}
    </View>
  );
}

/** Soru serisi: ilerleme, canlı yıldız, ses/animasyon geri bildirimi, otomatik devam, final. */
function QuizRunner({
  items, lang, rtl, locale, ct, who, glossOf, streak, onXp, onComplete, bigFinale,
}: {
  items: KQ[]; lang: string; rtl: boolean; locale: string; ct: CheerPack; who: MascotWho;
  glossOf?: (q: KQ) => string | undefined; streak: React.MutableRefObject<number>;
  onXp: (n: number) => void; onComplete: (stars: number) => void; bigFinale?: boolean;
}) {
  void locale;
  const [i, setI] = useState(0);
  const [mist, setMist] = useState(0);
  const [done, setDone] = useState(false);
  const [fb, setFb] = useState<{ good: boolean; n: number; text: string; big?: boolean } | null>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const mistRef = useRef(0);
  const completed = useRef(false);

  useEffect(() => {
    prepareTtsSession().catch(() => {});
    const list = timers.current;
    return () => {
      list.forEach(clearTimeout);
      releaseTtsSession();
    };
  }, []);
  const later = (fn: () => void, ms: number) => {
    timers.current.push(setTimeout(fn, ms));
  };

  const finish = (stars: number) => {
    if (completed.current) return;
    completed.current = true;
    onComplete(stars);
  };
  const stars = starsFor(mist);

  useEffect(() => {
    if (!done) return;
    playKid('fanfare');
    const h = setTimeout(() => finish(starsFor(mistRef.current)), 3000);
    return () => clearTimeout(h);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [done]);

  const onWrong = () => {
    mistRef.current += 1;
    setMist(mistRef.current);
    streak.current = 0;
    playKid('wrong');
    setFb({ good: false, n: Date.now(), text: pickLine(ct.sad, mistRef.current + i) });
    later(() => setFb((f) => (f && !f.good ? null : f)), 1500);
  };
  const onRight = (firstTry: boolean) => {
    const xp = firstTry ? 3 : 1;
    onXp(xp);
    streak.current = firstTry ? streak.current + 1 : 0;
    const isStreak = firstTry && streak.current > 0 && streak.current % 3 === 0;
    playKid('correct');
    later(() => playKid('star'), 220);
    if (firstTry) later(() => playKid('firework'), 380);
    if (isStreak) later(() => playKid('streak'), 700);
    setFb({
      good: true,
      n: Date.now(),
      text: `${isStreak ? pickLine(ct.streak, streak.current) : pickLine(ct.good, i + streak.current)}  +${xp} XP`,
      big: isStreak,
    });
    later(() => {
      setFb(null);
      if (i === items.length - 1) setDone(true);
      else setI((n) => n + 1);
    }, CHEER_MS);
  };

  if (done) {
    return (
      <Animated.View entering={ZoomIn.springify()} style={{ alignItems: 'center', paddingVertical: 8 }}>
        <CheerBurst good big who={who} text={ct.good[0]} />
        <StarRow count={stars} size={46} onDark={false} style={{ marginTop: 6 }} />
        {bigFinale ? <Fireworks bursts={4} height={220} /> : null}
        <View style={{ alignSelf: 'stretch' }}>
          <PrimaryBtn label="▶" onPress={() => finish(stars)} />
        </View>
      </Animated.View>
    );
  }

  const cur = items[i];
  const cheerWho: MascotWho = i % 2 === 0 ? who : who === 'lexo' ? 'lexa' : 'lexo';
  return (
    <View>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Text style={{ fontSize: 12, fontWeight: '800', color: '#6B76A8' }}>{i + 1} / {items.length}</Text>
        <StarRow count={stars} size={20} onDark={false} />
      </View>
      <View style={{ height: 150, alignItems: 'center', justifyContent: 'flex-end' }}>
        {fb ? <CheerBurst key={fb.n} good={fb.good} who={cheerWho} text={fb.text} big={fb.big} /> : <LexoLexaMascot who={cheerWho} pose="dusunuyor" size={84} />}
      </View>
      <Animated.View key={i} entering={SlideInRight.duration(280)}>
        <QItem item={cur} lang={lang} rtl={rtl} ct={ct} gloss={glossOf?.(cur)} onWrong={onWrong} onRight={onRight} />
      </Animated.View>
    </View>
  );
}

function SheetFrame({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  return (
    <Modal visible transparent animationType="slide" onRequestClose={onClose}>
      <Pressable accessibilityLabel="×" onPress={onClose} style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' }}>
        <Pressable onPress={() => {}} style={{ maxHeight: '94%', borderTopLeftRadius: 28, borderTopRightRadius: 28, backgroundColor: '#fff', padding: 20 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 12 }}>
            <Text accessibilityRole="header" style={{ flex: 1, fontSize: 18, fontWeight: '800', color: '#14286E' }}>{title}</Text>
            <Pressable accessibilityRole="button" accessibilityLabel="×" onPress={onClose} style={{ width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center', backgroundColor: '#E8EDFF' }}>
              <X size={18} color="#14286E" />
            </Pressable>
          </View>
          <ScrollView keyboardShouldPersistTaps="handled">{children}</ScrollView>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

function LessonBody({
  lesson, topicKey, lang, rtl, locale, t, ct, who, streak, onXp, onComplete,
}: {
  lesson: TourLesson; topicKey: string; lang: string; rtl: boolean; locale: string; t: KidTourStrings; ct: CheerPack; who: MascotWho;
  streak: React.MutableRefObject<number>; onXp: (n: number) => void; onComplete: (stars: number) => void;
}) {
  const [step, setStep] = useState(0);
  const { rule, gloss } = lessonText(lesson, locale);
  const items = useMemo(() => buildTopicQuestions(lang, lesson, topicKey), [lang, lesson, topicKey]);
  return (
    <Animated.View key={step} entering={SlideInRight.duration(280)}>
      {step === 0 ? (
        <View>
          <View style={{ alignItems: 'center', marginBottom: 6 }}>
            <LexoLexaMascot who={who} pose="merhaba" size={84} />
          </View>
          {rule ? (
            <View style={{ borderRadius: 16, backgroundColor: '#F3F6FF', padding: 16 }}>
              <Text style={{ fontSize: 12, fontWeight: '800', color: '#6B76A8' }}>{t.rule}</Text>
              <Text style={{ marginTop: 4, fontSize: 16, fontWeight: '600', color: '#14286E' }}>{rule}</Text>
            </View>
          ) : null}
          <View style={{ marginTop: 12, borderRadius: 16, backgroundColor: '#FFF6E5', padding: 16 }}>
            <Text style={{ fontSize: 12, fontWeight: '800', color: '#A56A00' }}>{t.example}</Text>
            <Text style={{ marginTop: 4, fontSize: 21, fontWeight: '800', color: '#14286E', writingDirection: rtl ? 'rtl' : 'ltr', textAlign: rtl ? 'right' : 'left' }}>{lesson.ex}</Text>
            {gloss ? <Text style={{ marginTop: 4, fontSize: 14, fontWeight: '600', color: '#6B76A8' }}>{gloss}</Text> : null}
            <View style={{ marginTop: 10, alignItems: 'flex-start' }}>
              <SpeakBtn text={lesson.ex} lang={lang} size={44} />
            </View>
          </View>
          <PrimaryBtn label={t.gotIt} onPress={() => setStep(1)} />
        </View>
      ) : (
        <QuizRunner items={items} lang={lang} rtl={rtl} locale={locale} ct={ct} who={who} glossOf={(q) => (q.kind === 'cloze' ? gloss : undefined)} streak={streak} onXp={onXp} onComplete={onComplete} />
      )}
    </Animated.View>
  );
}

export default function KidsTourScreen() {
  const { locale } = useLocale();
  const t = kidTourT(locale);
  const ct = cheerT(locale);
  const uiTr = locale === 'tr';
  void uiTr;
  const { width } = useWindowDimensions();
  const boxW = Math.min(width - 32, 480);
  const prog = useKidTourProgress();
  const [pickedLang, setPickedLang] = useState<string | null>(null);
  const [sheet, setSheet] = useState<Sheet>(null);
  const streak = useRef(0);
  const scrollRef = useRef<ScrollView>(null);
  const contY = useRef(0);
  const scrolledFor = useRef<string | null>(null);

  const langsQ = useQuery({ queryKey: ['kid-my-languages'], queryFn: userLanguagesApi.getAll, staleTime: 60_000 });
  const stats = useQuery({ queryKey: ['kids-stats'], queryFn: statsApi.getSummary });

  const activeCode = langsQ.data?.find((l) => l.is_active)?.learning_lang;
  const lang = pickedLang ?? (activeCode && TOUR_LANGS.some((l) => l.code === activeCode) ? activeCode : 'en');
  const rtl = !!TOUR_LANGS.find((l) => l.code === lang)?.rtl;
  const tour = getTour(lang);

  // CEFR akışı: İngilizcede MEB 2–8 zaten A1–B1'i kapsadığı için tekrar eden CEFR A1/A2/B1 çıkarılır.
  const levels = useMemo(() => {
    if (!tour) return [] as TourLevel[];
    const hasMeb = tour.levels.some((l) => /^\d+$/.test(l.id));
    return tour.levels.filter((l) => !(hasMeb && ['A1', 'A2', 'B1'].includes(l.id)));
  }, [tour]);

  const themeDone = (th: TourTheme) => prog.chests.has(`chest-${th.id}`) && th.topics.every((tp) => prog.done.has(tp.key));
  const level = levels.find((lv) => lv.themes.some((th) => !themeDone(th))) ?? levels[levels.length - 1];
  const activeKey = levels.flatMap((lv) => lv.themes.flatMap((th) => th.topics)).find((tp) => !prog.done.has(tp.key))?.key;
  const levelFlat = level ? level.themes.flatMap((th) => th.topics) : [];
  const doneCount = levelFlat.filter((tp) => prog.done.has(tp.key)).length;
  const streakDays = (stats.data as { current_streak?: number } | undefined)?.current_streak;

  /** Tüm turda (seviye sınırını da aşarak) sıradaki bitmemiş konu/sandık. */
  const findNext = (excludeThemeId: string): Sheet => {
    for (const lv of levels) {
      for (const th of lv.themes) {
        if (th.id === excludeThemeId) continue;
        const tp = th.topics.find((x) => !prog.done.has(x.key));
        if (tp) return { kind: 'lesson', key: tp.key, lesson: tp.lesson, theme: th };
        if (!prog.chests.has(`chest-${th.id}`)) return { kind: 'chest', key: `chest-${th.id}`, theme: th };
      }
    }
    return null;
  };
  const finishLesson = (key: string, th: TourTheme, stars: number) => {
    prog.completeTopic(key, stars);
    const idx = th.topics.findIndex((x) => x.key === key);
    const nxt = th.topics[idx + 1];
    if (nxt) setSheet({ kind: 'lesson', key: nxt.key, lesson: nxt.lesson, theme: th });
    else if (!prog.chests.has(`chest-${th.id}`)) setSheet({ kind: 'chest', key: `chest-${th.id}`, theme: th });
    else setSheet(findNext(th.id));
  };
  const finishChest = (key: string, th: TourTheme, stars: number) => {
    prog.completeChest(key, stars);
    setSheet(findNext(th.id));
  };

  // Aktif temanın global sırası (maskotlar yalnız yakın temalarda oynatılır; performans)
  const allThemes = levels.flatMap((lv) => lv.themes);
  const firstOpen = allThemes.findIndex((th) => !themeDone(th));
  const activeGi = firstOpen < 0 ? allThemes.length - 1 : firstOpen;

  let gi = 0;
  const blocks: React.ReactNode[] = [];
  levels.forEach((lv, li) => {
    const cefr = cefrOf(lv);
    const prevCefr = li > 0 ? cefrOf(levels[li - 1]) : null;
    if (cefr !== prevCefr) {
      const lvTopics = levels.filter((x) => cefrOf(x) === cefr).flatMap((x) => x.themes.flatMap((th) => th.topics));
      const lvDone = lvTopics.filter((tp) => prog.done.has(tp.key)).length;
      blocks.push(
        <View key={`lvh-${lv.id}`} style={{ marginTop: li ? 18 : 0, marginBottom: 10, alignItems: 'center' }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, borderRadius: 999, backgroundColor: '#FFC83D', paddingHorizontal: 18, paddingVertical: 8, borderBottomWidth: 5, borderBottomColor: '#C99A10' }}>
            <Text style={{ fontSize: 20, fontWeight: '900', color: '#14286E' }}>CEFR {cefr}</Text>
            <Text style={{ fontSize: 12, fontWeight: '800', color: '#6B4E00' }}>{lvDone}/{lvTopics.length}</Text>
          </View>
        </View>,
      );
    }
    lv.themes.forEach((th, ti) => {
      const g = gi++;
      const color = COL[g % COL.length];
      const nextColor = COL[(g + 1) % COL.length];
      const n = th.topics.length + 1;
      const H = n * STEP + 30;
      const chestKey = `chest-${th.id}`;
      const allDone = th.topics.every((tp) => prog.done.has(tp.key));
      const chestDone = prog.chests.has(chestKey);
      const themeLocked = th.topics.every((tp) => !prog.done.has(tp.key)) && !th.topics.some((tp) => tp.key === activeKey);
      const isActiveTheme = th.topics.some((tp) => tp.key === activeKey) || (allDone && !chestDone);
      const pts: [number, number][] = [];
      const stones: React.ReactNode[] = [];
      for (let i = 0; i < n; i++) {
        const xp = i % 2 === 0 ? 0.38 : 0.62;
        const x = xp * boxW;
        const y = 60 + i * STEP;
        pts.push([xp * 360, y]);
        const chest = i === th.topics.length;
        const left = xp < 0.5;
        let label = '';
        let sub = '';
        let state: 'done' | 'active' | 'locked' = 'locked';
        let starCount = 0;
        let onPress: (() => void) | undefined;
        if (chest) {
          label = t.themeQuiz;
          sub = `${Math.min(6, th.topics.length)} ${t.questions}`;
          state = chestDone ? 'done' : allDone ? 'active' : 'locked';
          starCount = prog.stars[chestKey] ?? 0;
          if (state !== 'locked') onPress = () => setSheet({ kind: 'chest', key: chestKey, theme: th });
        } else {
          const tp = th.topics[i];
          label = lessonText(tp.lesson, locale).title;
          state = prog.done.has(tp.key) ? 'done' : tp.key === activeKey ? 'active' : 'locked';
          starCount = prog.stars[tp.key] ?? 0;
          if (state !== 'locked') onPress = () => setSheet({ kind: 'lesson', key: tp.key, lesson: tp.lesson, theme: th });
        }
        const bg = chest && state === 'done' ? '#FFC83D' : state === 'done' ? '#FFFFFF' : state === 'active' ? '#FF8A3D' : 'rgba(10,20,70,0.55)';
        const d = R * 2;
        const icon =
          state === 'locked' ? <Lock size={22} color="#C9D3FF" /> :
          chest ? <Star size={26} color={state === 'done' ? '#fff' : '#fff'} fill="#fff" /> :
          state === 'done' ? <Check size={26} color={color} strokeWidth={3.6} /> :
          <Play size={24} color="#fff" fill="#fff" />;
        stones.push(
          <React.Fragment key={`${th.id}-${i}`}>
            {state === 'active' && (
              <View pointerEvents="none" style={{ position: 'absolute', left: x - 40, top: y - d / 2 - 34, width: 80, alignItems: 'center', zIndex: 2 }}>
                <View style={{ borderRadius: 12, backgroundColor: '#fff', paddingHorizontal: 12, paddingVertical: 4 }}>
                  <Text style={{ fontSize: 12, fontWeight: '800', color: '#14286E' }}>{t.cont}</Text>
                </View>
              </View>
            )}
            {state === 'done' && starCount > 0 && (
              <View pointerEvents="none" style={{ position: 'absolute', left: x - 40, top: y - d / 2 - 26, width: 80, alignItems: 'center', zIndex: 2 }}>
                <StarRow count={starCount} size={17} />
              </View>
            )}
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={label}
              accessibilityState={{ disabled: !onPress }}
              disabled={!onPress}
              onPress={onPress}
              style={{ position: 'absolute', left: x - d / 2, top: y - d / 2, width: d, height: d, borderRadius: d / 2, alignItems: 'center', justifyContent: 'center', backgroundColor: bg, borderWidth: 3, borderColor: 'rgba(255,255,255,0.45)', borderBottomWidth: 6, borderBottomColor: 'rgba(0,0,0,0.3)', zIndex: 3 }}
            >
              {icon}
            </Pressable>
            <View pointerEvents="none" style={{ position: 'absolute', top: y - 16, maxWidth: boxW * 0.34, ...(left ? { left: x + d / 2 + 10 } : { right: boxW - x + d / 2 + 10 }) }}>
              <Text style={{ fontSize: 13, fontWeight: '800', lineHeight: 16, color: '#fff', textAlign: left ? 'left' : 'right' }}>{label}</Text>
              {sub ? <Text style={{ fontSize: 11, fontWeight: '600', color: 'rgba(255,255,255,0.85)', textAlign: left ? 'left' : 'right' }}>{sub}</Text> : null}
            </View>
          </React.Fragment>,
        );
      }
      let dPath = '';
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i];
        const b = pts[i + 1];
        dPath += `${i ? '' : `M${a[0]} ${a[1]} `}C${a[0]} ${a[1] + 52} ${b[0]} ${b[1] - 52} ${b[0]} ${b[1]} `;
      }
      const who: MascotWho = g % 2 === 0 ? 'lexo' : 'lexa';
      const other: MascotWho = who === 'lexo' ? 'lexa' : 'lexo';
      const poseA: MascotPose = themeLocked ? 'uykulu' : chestDone ? 'mutlu' : 'merhaba';
      const poseB: MascotPose = themeLocked ? 'uykulu' : allDone ? 'mutlu' : 'dusunuyor';
      const near = Math.abs(g - activeGi) <= 1;
      blocks.push(
        <View
          key={th.id}
          accessibilityLabel={themeName(th, locale)}
          onLayout={(e) => {
            if (isActiveTheme && scrolledFor.current !== lang) {
              scrolledFor.current = lang;
              const y = e.nativeEvent.layout.y;
              setTimeout(() => scrollRef.current?.scrollTo({ y: Math.max(0, contY.current + y - 90), animated: true }), 350);
            }
          }}
        >
          {/* Başlık ve yolun arka planı aynı renk; blok sonuna doğru bir sonraki bölümün rengine geçer */}
          <LinearGradient colors={[color, nextColor]} style={{ borderRadius: 24, paddingBottom: 8 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 14, paddingVertical: 12 }}>
              <View style={{ width: 40, height: 40, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.3)' }}>
                <Text style={{ fontSize: 20, fontWeight: '800', color: '#fff' }}>{g + 1}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 17, fontWeight: '800', color: '#fff' }}>{themeName(th, locale)}</Text>
                <Text style={{ fontSize: 12, fontWeight: '600', color: 'rgba(255,255,255,0.92)' }}>{themeSub(th, locale)}</Text>
              </View>
            </View>
            <View style={{ width: boxW, height: H, alignSelf: 'center' }}>
              <Svg width={boxW} height={H} viewBox={`0 0 360 ${H}`} preserveAspectRatio="none" style={{ position: 'absolute', left: 0, top: 0 }}>
                <Path d={dPath} fill="none" stroke="#000" strokeOpacity={0.14} strokeWidth={32} strokeLinecap="round" />
                <Path d={dPath} fill="none" stroke="#FFE08A" strokeWidth={5} strokeLinecap="round" strokeDasharray="2 14" />
              </Svg>
              {near && <RoadMascot who={who} pose={poseA} size={58} variant={g} style={{ right: 2, top: 60 + STEP * 0.5 - 30 }} />}
              {near && n > 3 && <RoadMascot who={other} pose={poseB} size={58} variant={g + 1} style={{ left: 2, top: 60 + STEP * 2.5 - 30 }} />}
              {stones}
            </View>
          </LinearGradient>
        </View>,
      );
      void ti;
    });
  });

  const chip = (selected: boolean) => ({
    height: 40,
    borderRadius: 20,
    paddingHorizontal: 16,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    backgroundColor: selected ? '#FFC83D' : 'rgba(255,255,255,0.14)',
  });

  const sheetWho: MascotWho = sheet && sheet.theme.id.length % 2 === 0 ? 'lexo' : 'lexa';
  const sheetTitle = !sheet ? '' : sheet.kind === 'lesson' ? lessonText(sheet.lesson, locale).title : `${t.themeQuiz} · ${themeName(sheet.theme, locale)}`;
  const chestItems = useMemo(
    () => (sheet && sheet.kind === 'chest' ? buildChestQuestions(lang, sheet.theme.topics) : []),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [sheet?.kind === 'chest' ? sheet.key : '', lang],
  );

  return (
    <LinearGradient colors={['#14286E', '#2A1F7E', '#4A2A8F']} style={{ flex: 1 }}>
      <SafeAreaView style={{ flex: 1 }} edges={['top']}>
        <ScrollView ref={scrollRef} contentContainerStyle={{ padding: 16, paddingBottom: 32 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Text accessibilityRole="header" style={{ flex: 1, fontSize: 24, fontWeight: '800', color: '#fff' }}>{t.menuTour}</Text>
            {typeof streakDays === 'number' && (
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, borderRadius: 999, backgroundColor: 'rgba(255,255,255,0.16)', paddingHorizontal: 12, paddingVertical: 6 }}>
                <Flame size={16} color="#FF8A3D" />
                <Text style={{ color: '#fff', fontWeight: '700', fontSize: 14 }}>{streakDays}</Text>
              </View>
            )}
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, borderRadius: 999, backgroundColor: 'rgba(255,255,255,0.16)', paddingHorizontal: 12, paddingVertical: 6 }}>
              <Star size={16} color="#FFC83D" fill="#FFC83D" />
              <Text style={{ color: '#fff', fontWeight: '700', fontSize: 14 }}>{prog.xp} XP</Text>
            </View>
          </View>

          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 16, marginHorizontal: -16 }} contentContainerStyle={{ paddingHorizontal: 16, gap: 8 }}>
            {TOUR_LANGS.map((l) => (
              <Pressable key={l.code} accessibilityRole="button" accessibilityState={{ selected: l.code === lang }} onPress={() => setPickedLang(l.code)} style={chip(l.code === lang)}>
                <Text style={{ fontSize: 15, fontWeight: '800', color: l.code === lang ? '#14286E' : '#fff' }}>{l.name}</Text>
              </Pressable>
            ))}
          </ScrollView>

          {langsQ.isLoading && <ActivityIndicator color="#AEBBEA" style={{ marginTop: 12 }} />}

          {tour && level ? (
            <>
              <View style={{ marginTop: 16, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.14)', padding: 14 }}>
                <Text style={{ fontSize: 16, fontWeight: '800', color: '#fff' }}>CEFR {cefrOf(level)}</Text>
                <Text style={{ marginTop: 4, fontSize: 12, lineHeight: 17, color: '#D5DCFF' }}>{t.subCefr}</Text>
                <View style={{ marginTop: 10, height: 12, borderRadius: 6, backgroundColor: 'rgba(0,0,0,0.3)', overflow: 'hidden' }}>
                  <View style={{ height: 12, borderRadius: 6, width: `${levelFlat.length ? Math.round((doneCount / levelFlat.length) * 100) : 0}%`, backgroundColor: '#FFC83D' }} />
                </View>
                <Text style={{ marginTop: 6, fontSize: 12, fontWeight: '800', color: '#fff' }}>{doneCount} / {levelFlat.length} {t.topicsDone}</Text>
              </View>

              <View style={{ marginTop: 16 }} onLayout={(e) => { contY.current = e.nativeEvent.layout.y; }}>{blocks}</View>
            </>
          ) : (
            <View style={{ marginTop: 40, borderRadius: 16, backgroundColor: 'rgba(255,255,255,0.14)', paddingHorizontal: 16, paddingVertical: 40 }}>
              <Text style={{ textAlign: 'center', fontSize: 16, fontWeight: '800', color: '#D5DCFF' }}>{t.langSoon}</Text>
            </View>
          )}
        </ScrollView>

        {sheet && (
          <SheetFrame title={sheetTitle} onClose={() => setSheet(null)}>
            {sheet.kind === 'lesson' ? (
              <Animated.View key={sheet.key} entering={SlideInRight.duration(300)}>
                <LessonBody
                  lesson={sheet.lesson}
                  topicKey={sheet.key}
                  lang={lang}
                  rtl={rtl}
                  locale={locale}
                  t={t}
                  ct={ct}
                  who={sheetWho}
                  streak={streak}
                  onXp={prog.addXp}
                  onComplete={(s) => finishLesson(sheet.key, sheet.theme, s)}
                />
              </Animated.View>
            ) : (
              <Animated.View key={sheet.key} entering={SlideInRight.duration(300)}>
                <QuizRunner items={chestItems} lang={lang} rtl={rtl} locale={locale} ct={ct} who={sheetWho} streak={streak} onXp={prog.addXp} onComplete={(s) => finishChest(sheet.key, sheet.theme, s)} bigFinale />
              </Animated.View>
            )}
          </SheetFrame>
        )}
      </SafeAreaView>
    </LinearGradient>
  );
}
