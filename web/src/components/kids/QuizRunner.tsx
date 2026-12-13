'use client';

// components/kids/QuizRunner.tsx — Dünya Turu soru akışı (mobil kids.tsx QuizRunner'ın web karşılığı).
// 4 soru tipi (görselli, dinle-seç, boşluk doldur, dinle-yaz); ilk denemede doğru = +3 XP (anında),
// yıldız: 0 hata 3★, 1 hata 2★, 2+ hata 1★. Ses: playCorrect / wrong / star / fanfare. Bitince onComplete(stars).
import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Star, Volume2 } from 'lucide-react';
import type { KQ } from '@/lib/kidQuestions';
import { norm, TTS_LOCALE } from '@/lib/kidQuestions';
import { playCorrect, playKid, speak } from '@/lib/kidSounds';
import type { KidTourStrings } from '@/lib/kidTourStrings';

export const starsFor = (mistakes: number) => (mistakes === 0 ? 3 : mistakes === 1 ? 2 : 1);

interface Props {
  items: KQ[];
  lang: string;
  rtl: boolean;
  t: KidTourStrings;
  gloss?: string;
  /** 0 ise konu/sandık daha önce bitmiş (bonus yok); XP yine de her doğru cevapta verilir. */
  onXp: (n: number) => void;
  onComplete: (stars: number) => void;
  onContinue: () => void;
}

