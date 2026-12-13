// mobile/src/components/KidQuiz.tsx — Dünya Turu ve Oyun Parkı'nın ortak soru oynatıcısı (13 Aralık 2026).
// QItem: tek soru (resimli / dinle-seç / cümle / dinle-yaz). QuizRunner: seri, ses+animasyon, yıldız mantığı, final.
import React, { useEffect, useRef, useState } from 'react';
import { Keyboard, Pressable, Text, TextInput, View } from 'react-native';
import Animated, { FadeInDown, SlideInRight, ZoomIn } from 'react-native-reanimated';
import { Star, Volume2 } from 'lucide-react-native';
import { norm, TTS_LOCALE, type KQ } from '@/lib/kidQuestions';
import { pickLine, type CheerPack } from '@/lib/kidCheerStrings';
import { playCorrect, playKid } from '@/lib/kidSounds';
import { prepareTtsSession, releaseTtsSession, speakWord } from '@/lib/tts';
import { LexoLexaMascot, type MascotWho } from '@/components/LexoLexaMascot';
import { CheerBurst, Fireworks, StarRow } from '@/components/KidCheer';

const CHEER_MS = 1600;
const CHEER_FIREWORK_MS = 2700;

export const starsFor = (mistakes: number) => (mistakes === 0 ? 3 : mistakes === 1 ? 2 : 1);

export function PrimaryBtn({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={{ marginTop: 16, borderRadius: 16, backgroundColor: '#FF8A3D', borderBottomWidth: 4, borderBottomColor: '#C85F1F', paddingVertical: 13, alignItems: 'center' }}>
      <Text style={{ fontSize: 16, fontWeight: '800', color: '#fff' }}>{label}</Text>
    </Pressable>
  );
}

