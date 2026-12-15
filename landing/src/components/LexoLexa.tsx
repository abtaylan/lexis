'use client';

import { useState } from 'react';
import { Play } from 'lucide-react';
import { useLocale } from '@/lib/i18n';
import {
  LEXO_LEXA_LANDING, LEXO_LEXA_STORY, LEXO_LEXA_TRAILER_ID, LEXO_LEXA_YOUTUBE_URL,
} from '@/lib/lexoLexaStrings';
import { Reveal } from './Reveal';
import { WorldBackdrop } from './WorldBackdrop';

/**
 * "Lexo & Lexa ile tanış" — çizgi film serisi tanıtım bölümü.
 * Sol: sabit fragman (son bölüm değil — seri büyüdükçe eskimez); sağ: hikâye
 * (Hikâye 1 / Kutsal Yolculuk / Endülüs / Balkanlar / Özbekistan, her biri 9 sezon) + sezon sekmeleri + sezon paneli.
 * Sezon başlıkları dilden bağımsız (dizi İngilizce); sadece UI metinleri çevrilir.
 */
type Known = { title: string; level: string; words: string[]; blurb: 'b1' | 'b2' | 'b3' };

const STORIES: { start: number; known: Known[] }[] = [
  {
    start: 1,
    known: [
      { title: 'High Seas', level: 'B1', words: ['rumor', 'suspicious', 'sneak', 'dig', 'bargain'], blurb: 'b1' },
      { title: 'Lexo Gets a Job', level: 'B1+', words: ['apprentice', 'literally', 'exhibit', 'rescue', 'evidence'], blurb: 'b2' },
      { title: 'The Great Contest', level: 'B2', words: [], blurb: 'b3' },
    ],
  },
  { start: 10, known: [] },
  { start: 19, known: [] },
  { start: 28, known: [] },
  { start: 37, known: [] },
  { start: 46, known: [] },
  { start: 55, known: [] },
];
const SEASONS_PER_STORY = 9;

