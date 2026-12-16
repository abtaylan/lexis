'use client';

import { useEffect, useState } from 'react';
import { Play, X } from 'lucide-react';
import { useLocale } from '@/lib/i18n';
import { LEXO_LEXA_LANDING, LEXO_LEXA_STORY, LEXO_LEXA_TRAILER_ID } from '@/lib/lexoLexaStrings';
import { Reveal } from './Reveal';
import { WorldBackdrop } from './WorldBackdrop';
import { StoryGlobe } from './StoryGlobe';
import { SpaceBackdrop } from './SpaceBackdrop';

/**
 * "Lexo & Lexa ile tanış" — hikâyelerin dünyası (16 Aralık 2026): küre üzerinde işaretli hikâyeler,
 * bir noktaya dokununca bölge, yol, tarih ve karakterler. Veri: lib/storyGlobeData.ts;
 * hikâye başlıkları lexoLexaStrings.ts. Yeni hikâye eklemek: ikisine de satır ekle.
 */
export function LexoLexa() {
  const { locale } = useLocale();
  const s = LEXO_LEXA_LANDING[locale] ?? LEXO_LEXA_LANDING.en;
  const t = LEXO_LEXA_STORY[locale] ?? LEXO_LEXA_STORY.en;
  const [trailer, setTrailer] = useState(false);
  useEffect(() => {
    if (!trailer) return;
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') setTrailer(false); };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [trailer]);

  return (
    <section id="lexo-lexa" className="relative overflow-hidden py-24" style={{ background: 'linear-gradient(160deg, #0B1E46 0%, #081A3D 100%)' }}>
      <WorldBackdrop className="pointer-events-none absolute inset-0" opacity={0.1} />
      <SpaceBackdrop />
      <div className="relative mx-auto max-w-6xl px-5">
        <Reveal className="mx-auto max-w-2xl text-center">
          <span className="inline-block rounded-full border border-sky-400/40 bg-sky-400/10 px-3 py-1 text-[11px] font-bold tracking-wider text-sky-300">{s.kicker}</span>
          <h2 className="display mt-4 text-3xl font-bold tracking-tight text-white sm:text-4xl">{s.title}</h2>
          <p className="mt-3 text-lg text-slate-300">{s.subtitle}</p>
          <button type="button" onClick={() => setTrailer(true)} className="mt-5 inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-white/20">
            <Play size={15} fill="currentColor" /> {t.trailer}
          </button>
        </Reveal>

        <Reveal delay={40} className="mt-6">
          <StoryGlobe />
        </Reveal>
      </div>
      {trailer && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/80 p-4" role="dialog" aria-modal="true" aria-label={t.trailer} onClick={() => setTrailer(false)}>
          <div className="relative w-[min(320px,80vw)] overflow-hidden rounded-3xl border border-white/10 bg-black shadow-2xl" style={{ aspectRatio: '9 / 16' }} onClick={(e) => e.stopPropagation()}>
            <iframe
              src={`https://www.youtube-nocookie.com/embed/${LEXO_LEXA_TRAILER_ID}?autoplay=1&rel=0&playsinline=1`}
              title="Lexo & Lexa"
              className="absolute inset-0 h-full w-full"
              allow="autoplay; encrypted-media; picture-in-picture"
              allowFullScreen
            />
          </div>
          <button type="button" onClick={() => setTrailer(false)} aria-label="Close" className="absolute end-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25">
            <X size={20} />
          </button>
        </div>
      )}
    </section>
  );
}
