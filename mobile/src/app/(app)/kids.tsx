// src/app/(app)/kids.tsx — Çocuk modu ana ekranı: "Dünya Turu" (13 Aralık 2026). Web karşılığı: web/src/app/(app)/kids/page.tsx.
// İngilizce: MEB 2–8. sınıf + CEFR A1–C2; diğer 12 dil: CEFR A1–C2 (lib/kidTourData.ts). Her tema bir ada, her gramer konusu
// adada bir taş; tema sonunda sandık (tema sınavı). İlerleme cihazda tutulur.
// Seviye seçimi YOK: çocuk, bitmemiş ilk seviyeden otomatik devam eder. Doğru cevapta Lexo/Lexa gülerek zıplar, XP + yıldız verilir,
// soru bitince bir sonraki konuya/sandığa otomatik geçilir (slayt geçiş animasyonlu). Yol kenarında maskotlar şakalaşır.
// Bu ekranda BackBar YOK: çocuk modunun ana sekmesi (alt çubuğu KidTabBar).
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Modal, Pressable, ScrollView, Text, View, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { FadeInDown, SlideInRight, ZoomIn } from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';
import { useQuery } from '@tanstack/react-query';
import { Check, Flame, Lock, Play, Star, X } from 'lucide-react-native';
import { useLocale } from '@/i18n';
import { statsApi } from '@/api/stats';
import { userLanguagesApi } from '@/api/languages';
import { kidTourT, type KidTourStrings } from '@/lib/kidTourStrings';
import { getTour, TOUR_LANGS, type TourLesson, type TourQuestion, type TourTheme } from '@/lib/kidTourData';
import { useKidTourProgress } from '@/lib/kidTourProgress';
import { lessonText } from '@/lib/kidTourI18n';
import { themeName, themeSub } from '@/lib/kidTourThemes';
import { LexoLexaMascot, type MascotPose, type MascotWho } from '@/components/LexoLexaMascot';
import { CheerBurst, RoadMascot, StarRow } from '@/components/KidCheer';

const COL = ['#4C6FFF', '#E8731F', '#17996B', '#9A4CF0', '#C28A00', '#E0457B', '#0E9FB5'];
const STEP = 104;
const R = 28;
const CHEER_MS = 1500;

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

/** Tek soru: doğruysa maskot güler + XP, kısa süre sonra OTOMATİK devam (onDone). Yanlışsa maskot üzülür, tekrar dene. */
function QuestionView({
  q, gloss, rtl, t, who, onCorrect, onDone,
}: {
  q: TourQuestion; gloss?: string; rtl: boolean; t: KidTourStrings; who: MascotWho;
  onCorrect: (firstTry: boolean) => number; onDone: (mistakes: number) => void;
}) {
  const [wrong, setWrong] = useState<number[]>([]);
  const [ok, setOk] = useState(false);
  const [fb, setFb] = useState<{ good: boolean; n: number; xp: number } | null>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => {
    const list = timers.current;
    return () => list.forEach(clearTimeout);
  }, []);
  const later = (fn: () => void, ms: number) => {
    timers.current.push(setTimeout(fn, ms));
  };
  const dirStyle = { writingDirection: (rtl ? 'rtl' : 'ltr') as 'rtl' | 'ltr', textAlign: 'center' as const };
  const pick = (i: number) => {
    if (ok || wrong.includes(i)) return;
    if (i === q.ans) {
      const mistakes = wrong.length;
      const xp = onCorrect(mistakes === 0);
      setOk(true);
      setFb({ good: true, n: Date.now(), xp });
      later(() => onDone(mistakes), CHEER_MS);
    } else {
      setWrong((w) => [...w, i]);
      setFb({ good: false, n: Date.now(), xp: 0 });
      later(() => setFb((f) => (f && !f.good ? null : f)), 1200);
    }
  };
  return (
    <View>
      <View style={{ height: 130, alignItems: 'center', justifyContent: 'center' }}>
        {fb ? (
          <CheerBurst key={fb.n} good={fb.good} who={who} label={fb.good ? `${t.correct}  +${fb.xp} XP` : t.tryAgain} />
        ) : (
          <LexoLexaMascot who={who} pose="dusunuyor" size={76} />
        )}
      </View>
      <Animated.View entering={ZoomIn.springify().damping(14)} style={{ borderRadius: 16, backgroundColor: '#E8EDFF', paddingHorizontal: 16, paddingVertical: 16 }}>
        <Text style={[{ fontSize: 22, fontWeight: '800', color: '#14286E' }, dirStyle]}>{q.stem}</Text>
      </Animated.View>
      {gloss ? <Text style={{ marginTop: 8, textAlign: 'center', fontSize: 14, fontWeight: '600', color: '#6B76A8' }}>{gloss}</Text> : null}
      <View style={{ marginTop: 14, gap: 8 }}>
        {q.opts.map((o, i) => {
          const isWrong = wrong.includes(i);
          const isRight = ok && i === q.ans;
          return (
            <Animated.View key={`${i}-${o}`} entering={FadeInDown.delay(120 + i * 70).springify().damping(15)}>
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ selected: isRight, disabled: isWrong }}
                onPress={() => pick(i)}
                disabled={isWrong || ok}
                style={{
                  borderRadius: 18,
                  borderWidth: 2,
                  borderBottomWidth: 5,
                  paddingVertical: 12,
                  paddingHorizontal: 16,
                  borderColor: isRight ? '#17996B' : isWrong ? '#FCA5A5' : '#D5DCF5',
                  backgroundColor: isRight ? '#E3F7EE' : isWrong ? '#FEF2F2' : '#fff',
                }}
              >
                <Text style={[{ fontSize: 19, fontWeight: '700', color: isRight ? '#0E6B49' : isWrong ? '#F87171' : '#14286E', textDecorationLine: isWrong ? 'line-through' : 'none' }, dirStyle]}>{o}</Text>
              </Pressable>
            </Animated.View>
          );
        })}
      </View>
    </View>
  );
}

