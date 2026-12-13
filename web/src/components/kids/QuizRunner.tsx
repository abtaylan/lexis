'use client';

// components/kids/QuizRunner.tsx — Dünya Turu ve Oyun Parkı'nın ortak soru oynatıcısı (mobil KidQuiz.tsx QuizRunner karşılığı).
// 4 soru tipi (görselli, dinle-seç, boşluk doldur, dinle-yaz). Her yanlışta 1 yıldız azalır (en az 1; 0 hata 3★, 1 hata 2★, 2+ hata 1★).
// İlk denemede doğru +3 XP, sonradan doğru +1 XP; doğruda maskot baloncukla iltifat eder (ses + havai fişek), 3'lü seride ekstra iltifat,
// yanlışta teselli. Soru geçişi otomatik; final: büyük yıldızlar + toplam XP, "▶" ile devam.
import { useEffect, useRef, useState } from 'react';
import { Star, Volume2 } from 'lucide-react';
import { useLocale } from '@/lib/i18n';
import { cheerT, pickLine, type CheerPack } from '@/lib/kidCheerStrings';
import { norm, TTS_LOCALE, type KQ } from '@/lib/kidQuestions';
import { playCorrect, playKid, speak } from '@/lib/kidSounds';
import type { KidTourStrings } from '@/lib/kidTourStrings';
import type { MascotWho } from '@/components/Mascot';
import { CheerBurst, Fireworks, KidCheerStyles, StarRow } from '@/components/kids/KidCheer';
import { Mascot } from '@/components/Mascot';

const CHEER_MS = 1600;
const CHEER_FIREWORK_MS = 2700;
export const starsFor = (mistakes: number) => (mistakes === 0 ? 3 : mistakes === 1 ? 2 : 1);

export function SpeakBtn({ text, lang, size = 64 }: { text: string; lang: string; size?: number }) {
  return (
    <button
      type="button"
      aria-label="🔊"
      onClick={() => speak(text, TTS_LOCALE[lang] ?? lang)}
      className="flex shrink-0 items-center justify-center rounded-full border-b-[5px] border-[#2E4FD0] bg-[#4C6FFF] text-white focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#FFC83D] active:translate-y-0.5"
      style={{ width: size, height: size }}
    >
      <Volume2 size={size * 0.5} />
    </button>
  );
}

function PrimaryBtn({ label, onClick, disabled }: { label: string; onClick: () => void; disabled?: boolean }) {
  return (
    <button type="button" onClick={onClick} disabled={disabled} className="mt-4 w-full rounded-2xl border-b-4 border-[#C85F1F] bg-[#FF8A3D] py-3 text-base font-extrabold text-white focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#FFC83D] active:translate-y-0.5 disabled:opacity-50">
      {label}
    </button>
  );
}

