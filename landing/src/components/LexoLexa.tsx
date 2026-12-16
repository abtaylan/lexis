'use client';

import { useLocale } from '@/lib/i18n';
import { LEXO_LEXA_LANDING } from '@/lib/lexoLexaStrings';
import { Reveal } from './Reveal';
import { WorldBackdrop } from './WorldBackdrop';
import { StoryGlobe } from './StoryGlobe';

/**
 * "Lexo & Lexa ile tanış" — hikâyelerin dünyası (16 Aralık 2026): küre üzerinde işaretli hikâyeler,
 * bir noktaya dokununca bölge, yol, tarih ve karakterler. Veri: lib/storyGlobeData.ts;
 * hikâye başlıkları lexoLexaStrings.ts. Yeni hikâye eklemek: ikisine de satır ekle.
 */
export function LexoLexa() {
  const { locale } = useLocale();
  const s = LEXO_LEXA_LANDING[locale] ?? LEXO_LEXA_LANDING.en;

  return (
    <section id="lexo-lexa" className="relative overflow-hidden py-24" style={{ background: 'linear-gradient(160deg, #0B1E46 0%, #081A3D 100%)' }}>
      <WorldBackdrop className="pointer-events-none absolute inset-0" opacity={0.1} />
      <div className="relative mx-auto max-w-6xl px-5">
        <Reveal className="mx-auto max-w-2xl text-center">
          <span className="inline-block rounded-full border border-sky-400/40 bg-sky-400/10 px-3 py-1 text-[11px] font-bold tracking-wider text-sky-300">{s.kicker}</span>
          <h2 className="display mt-4 text-3xl font-bold tracking-tight text-white sm:text-4xl">{s.title}</h2>
          <p className="mt-3 text-lg text-slate-300">{s.subtitle}</p>
        </Reveal>

        <Reveal delay={40} className="mt-6">
          <StoryGlobe />
        </Reveal>
      </div>
    </section>
  );
}