export function QuizRunner({ items, lang, rtl, t, gloss, onXp, onComplete, onContinue }: Props) {
  const [i, setI] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [wrong, setWrong] = useState<number[]>([]);
  const [ok, setOk] = useState(false);
  const [typed, setTyped] = useState('');
  const [badType, setBadType] = useState(false);
  const [finished, setFinished] = useState(false);
  const missedThis = useRef(false);
  const cur = items[i];
  const tts = TTS_LOCALE[lang] ?? lang;

  useEffect(() => {
    if (!cur || finished) return;
    if (cur.kind === 'listenPick' || cur.kind === 'listenType') speak(cur.say, tts);
  }, [cur, finished, tts]);

  const stars = starsFor(mistakes);
  const doneRef = useRef(false);
  useEffect(() => {
    if (finished && !doneRef.current) {
      doneRef.current = true;
      onComplete(stars);
      playKid(stars === 3 ? 'fanfare' : 'star');
    }
  }, [finished, stars, onComplete]);

  const rightFx = () => {
    setOk(true);
    playCorrect();
    if (!missedThis.current) onXp(3);
  };
  const wrongFx = () => {
    if (!missedThis.current) setMistakes((m) => m + 1);
    missedThis.current = true;
    playKid('wrong');
  };
  const advance = () => {
    if (i === items.length - 1) setFinished(true);
    else {
      setI(i + 1);
      setWrong([]);
      setOk(false);
      setTyped('');
      setBadType(false);
      missedThis.current = false;
    }
  };

  const pick = (n: number, ans: number) => {
    if (ok || wrong.includes(n)) return;
    if (n === ans) rightFx();
    else {
      setWrong((w) => [...w, n]);
      wrongFx();
    }
  };
  const submitType = (answer: string) => {
    if (ok) return;
    if (norm(typed) === norm(answer)) rightFx();
    else {
      setBadType(true);
      wrongFx();
    }
  };

  const dots = useMemo(() => items.map((_, k) => k), [items]);

  if (finished || !cur) {
    return (
      <div className="py-6 text-center">
        <div className="flex justify-center gap-1" aria-label={`${stars} / 3`}>
          {[1, 2, 3].map((n) => (
            <Star key={n} className={`h-12 w-12 ${n <= stars ? 'text-[#FFC83D]' : 'text-[#D5DCF5]'}`} fill="currentColor" />
          ))}
        </div>
        <p className="mt-2 text-lg font-extrabold">{t.quizDone}</p>
        <button type="button" onClick={onContinue} className="mt-4 w-full rounded-2xl bg-[#FF8A3D] py-3 text-base font-extrabold text-white shadow-[0_4px_0_#C85F1F] active:translate-y-0.5">
          {t.cont}
        </button>
      </div>
    );
  }

  const optBtn = (o: string, n: number, ans: number) => {
    const isWrong = wrong.includes(n);
    const isRight = ok && n === ans;
    return (
      <button
        key={`${n}-${o}`}
        type="button"
        dir={rtl ? 'rtl' : 'ltr'}
        onClick={() => pick(n, ans)}
        disabled={isWrong}
        aria-pressed={isRight}
        className={`rounded-2xl border-2 px-4 py-3 text-lg font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF8A3D] ${
          isRight ? 'border-[#17996B] bg-[#E3F7EE] text-[#0E6B49]' : isWrong ? 'border-red-300 bg-red-50 text-red-400 line-through' : 'border-[#D5DCF5] bg-white text-[#14286E] hover:bg-[#FFF6E5]'
        }`}
      >
        {o}
      </button>
    );
  };

  const speakBtn = (say: string) => (
    <button type="button" onClick={() => speak(say, tts)} aria-label="🔊" className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-[#FF8A3D] text-white shadow-[0_5px_0_#C85F1F] active:translate-y-0.5">
      <Volume2 size={36} />
    </button>
  );

  return (
    <div>
      <div className="mb-3 flex justify-center gap-1.5" aria-label={`${i + 1} / ${items.length}`}>
        {dots.map((k) => (
          <span key={k} className={`h-2.5 w-7 rounded-full ${k < i ? 'bg-[#17996B]' : k === i ? 'bg-[#FF8A3D]' : 'bg-[#D5DCF5]'}`} />
        ))}
      </div>

      {cur.kind === 'picture' && (
        <>
          <p className="rounded-2xl bg-[#FFF6E5] py-4 text-center text-7xl" aria-hidden="true">{cur.emoji}</p>
          <div className="mt-4 grid gap-2">{cur.opts.map((o, n) => optBtn(o, n, cur.ans))}</div>
        </>
      )}
      {cur.kind === 'cloze' && (
        <>
          <p dir={rtl ? 'rtl' : 'ltr'} className="rounded-2xl bg-[#FFF6E5] px-4 py-4 text-center text-xl font-extrabold text-[#14286E]">{cur.q.stem}</p>
          {gloss && <p className="mt-2 text-center text-sm font-semibold text-[#6B76A8]">{gloss}</p>}
          <div className="mt-4 grid gap-2">{cur.q.opts.map((o, n) => optBtn(o, n, cur.q.ans))}</div>
        </>
      )}
      {cur.kind === 'listenPick' && (
        <>
          {speakBtn(cur.say)}
          <div className="mt-4 grid gap-2">{cur.opts.map((o, n) => optBtn(o, n, cur.ans))}</div>
        </>
      )}
      {cur.kind === 'listenType' && (
        <>
          {speakBtn(cur.say)}
          <form
            className="mt-4 flex gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              submitType(cur.answer);
            }}
          >
            <input
              value={typed}
              onChange={(e) => {
                setTyped(e.target.value);
                setBadType(false);
              }}
              disabled={ok}
              autoComplete="off"
              autoCapitalize="none"
              spellCheck={false}
              dir={rtl ? 'rtl' : 'ltr'}
              className={`min-w-0 flex-1 rounded-2xl border-2 px-4 py-3 text-lg font-bold text-[#14286E] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF8A3D] ${ok ? 'border-[#17996B] bg-[#E3F7EE]' : badType ? 'border-red-300 bg-red-50' : 'border-[#D5DCF5]'}`}
            />
            <button type="submit" disabled={ok || !typed.trim()} aria-label="✓" className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FF8A3D] text-white shadow-[0_4px_0_#C85F1F] disabled:opacity-50">
              <Check size={26} />
            </button>
          </form>
          {badType && !ok && <p className="mt-2 text-center text-xs font-semibold text-[#6B76A8]">{cur.answer.length} ·  {cur.answer.charAt(0)}…</p>}
        </>
      )}

      <p role="status" aria-live="polite" className={`mt-3 min-h-6 text-center text-sm font-extrabold ${ok ? 'text-[#0E6B49]' : 'text-red-500'}`}>
        {ok ? `✓ ${!missedThis.current ? '+3 XP' : ''}` : wrong.length > 0 || badType ? t.tryAgain : ''}
      </p>
      {ok && (
        <button type="button" onClick={advance} className="mt-2 w-full rounded-2xl bg-[#FF8A3D] py-3 text-base font-extrabold text-white shadow-[0_4px_0_#C85F1F] active:translate-y-0.5">
          {i === items.length - 1 ? t.cont : t.next}
        </button>
      )}
    </div>
  );
}
