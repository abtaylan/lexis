'use client';

// News in Lexis seslendirme: tarayıcının kendi sesi (ücretsiz) + okunan kelimenin takibi + süre çubuğu.
// Metin cümle cümle okunur (Chrome uzun metni yarıda kesiyor). Ses motoru kelime olayı (onboundary)
// vermiyorsa konum, okuma hızından tahmin edilir.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { Locale } from '@/lib/i18n';

export interface Token { text: string; at: number; word: boolean }
interface Sentence { block: number; at: number; text: string; before: number }
export interface Spoken { block: number; at: number }

/** Hız 1 iken saniyede okunan yaklaşık karakter sayısı. */
const CPS: Partial<Record<Locale, number>> = { zh: 4.5, ja: 6.5, ko: 7, ar: 11 };

type Seg = { segment: string; index: number; isWordLike?: boolean };

function segments(text: string, lang: string, granularity: 'word' | 'sentence'): Seg[] {
  if (typeof Intl !== 'undefined' && 'Segmenter' in Intl) {
    return Array.from(new Intl.Segmenter(lang, { granularity }).segment(text)) as Seg[];
  }
  const re = granularity === 'word' ? /\s+|[^\s]+/g : /[^.!?。！？؟]+[.!?。！？؟]*\s*/g;
  return Array.from(text.matchAll(re), (m) => ({ segment: m[0], index: m.index, isWordLike: /\S/.test(m[0]) }));
}

export function useReadAloud(blocks: string[], lang: Locale, speechCode: string, rate: number) {
  const key = `${speechCode}|${rate}|${blocks.join('\n')}`;
  const { tokens, sentences, total } = useMemo(() => {
    const tokens: Token[][] = blocks.map((b) =>
      segments(b, lang, 'word').map((s) => ({ text: s.segment, at: s.index, word: !!s.isWordLike })),
    );
    const sentences: Sentence[] = [];
    let before = 0;
    blocks.forEach((b, block) => {
      for (const s of segments(b, lang, 'sentence')) {
        if (s.segment.trim()) sentences.push({ block, at: s.index, text: s.segment, before });
        before += s.segment.length;
      }
    });
    return { tokens, sentences, total: before };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const [playing, setPlaying] = useState(false);
  const [spoken, setSpoken] = useState<Spoken | null>(null);
  const [progress, setProgress] = useState(0); // 0..1
  const [elapsed, setElapsed] = useState(0); // sn
  const [duration, setDuration] = useState(0); // sn (tahmini)
  const session = useRef(0);
  const timer = useRef<number | undefined>(undefined);
  const current = useRef<SpeechSynthesisUtterance | null>(null); // Chrome olayları kaybetmesin

  const estimate = total / ((CPS[lang] ?? 14) * rate);

  const halt = useCallback(() => {
    session.current += 1;
    window.clearInterval(timer.current);
    window.speechSynthesis?.cancel();
    setPlaying(false);
    setSpoken(null);
  }, []);

  // Dil/seviye/metin değişince veya sayfadan çıkınca sesi kes, çubuğu sıfırla.
  useEffect(() => () => {
    halt();
    setProgress(0);
    setElapsed(0);
    setDuration(0);
  }, [key, halt]);

  const play = () => {
    const synth = window.speechSynthesis;
    if (!synth || !sentences.length) return;
    halt();
    const id = session.current;
    const startedAt = performance.now();
    let cps = (CPS[lang] ?? 14) * rate;
    let index = 0;
    let sentenceStart = startedAt;
    let boundaries = false;

    const mark = (s: Sentence, offset: number) => {
      const at = s.at + offset;
      const word = tokens[s.block].filter((t) => t.word && t.at <= at).pop();
      if (word) setSpoken({ block: s.block, at: word.at });
      const pos = Math.min(total, s.before + offset);
      setProgress(pos / total);
    };

    const speak = () => {
      const s = sentences[index];
      const u = new SpeechSynthesisUtterance(s.text);
      u.lang = speechCode;
      u.rate = rate;
      boundaries = false;
      sentenceStart = performance.now();
      u.onstart = () => {
        if (session.current !== id) return;
        sentenceStart = performance.now();
        mark(s, 0);
      };
      u.onboundary = (e) => {
        if (session.current !== id || (e.name && e.name !== 'word')) return;
        boundaries = true;
        mark(s, e.charIndex);
      };
      u.onend = () => {
        if (session.current !== id) return;
        const took = (performance.now() - sentenceStart) / 1000;
        if (took > 0.5) cps = s.text.length / took; // bu sesin gerçek hızı
        index += 1;
        if (index < sentences.length) { speak(); return; }
        window.clearInterval(timer.current);
        const all = (performance.now() - startedAt) / 1000;
        setElapsed(all);
        setDuration(all);
        setProgress(1);
        setPlaying(false);
        setSpoken(null);
      };
      u.onerror = () => { if (session.current === id) halt(); };
      current.current = u;
      synth.speak(u);
    };

    setPlaying(true);
    setProgress(0);
    setElapsed(0);
    setDuration(estimate);
    timer.current = window.setInterval(() => {
      const now = performance.now();
      const s = sentences[index];
      if (!s) return;
      const gone = (now - startedAt) / 1000;
      const inSentence = (now - sentenceStart) / 1000;
      // Kelime olayı gelmeyen seslerde konumu hızdan tahmin et.
      if (!boundaries && synth.speaking && inSentence > 0.3) mark(s, Math.min(s.text.length - 1, Math.floor(inSentence * cps)));
      setElapsed(gone);
      setDuration(Math.max(gone, gone + (total - s.before - Math.min(s.text.length, inSentence * cps)) / cps));
    }, 150);
    speak();
  };

  return { tokens, playing, spoken, progress, elapsed, duration, toggle: playing ? halt : play };
}