function QItem({ item, lang, rtl, ct, gloss, onWrong, onRight }: { item: KQ; lang: string; rtl: boolean; ct: CheerPack; gloss?: string; onWrong: () => void; onRight: (firstTry: boolean) => void }) {
  const [wrong, setWrong] = useState<number[]>([]);
  const [ok, setOk] = useState(false);
  const [typed, setTyped] = useState('');
  const [typeWrong, setTypeWrong] = useState(0);
  const tts = TTS_LOCALE[lang] ?? lang;
  const hasAudio = item.kind === 'listenPick' || item.kind === 'listenType';

  useEffect(() => {
    if (!hasAudio) return;
    const say = item.kind === 'listenPick' || item.kind === 'listenType' ? item.say : '';
    const h = setTimeout(() => speak(say, tts), 450);
    return () => clearTimeout(h);
  }, [item, hasAudio, tts]);

  const opts = item.kind === 'cloze' ? item.q.opts : item.kind === 'listenType' ? [] : item.opts;
  const ans = item.kind === 'cloze' ? item.q.ans : item.kind === 'listenType' ? -1 : item.ans;

  const pick = (i: number) => {
    if (ok || wrong.includes(i)) return;
    if (i === ans) {
      setOk(true);
      if (item.kind === 'cloze' && item.full) setTimeout(() => speak(item.full as string, tts), 500);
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
  const dir = rtl ? 'rtl' : 'ltr';

  return (
    <div>
      <p className="mb-1.5 text-center text-[13px] font-extrabold text-[#6B76A8]">
        {item.kind === 'picture' ? ct.picture : item.kind === 'listenPick' ? ct.listen : item.kind === 'listenType' ? ct.type : ''}
      </p>
      <div data-kidanim className="flex flex-col items-center gap-2.5 rounded-[20px] bg-[#E8EDFF] px-4 py-4" style={{ animation: 'kid-zoom 350ms both' }}>
        {item.kind === 'picture' && (
          <>
            <span className="text-7xl" aria-hidden="true">{item.emoji}</span>
            <SpeakBtn text={item.say} lang={lang} size={44} />
          </>
        )}
        {(item.kind === 'listenPick' || item.kind === 'listenType') && <SpeakBtn text={item.say} lang={lang} size={72} />}
        {item.kind === 'cloze' && <p dir={dir} className="text-center text-[22px] font-extrabold text-[#14286E]">{item.q.stem}</p>}
      </div>
      {item.kind === 'cloze' && gloss && <p className="mt-2 text-center text-sm font-semibold text-[#6B76A8]">{gloss}</p>}

      {item.kind === 'listenType' ? (
        <form className="mt-3.5" onSubmit={(e) => { e.preventDefault(); check(); }}>
          <input
            value={typed}
            onChange={(e) => setTyped(e.target.value)}
            disabled={ok}
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            dir={dir}
            placeholder={ct.placeholder}
            className={`w-full rounded-2xl border-2 px-4 py-3 text-center text-[22px] font-extrabold text-[#14286E] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#FF8A3D]/50 ${ok ? 'border-[#17996B] bg-[#E3F7EE]' : typeWrong ? 'border-red-300 bg-white' : 'border-[#D5DCF5] bg-white'}`}
          />
          {typeWrong >= 1 && !ok && <p className="mt-1.5 text-center text-sm font-bold text-[#6B76A8]">{item.answer.slice(0, typeWrong)}…</p>}
          {!ok && <PrimaryBtn label={ct.check} onClick={check} disabled={!typed.trim()} />}
        </form>
      ) : (
        <div className="mt-3.5 grid gap-2">
          {opts.map((o, i) => {
            const isWrong = wrong.includes(i);
            const isRight = ok && i === ans;
            return (
              <button
                key={`${i}-${o}`}
                type="button"
                dir={dir}
                onClick={() => pick(i)}
                disabled={isWrong || ok}
                aria-pressed={isRight}
                data-kidanim
                style={{ animation: `kid-bubble 300ms ${120 + i * 70}ms both` }}
                className={`rounded-[18px] border-2 border-b-[5px] px-4 py-3 text-[19px] font-bold focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#FF8A3D]/50 ${isRight ? 'border-[#17996B] bg-[#E3F7EE] text-[#0E6B49]' : isWrong ? 'border-red-300 bg-red-50 text-red-400 line-through' : 'border-[#D5DCF5] bg-white text-[#14286E] hover:bg-[#FFF6E5]'}`}
              >
                {o}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

function BigStars({ count }: { count: number }) {
  useEffect(() => {
    const hs = Array.from({ length: count }).map((_, i) => setTimeout(() => playKid('star'), 500 + i * 450));
    return () => hs.forEach(clearTimeout);
  }, [count]);
  return (
    <div className="my-2 flex items-center justify-center gap-1.5" role="img" aria-label={`${count}/3`}>
      {[0, 1, 2].map((i) => (
        <span key={i} data-kidanim style={{ animation: `kid-zoom 500ms ${500 + i * 450}ms both` }}>
          <Star size={i === 1 ? 64 : 52} strokeWidth={2.2} className={i < count ? 'text-[#FFC83D]' : 'text-[#C8CFEA]'} fill={i < count ? '#FFC83D' : 'transparent'} />
        </span>
      ))}
    </div>
  );
}

export function QuizRunner({ items, lang, rtl, t, who = 'lexo', glossOf, streak, bonus = 0, onXp, onComplete, onContinue }: {
  items: KQ[]; lang: string; rtl: boolean; t: KidTourStrings; who?: MascotWho; glossOf?: (q: KQ) => string | undefined;
  streak?: React.MutableRefObject<number>; bonus?: number; onXp: (n: number) => void; onComplete: (stars: number) => void; onContinue: () => void;
}) {
  void t;
  const { locale } = useLocale();
  const ct = cheerT(locale);
  const ownStreak = useRef(0);
  const st = streak ?? ownStreak;
  const [i, setI] = useState(0);
  const [mist, setMist] = useState(0);
  const [done, setDone] = useState(false);
  const [fb, setFb] = useState<{ good: boolean; n: number; text: string; big?: boolean; fw?: boolean } | null>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const mistRef = useRef(0);
  const xpRef = useRef(0);
  const completed = useRef(false);

  useEffect(() => {
    const list = timers.current;
    return () => list.forEach(clearTimeout);
  }, []);
  const later = (fn: () => void, ms: number) => { timers.current.push(setTimeout(fn, ms)); };
  const stars = starsFor(mist);

  useEffect(() => {
    if (!done || completed.current) return;
    completed.current = true;
    playKid('fanfare');
    setTimeout(() => playKid('firework'), 400);
    onComplete(starsFor(mistRef.current));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [done]);

  const onWrong = () => {
    mistRef.current += 1;
    setMist(mistRef.current);
    st.current = 0;
    playKid('wrong');
    setFb({ good: false, n: Date.now(), text: pickLine(ct.sad, mistRef.current + i) });
    later(() => setFb((f) => (f && !f.good ? null : f)), 1500);
  };
  const onRight = (firstTry: boolean) => {
    const xp = firstTry ? 3 : 1;
    xpRef.current += xp;
    onXp(xp);
    st.current = firstTry ? st.current + 1 : 0;
    const isStreak = firstTry && st.current > 0 && st.current % 3 === 0;
    playCorrect();
    later(() => playKid('star'), 220);
    if (isStreak) {
      later(() => playKid('streak'), 150);
      later(() => playKid('firework'), 500);
    }
    setFb({ good: true, n: Date.now(), text: `${isStreak ? pickLine(ct.streak, st.current) : pickLine(ct.good, i + st.current)}  +${xp} XP`, big: isStreak, fw: firstTry });
    later(() => {
      setFb(null);
      if (i === items.length - 1) setDone(true);
      else setI((n) => n + 1);
    }, isStreak ? CHEER_FIREWORK_MS : firstTry ? 1900 : CHEER_MS);
  };

  if (done) {
    return (
      <div data-kidanim className="flex flex-col items-center py-2" style={{ animation: 'kid-zoom 450ms both' }}>
        <KidCheerStyles />
        <div className="relative flex min-h-[200px] items-end justify-center self-stretch">
          <Fireworks bursts={4} height={200} />
          <CheerBurst good big who={who} text={`${stars}/3 ⭐  +${xpRef.current + bonus} XP`} fireworks={false} />
        </div>
        <BigStars count={stars} />
        <div className="self-stretch"><PrimaryBtn label="▶" onClick={onContinue} /></div>
      </div>
    );
  }

  const cur = items[i];
  const cheerWho: MascotWho = i % 2 === 0 ? who : who === 'lexo' ? 'lexa' : 'lexo';
  return (
    <div>
      <KidCheerStyles />
      <div className="flex items-center justify-between">
        <span className="text-xs font-extrabold text-[#6B76A8]">{i + 1} / {items.length}</span>
        <StarRow count={stars} size={20} onDark={false} />
      </div>
      <div className="flex h-[150px] items-end justify-center">
        {fb ? <CheerBurst key={fb.n} good={fb.good} who={cheerWho} text={fb.text} big={fb.big} fireworks={fb.fw} /> : <Mascot who={cheerWho} pose="dusunuyor" size={84} />}
      </div>
      <QItem key={i} item={cur} lang={lang} rtl={rtl} ct={ct} gloss={glossOf?.(cur)} onWrong={onWrong} onRight={onRight} />
    </div>
  );
}
