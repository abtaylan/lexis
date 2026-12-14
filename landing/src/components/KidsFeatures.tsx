'use client';

// KidsFeatures.tsx — /cocuk "Lexo & Lexa dünyasında neler var?" bölümü (13 Aralık 2026): solda fragman (dokununca oynar),
// sağda dizinin özellikleri. Fragman kimliği ve kanal bağlantısı yetişkin sayfasıyla ortak (lexoLexaStrings).
import { useState } from 'react';
import { BarChart3, Film, Layers, Music2, Play, Users } from 'lucide-react';
import { useLocale } from '@/lib/i18n';
import { KIDS_PLUS } from '@/lib/kidsPlus';
import { KIDS_FOCUS_D, KIDS_FOCUS_T } from '@/lib/landingPlus';
import { LEXO_LEXA_LANDING, LEXO_LEXA_STORY, LEXO_LEXA_TRAILER_ID, LEXO_LEXA_YOUTUBE_URL } from '@/lib/lexoLexaStrings';
import { Reveal } from './Reveal';

const COLORS = ['#3F62F5', '#2FB8A8', '#EC4899', '#FF8A3D', '#7B5CFA', '#17996B'];
const ICONS = [Film, BarChart3, Layers, Play, Music2, Users];

export function KidsFeatures() {
  const { locale } = useLocale();
  const p = KIDS_PLUS[locale] ?? KIDS_PLUS.en;
  const ll = LEXO_LEXA_LANDING[locale] ?? LEXO_LEXA_LANDING.en;
  const st = LEXO_LEXA_STORY[locale] ?? LEXO_LEXA_STORY.en;
  const [playing, setPlaying] = useState(false);
  const items = [
    { t: p.f1t, d: p.f1d }, { t: p.f2t, d: p.f2d }, { t: p.f3t, d: p.f3d }, { t: p.f4t, d: p.f4d }, { t: p.f5t, d: p.f5d },
    { t: KIDS_FOCUS_T[locale] ?? KIDS_FOCUS_T.en, d: KIDS_FOCUS_D[locale] ?? KIDS_FOCUS_D.en },
  ];

  return (
    <section id="world" className="bg-[#FFF6DB] px-5 py-16">
      <div className="mx-auto max-w-6xl">
        <h2 className="kid-display text-center text-3xl font-extrabold text-[#14286E] sm:text-4xl">{p.featTitle}</h2>
        <div className="mt-10 grid items-center gap-10 md:grid-cols-[auto_1fr]">
          <Reveal variant="scale" className="flex flex-col items-center">
            <div className="relative w-[250px] overflow-hidden rounded-[2rem] border-4 border-[#14286E] bg-black shadow-[0_8px_0_rgba(20,40,110,0.35)]" style={{ aspectRatio: '9 / 16' }}>
              {playing ? (
                <iframe
                  src={`https://www.youtube-nocookie.com/embed/${LEXO_LEXA_TRAILER_ID}?autoplay=1&rel=0&playsinline=1`}
                  title="Lexo & Lexa"
                  className="absolute inset-0 h-full w-full"
                  allow="autoplay; encrypted-media; picture-in-picture"
                  allowFullScreen
                />
              ) : (
                <button type="button" onClick={() => setPlaying(true)} aria-label={ll.play} className="group absolute inset-0 h-full w-full">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={`https://i.ytimg.com/vi/${LEXO_LEXA_TRAILER_ID}/hqdefault.jpg`} alt="" loading="lazy" className="h-full w-full object-cover" />
                  <span className="absolute inset-0 flex items-center justify-center bg-black/15 transition group-hover:bg-black/25">
                    <span className="flex h-20 w-20 items-center justify-center rounded-full bg-[#FF8A3D] text-white shadow-[0_6px_0_#C85F1F] transition group-hover:scale-105">
                      <Play size={34} fill="currentColor" />
                    </span>
                  </span>
                  <span className="kid-display absolute inset-x-3 bottom-3 rounded-2xl bg-white px-3 py-2 text-sm font-extrabold text-[#14286E]">{st.trailer}</span>
                </button>
              )}
            </div>
            <a href={LEXO_LEXA_YOUTUBE_URL} target="_blank" rel="noopener noreferrer" className="kid-btn mt-6 inline-flex items-center gap-2 rounded-full bg-[#FF8A3D] px-6 py-3 text-sm font-extrabold text-white">
              <Play size={16} fill="currentColor" /> {ll.channel}
            </a>
          </Reveal>

          <ul className="grid gap-4 sm:grid-cols-2">
            {items.map((it, i) => {
              const Icon = ICONS[i];
              return (
                <li key={it.t} className={i === 4 ? 'sm:col-span-2' : ''}>
                  <Reveal delay={i * 70} variant="scale" className="h-full">
                    <div className="flex h-full gap-4 rounded-3xl bg-white p-5 shadow-[0_6px_0_rgba(20,40,110,0.14)]">
                      <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl text-white" style={{ background: COLORS[i] }}>
                        <Icon className="h-7 w-7" aria-hidden />
                      </span>
                      <div>
                        <h3 className="kid-display text-lg font-extrabold text-[#14286E]">{it.t}</h3>
                        <p className="mt-1 text-[15px] font-semibold leading-relaxed text-[#5B6BB5]">{it.d}</p>
                      </div>
                    </div>
                  </Reveal>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