function SheetFrame({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  return (
    <Modal visible transparent animationType="slide" onRequestClose={onClose}>
      <Pressable accessibilityLabel="×" onPress={onClose} style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' }}>
        <Pressable onPress={() => {}} style={{ maxHeight: '92%', borderTopLeftRadius: 28, borderTopRightRadius: 28, backgroundColor: '#fff', padding: 20 }}>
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
  lesson, rtl, locale, t, who, onXp, onComplete,
}: {
  lesson: TourLesson; rtl: boolean; locale: string; t: KidTourStrings; who: MascotWho;
  onXp: (n: number) => void; onComplete: (stars: number) => void;
}) {
  const [step, setStep] = useState(0);
  const { rule, gloss } = lessonText(lesson, locale);
  return (
    <Animated.View key={step} entering={SlideInRight.duration(280)}>
      {step === 0 || !lesson.q ? (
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
          </View>
          <PrimaryBtn label={t.gotIt} onPress={lesson.q ? () => setStep(1) : () => onComplete(3)} />
        </View>
      ) : (
        <QuestionView
          q={lesson.q}
          gloss={gloss}
          rtl={rtl}
          t={t}
          who={who}
          onCorrect={(first) => {
            const xp = first ? 3 : 1;
            onXp(xp);
            return xp;
          }}
          onDone={(m) => onComplete(starsFor(m))}
        />
      )}
    </Animated.View>
  );
}

function ChestBody({
  theme, locale, rtl, t, who, onXp, onComplete,
}: {
  theme: TourTheme; locale: string; rtl: boolean; t: KidTourStrings; who: MascotWho;
  onXp: (n: number) => void; onComplete: (stars: number) => void;
}) {
  const qs = useMemo(() => theme.topics.filter((tp) => tp.lesson.q).slice(0, 5), [theme]);
  const [i, setI] = useState(0);
  const [mist, setMist] = useState(0);
  const [fin, setFin] = useState(false);
  const cur = qs[i];
  const stars = starsFor(mist);
  useEffect(() => {
    if (!(fin || !cur)) return;
    const h = setTimeout(() => onComplete(stars), 2600);
    return () => clearTimeout(h);
  }, [fin, cur, stars, onComplete]);
  if (fin || !cur) {
    return (
      <Animated.View entering={ZoomIn.springify()} style={{ alignItems: 'center', paddingVertical: 8 }}>
        <CheerBurst good who={who} label={t.quizDone} />
        <StarRow count={stars} size={44} style={{ marginTop: 10 }} />
        <View style={{ alignSelf: 'stretch' }}>
          <PrimaryBtn label={t.cont} onPress={() => onComplete(stars)} />
        </View>
      </Animated.View>
    );
  }
  return (
    <View>
      <Text style={{ marginBottom: 4, textAlign: 'center', fontSize: 12, fontWeight: '700', color: '#6B76A8' }}>{i + 1} / {qs.length}</Text>
      <Animated.View key={cur.key} entering={SlideInRight.duration(280)}>
        <QuestionView
          q={cur.lesson.q as TourQuestion}
          gloss={lessonText(cur.lesson, locale).gloss}
          rtl={rtl}
          t={t}
          who={i % 2 === 0 ? who : who === 'lexo' ? 'lexa' : 'lexo'}
          onCorrect={(first) => {
            const xp = first ? 3 : 1;
            onXp(xp);
            if (!first) setMist((m) => m + 1);
            return xp;
          }}
          onDone={() => (i === qs.length - 1 ? setFin(true) : setI(i + 1))}
        />
      </Animated.View>
    </View>
  );
}

export default function KidsTourScreen() {
  const { locale } = useLocale();
  const t = kidTourT(locale);
  const uiTr = locale === 'tr';
  const { width } = useWindowDimensions();
  const boxW = Math.min(width - 32, 480);
  const prog = useKidTourProgress();
  const [pickedLang, setPickedLang] = useState<string | null>(null);
  const [sheet, setSheet] = useState<Sheet>(null);

  const langsQ = useQuery({ queryKey: ['kid-my-languages'], queryFn: userLanguagesApi.getAll, staleTime: 60_000 });
  const stats = useQuery({ queryKey: ['kids-stats'], queryFn: statsApi.getSummary });

  const activeCode = langsQ.data?.find((l) => l.is_active)?.learning_lang;
  const lang = pickedLang ?? (activeCode && TOUR_LANGS.some((l) => l.code === activeCode) ? activeCode : 'en');
  const rtl = !!TOUR_LANGS.find((l) => l.code === lang)?.rtl;
  const tour = getTour(lang);
  // Seviye otomatik: bitmemiş (konu ya da sandık) ilk seviye; hepsi bittiyse sonuncusu.
  const level = tour
    ? tour.levels.find((lv) => lv.themes.some((th) => !prog.chests.has(`chest-${th.id}`) || th.topics.some((tp) => !prog.done.has(tp.key)))) ?? tour.levels[tour.levels.length - 1]
    : undefined;

  const flat = level ? level.themes.flatMap((th) => th.topics.map((tp) => ({ th, tp }))) : [];
  const doneCount = flat.filter((x) => prog.done.has(x.tp.key)).length;
  const activeKey = flat.find((x) => !prog.done.has(x.tp.key))?.tp.key;
  const streak = (stats.data as { current_streak?: number } | undefined)?.current_streak;

  /** Tüm turda (seviye sınırını da aşarak) sıradaki bitmemiş konu/sandık. */
  const findNext = (excludeThemeId: string): Sheet => {
    if (!tour) return null;
    for (const lv of tour.levels) {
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

  const themeBlocks = level?.themes.map((th, ti) => {
    const n = th.topics.length + 1;
    const H = n * STEP + 30;
    const chestKey = `chest-${th.id}`;
    const allDone = th.topics.every((tp) => prog.done.has(tp.key));
    const chestDone = prog.chests.has(chestKey);
    const themeLocked = th.topics.every((tp) => !prog.done.has(tp.key)) && !th.topics.some((tp) => tp.key === activeKey);
    const color = COL[ti % COL.length];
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
        sub = `${Math.min(5, th.topics.filter((tp) => tp.lesson.q).length)} ${t.questions}`;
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
      const bg = chest && state === 'done' ? '#FFC83D' : state === 'done' ? color : state === 'active' ? '#FF8A3D' : '#2B3F8F';
      const d = R * 2;
      const icon =
        state === 'locked' ? <Lock size={22} color="#AEBBEA" /> :
        chest ? <Star size={26} color="#fff" fill="#fff" /> :
        state === 'done' ? <Check size={26} color="#fff" strokeWidth={3.4} /> :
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
            style={{ position: 'absolute', left: x - d / 2, top: y - d / 2, width: d, height: d, borderRadius: d / 2, alignItems: 'center', justifyContent: 'center', backgroundColor: bg, borderWidth: 3, borderColor: 'rgba(255,255,255,0.35)', borderBottomWidth: 6, borderBottomColor: 'rgba(0,0,0,0.3)', zIndex: 3 }}
          >
            {icon}
          </Pressable>
          <View pointerEvents="none" style={{ position: 'absolute', top: y - 16, maxWidth: boxW * 0.34, ...(left ? { left: x + d / 2 + 10 } : { right: boxW - x + d / 2 + 10 }) }}>
            <Text style={{ fontSize: 13, fontWeight: '800', lineHeight: 16, color: '#fff', textAlign: left ? 'left' : 'right' }}>{label}</Text>
            {sub ? <Text style={{ fontSize: 11, fontWeight: '600', color: '#C9D3FF', textAlign: left ? 'left' : 'right' }}>{sub}</Text> : null}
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
    const who: MascotWho = ti % 2 === 0 ? 'lexo' : 'lexa';
    const other: MascotWho = who === 'lexo' ? 'lexa' : 'lexo';
    const poseA: MascotPose = themeLocked ? 'uykulu' : chestDone ? 'mutlu' : 'merhaba';
    const poseB: MascotPose = themeLocked ? 'uykulu' : allDone ? 'mutlu' : 'dusunuyor';
    return (
      <View key={th.id} style={{ marginBottom: 8 }} accessibilityLabel={themeName(th, locale)}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, borderRadius: 20, paddingHorizontal: 14, paddingVertical: 12, backgroundColor: color, borderBottomWidth: 6, borderBottomColor: 'rgba(0,0,0,0.28)' }}>
          <View style={{ width: 40, height: 40, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.28)' }}>
            <Text style={{ fontSize: 20, fontWeight: '800', color: '#fff' }}>{ti + 1}</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 17, fontWeight: '800', color: '#fff' }}>{themeName(th, locale)}</Text>
            <Text style={{ fontSize: 12, fontWeight: '600', color: 'rgba(255,255,255,0.92)' }}>{themeSub(th, locale)}</Text>
          </View>
        </View>
        <View style={{ width: boxW, height: H, alignSelf: 'center' }}>
          <Svg width={boxW} height={H} viewBox={`0 0 360 ${H}`} preserveAspectRatio="none" style={{ position: 'absolute', left: 0, top: 0 }}>
            <Path d={dPath} fill="none" stroke={color} strokeOpacity={0.28} strokeWidth={30} strokeLinecap="round" />
            <Path d={dPath} fill="none" stroke="#FFE08A" strokeWidth={5} strokeLinecap="round" strokeDasharray="2 14" />
          </Svg>
          {/* Yol kenarında şaklabanlık yapan maskotlar */}
          <RoadMascot who={who} pose={poseA} size={58} variant={ti} style={{ right: 2, top: 60 + STEP * 0.5 - 30 }} />
          {n > 3 && <RoadMascot who={other} pose={poseB} size={58} variant={ti + 1} style={{ left: 2, top: 60 + STEP * 2.5 - 30 }} />}
          {stones}
        </View>
      </View>
    );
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
  const isMeb = !!level && /^\d+$/.test(level.id);

  return (
    <LinearGradient colors={['#14286E', '#2A1F7E', '#4A2A8F']} style={{ flex: 1 }}>
      <SafeAreaView style={{ flex: 1 }} edges={['top']}>
        <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 32 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Text accessibilityRole="header" style={{ flex: 1, fontSize: 24, fontWeight: '800', color: '#fff' }}>{t.menuTour}</Text>
            {typeof streak === 'number' && (
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, borderRadius: 999, backgroundColor: 'rgba(255,255,255,0.16)', paddingHorizontal: 12, paddingVertical: 6 }}>
                <Flame size={16} color="#FF8A3D" />
                <Text style={{ color: '#fff', fontWeight: '700', fontSize: 14 }}>{streak}</Text>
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
                <Text style={{ fontSize: 16, fontWeight: '800', color: '#fff' }}>{isMeb ? `MEB · ${level.label}. ${uiTr ? 'Sınıf' : 'Grade'}` : `CEFR · ${level.label}`}</Text>
                <Text style={{ marginTop: 4, fontSize: 12, lineHeight: 17, color: '#D5DCFF' }}>{isMeb ? t.subMeb : t.subCefr}</Text>
                <View style={{ marginTop: 10, height: 12, borderRadius: 6, backgroundColor: 'rgba(0,0,0,0.3)', overflow: 'hidden' }}>
                  <View style={{ height: 12, borderRadius: 6, width: `${flat.length ? Math.round((doneCount / flat.length) * 100) : 0}%`, backgroundColor: '#FFC83D' }} />
                </View>
                <Text style={{ marginTop: 6, fontSize: 12, fontWeight: '800', color: '#fff' }}>{doneCount} / {flat.length} {t.topicsDone}</Text>
              </View>

              <View style={{ marginTop: 16 }}>{themeBlocks}</View>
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
                  rtl={rtl}
                  locale={locale}
                  t={t}
                  who={sheetWho}
                  onXp={prog.addXp}
                  onComplete={(s) => finishLesson(sheet.key, sheet.theme, s)}
                />
              </Animated.View>
            ) : (
              <Animated.View key={sheet.key} entering={SlideInRight.duration(300)}>
                <ChestBody
                  theme={sheet.theme}
                  rtl={rtl}
                  locale={locale}
                  t={t}
                  who={sheetWho}
                  onXp={prog.addXp}
                  onComplete={(s) => finishChest(sheet.key, sheet.theme, s)}
                />
              </Animated.View>
            )}
          </SheetFrame>
        )}
      </SafeAreaView>
    </LinearGradient>
  );
}