export function LexoLexa() {
  const { locale } = useLocale();
  const s = LEXO_LEXA_LANDING[locale] ?? LEXO_LEXA_LANDING.en;
  const t = LEXO_LEXA_STORY[locale] ?? LEXO_LEXA_STORY.en;
  const [playing, setPlaying] = useState(false);
  const [story, setStory] = useState(0);
  const [idx, setIdx] = useState(0);

  const g = STORIES[story];
  const num = g.start + idx;
  const known = g.known[idx];
  const seasonLabel = (n: number) => t.season.replace('{n}', String(n));
  const isLive = story === 0 && idx === 0;

  const pickStory = (i: number) => { setStory(i); setIdx(0); };

  return (
    <section id="lexo-lexa" className="relative overflow-hidden py-24" style={{ background: 'linear-gradient(160deg, #0B1E46 0%, #081A3D 100%)' }}>
      <WorldBackdrop className="pointer-events-none absolute inset-0" opacity={0.1} />
      <div className="relative mx-auto max-w-5xl px-5">
        <Reveal className="mx-auto max-w-2xl text-center">
          <span className="inline-block rounded-full border border-sky-400/40 bg-sky-400/10 px-3 py-1 text-[11px] font-bold tracking-wider text-sky-300">{s.kicker}</span>
          <h2 className="display mt-4 text-3xl font-bold tracking-tight text-white sm:text-4xl">{s.title}</h2>
          <p className="mt-3 text-lg text-slate-300">{s.subtitle}</p>
        </Reveal>

        <div className="mt-12 grid items-center gap-12 md:grid-cols-[auto_1fr]">
          {/* Fragman */}
          <Reveal variant="scale" className="flex flex-col items-center">
            <div className="relative">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/mascots/lexo-merhaba.png" alt="" aria-hidden="true" width={120} height={130} loading="lazy" className="pointer-events-none absolute -left-16 bottom-16 z-10 hidden h-auto w-28 lg:block" />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/mascots/lexa-mutlu.png" alt="" aria-hidden="true" width={120} height={130} loading="lazy" className="pointer-events-none absolute -right-16 bottom-16 z-10 hidden h-auto w-28 lg:block" />
              <div className="relative w-[250px] overflow-hidden rounded-3xl border border-white/10 bg-black shadow-2xl" style={{ aspectRatio: '9 / 16' }}>
                {playing ? (
                  <iframe
                    src={`https://www.youtube-nocookie.com/embed/${LEXO_LEXA_TRAILER_ID}?autoplay=1&rel=0&playsinline=1`}
                    title="Lexo & Lexa"
                    className="absolute inset-0 h-full w-full"
                    allow="autoplay; encrypted-media; picture-in-picture"
                    allowFullScreen
                  />
                ) : (
                  <button type="button" onClick={() => setPlaying(true)} aria-label={s.play} className="group absolute inset-0 h-full w-full">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={`https://i.ytimg.com/vi/${LEXO_LEXA_TRAILER_ID}/hqdefault.jpg`} alt="" loading="lazy" className="h-full w-full object-cover opacity-90" />
                    <span className="absolute inset-0 flex items-center justify-center bg-black/20 transition group-hover:bg-black/30">
                      <span className="flex h-16 w-16 items-center justify-center rounded-full bg-white/95 text-[#0B1E46] shadow-xl transition group-hover:scale-105">
                        <Play size={28} fill="currentColor" />
                      </span>
                    </span>
                    <span className="absolute inset-x-3 bottom-3 flex items-center justify-between rounded-2xl bg-black/50 px-3.5 py-2.5 text-white backdrop-blur-sm">
                      <span className="text-[13px] font-bold">{t.trailer}</span>
                      <span className="text-xs text-slate-200">0:18</span>
                    </span>
                  </button>
                )}
              </div>
            </div>
            <p className="mt-4 text-sm font-semibold text-sky-300">{t.note}</p>
          </Reveal>

          {/* Hikâye + sezon sekmeleri */}
          <Reveal delay={80} className="flex min-w-0 flex-col gap-4">
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-3">
              {[0, 1, 2, 3, 4, 5, 6].map((i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => pickStory(i)}
                  aria-pressed={story === i}
                  className={`rounded-2xl border p-3.5 text-start text-white transition ${story === i ? 'border-indigo-400 bg-indigo-500/25' : 'border-white/15 bg-white/5 hover:bg-white/10'}`}
                >
                  <span className={`block text-[11px] font-bold tracking-wider ${story === i ? 'text-indigo-200' : 'text-slate-400'}`}>
                    {t.storyWord} {i + 1}{i >= 1 ? ` · ${t.soon}` : ''}
                  </span>
                  <span className="display mt-1 block text-base font-extrabold leading-tight sm:text-lg">{[t.story1, t.story2, t.story3, t.story4, t.story5, t.story6, t.story7][i]}</span>
                  <span className="mt-0.5 block text-xs text-slate-300">{t.meta}</span>
                </button>
              ))}
            </div>

            <div className="flex flex-wrap gap-2" role="group">
              {Array.from({ length: SEASONS_PER_STORY }, (_, k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setIdx(k)}
                  aria-pressed={idx === k}
                  aria-label={seasonLabel(g.start + k)}
                  className={`min-w-[46px] rounded-full border px-3 py-2 text-sm font-bold transition ${idx === k ? 'border-white bg-white text-[#0B1E46]' : 'border-white/30 text-slate-200 hover:bg-white/10'}`}
                >
                  S{g.start + k}
                </button>
              ))}
            </div>

            <div className="spot flex min-h-[220px] flex-col gap-3 rounded-3xl p-6">
              <div className="flex items-baseline justify-between gap-3">
                <p className="display text-2xl font-extrabold text-white">{known ? known.title : seasonLabel(num)}</p>
                {known?.level && (
                  <span className="shrink-0 rounded-full border border-sky-300/40 px-2.5 py-1 text-xs font-bold text-sky-300">{known.level}</span>
                )}
              </div>
              <p className="text-[15px] leading-relaxed text-slate-300">{known ? t[known.blurb] : t.coming}</p>
              {known && known.words.length > 0 && (
                <div>
                  <p className="mb-2 text-xs font-bold tracking-wider text-slate-400">{t.words}</p>
                  <div className="flex flex-wrap gap-2">
                    {known.words.map((w) => (
                      <span key={w} className="rounded-lg bg-indigo-500/25 px-3 py-1.5 text-sm font-semibold text-white">{w}</span>
                    ))}
                  </div>
                </div>
              )}
              {!isLive && (
                <span className="w-fit rounded-full bg-amber-400/15 px-3 py-1 text-xs font-bold tracking-wide text-amber-300">{t.soon}</span>
              )}
            </div>

            <div>
              <a href={LEXO_LEXA_YOUTUBE_URL} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-bold text-white transition hover:brightness-110" style={{ background: 'linear-gradient(120deg, #378ADD, #534AB7)' }}>
                <Play size={16} fill="currentColor" /> {s.channel}
              </a>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