export function SpeakBtn({ text, lang, size = 64 }: { text: string; lang: string; size?: number }) {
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
      Keyboard.dismiss();
      setOk(true);
      onRight(typeWrong === 0);
    } else {
      setTypeWrong((n) => n + 1);
      onWrong();
      if (typeWrong + 1 >= 3) {
        Keyboard.dismiss();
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

/** Büyük yıldız satırı: yıldızlar tek tek belirir (ses + zıplama). */
function BigStars({ count }: { count: number }) {
  useEffect(() => {
    const hs = Array.from({ length: count }).map((_, i) => setTimeout(() => playKid('star'), 500 + i * 450));
    return () => hs.forEach(clearTimeout);
  }, [count]);
  return (
    <View style={{ flexDirection: 'row', gap: 6, alignItems: 'center', justifyContent: 'center', marginVertical: 8 }}>
      {[0, 1, 2].map((i) => (
        <Animated.View key={i} entering={ZoomIn.delay(500 + i * 450).springify().damping(7)}>
          <Star size={i === 1 ? 64 : 52} color={i < count ? '#FFC83D' : '#C8CFEA'} fill={i < count ? '#FFC83D' : 'transparent'} strokeWidth={2.2} />
        </Animated.View>
      ))}
    </View>
  );
}

/** Soru serisi: ilerleme, canlı yıldız, ses/animasyon geri bildirimi, otomatik soru geçişi, final (yıldız özeti; devam için dokun). */
export function QuizRunner({
  items, lang, rtl, ct, who, glossOf, streak, bonus, onXp, onComplete, onContinue,
}: {
  items: KQ[]; lang: string; rtl: boolean; ct: CheerPack; who: MascotWho;
  glossOf?: (q: KQ) => string | undefined; streak: React.MutableRefObject<number>; bonus: number;
  onXp: (n: number) => void; onComplete: (stars: number) => void; onContinue: () => void;
}) {
  const [i, setI] = useState(0);
  const [mist, setMist] = useState(0);
  const [done, setDone] = useState(false);
  const [kbd, setKbd] = useState(false);
  const [fb, setFb] = useState<{ good: boolean; n: number; text: string; big?: boolean; fw?: boolean } | null>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const mistRef = useRef(0);
  const xpRef = useRef(0);
  const completed = useRef(false);
  const bonusRef = useRef(bonus);

  useEffect(() => {
    prepareTtsSession().catch(() => {});
    const list = timers.current;
    const s1 = Keyboard.addListener('keyboardDidShow', () => setKbd(true));
    const s2 = Keyboard.addListener('keyboardDidHide', () => setKbd(false));
    return () => {
      list.forEach(clearTimeout);
      s1.remove();
      s2.remove();
      releaseTtsSession();
    };
  }, []);
  const later = (fn: () => void, ms: number) => {
    timers.current.push(setTimeout(fn, ms));
  };
  const stars = starsFor(mist);

  useEffect(() => {
    if (!done || completed.current) return;
    completed.current = true;
    playKid('fanfare');
    setTimeout(() => playKid('firework'), 400);
    onComplete(starsFor(mistRef.current)); // ilerleme hemen kaydedilir; ilerlemek için çocuk "devam"a dokunur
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
    xpRef.current += xp;
    onXp(xp);
    streak.current = firstTry ? streak.current + 1 : 0;
    const isStreak = firstTry && streak.current > 0 && streak.current % 3 === 0;
    playCorrect();
    later(() => playKid('star'), 220);
    if (isStreak) {
      later(() => playKid('streak'), 150);
      later(() => playKid('firework'), 500);
    }
    setFb({
      good: true,
      n: Date.now(),
      text: `${isStreak ? pickLine(ct.streak, streak.current) : pickLine(ct.good, i + streak.current)}  +${xp} XP`,
      big: isStreak,
      fw: firstTry,
    });
    later(() => {
      setFb(null);
      if (i === items.length - 1) setDone(true);
      else setI((n) => n + 1);
    }, isStreak ? CHEER_FIREWORK_MS : firstTry ? 1900 : CHEER_MS);
  };

  if (done) {
    return (
      <Animated.View entering={ZoomIn.springify()} style={{ alignItems: 'center', paddingVertical: 8 }}>
        <View style={{ alignSelf: 'stretch', alignItems: 'center', justifyContent: 'flex-end', minHeight: 200 }}>
          <Fireworks bursts={4} height={200} />
          <CheerBurst good big who={who} text={`${stars}/3 ⭐  +${xpRef.current + bonusRef.current} XP`} fireworks={false} />
        </View>
        <BigStars count={stars} />
        <View style={{ alignSelf: 'stretch' }}>
          <PrimaryBtn label="▶" onPress={onContinue} />
        </View>
      </Animated.View>
    );
  }

  const cur = items[i];
  const cheerWho: MascotWho = i % 2 === 0 ? who : who === 'lexo' ? 'lexa' : 'lexo';
  const compact = kbd && cur.kind === 'listenType';
  return (
    <View>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Text style={{ fontSize: 12, fontWeight: '800', color: '#6B76A8' }}>{i + 1} / {items.length}</Text>
        <StarRow count={stars} size={20} onDark={false} />
      </View>
      {!compact && (
        <View style={{ height: 150, alignItems: 'center', justifyContent: 'flex-end' }}>
          {fb ? <CheerBurst key={fb.n} good={fb.good} who={cheerWho} text={fb.text} big={fb.big} fireworks={fb.fw} /> : <LexoLexaMascot who={cheerWho} pose="dusunuyor" size={84} />}
        </View>
      )}
      {compact && fb ? <Text style={{ marginVertical: 6, textAlign: 'center', fontSize: 14, fontWeight: '800', color: fb.good ? '#0E6B49' : '#B45309' }}>{fb.text}</Text> : null}
      <Animated.View key={i} entering={SlideInRight.duration(280)}>
        <QItem item={cur} lang={lang} rtl={rtl} ct={ct} gloss={glossOf?.(cur)} onWrong={onWrong} onRight={onRight} />
      </Animated.View>
    </View>
  );
}

