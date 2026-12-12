'use client';

// TypedWord.tsx — Hero'da "Merhaba → Hello → مرحبا …" diye 13 dilde yazılıp silinen kelime (12 Aralık 2026).
// Süs amaçlıdır (aria-hidden); asıl mesaj h1'dedir. prefers-reduced-motion: yazma/silme yok, kelime sadece değişir.
import { useEffect, useState } from 'react';
import { GLOBE_LANGS, GLOBE_WORDS } from '@/lib/globeWords';

export function TypedWord({ concept = 0 }: { concept?: number }) {
  const [lang, setLang] = useState(0);
  const [len, setLen] = useState(GLOBE_WORDS[concept][0].length);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let timer = 0;
    let l = 0;
    let n = GLOBE_WORDS[concept][0].length;
    let phase: 'hold' | 'erase' | 'type' = 'hold';
    const step = () => {
      const word = GLOBE_WORDS[concept][l];
      if (reduced) {
        l = (l + 1) % GLOBE_LANGS.length;
        setLang(l);
        setLen(GLOBE_WORDS[concept][l].length);
        timer = window.setTimeout(step, 2600);
        return;
      }
      if (phase === 'hold') {
        phase = 'erase';
        timer = window.setTimeout(step, 1700);
      } else if (phase === 'erase') {
        n -= 1;
        setLen(Math.max(n, 0));
        if (n <= 0) {
          l = (l + 1) % GLOBE_LANGS.length;
          setLang(l);
          phase = 'type';
        }
        timer = window.setTimeout(step, 45);
      } else {
        n += 1;
        setLen(n);
        if (n >= GLOBE_WORDS[concept][l].length) phase = 'hold';
        timer = window.setTimeout(step, 85);
      }
      void word;
    };
    timer = window.setTimeout(step, 1700);
    return () => window.clearTimeout(timer);
  }, [concept]);

  const word = GLOBE_WORDS[concept][lang];
  const shown = Array.from(word).slice(0, len).join('');
  const rtl = GLOBE_LANGS[lang].code === 'ar';
  return (
    <div aria-hidden className="select-none">
      <div dir={rtl ? 'rtl' : 'ltr'} className="display h-[1.15em] text-5xl font-bold leading-none text-[var(--brand-400)] sm:text-6xl">
        {shown}
        <span className="caret ml-1 inline-block h-[0.85em] w-[3px] translate-y-[0.08em] bg-[var(--accent-500)] align-baseline" />
      </div>
      <div className="mt-2 text-sm font-medium text-white/60">{GLOBE_LANGS[lang].name}</div>
    </div>
  );
}
