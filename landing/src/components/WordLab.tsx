'use client';

import { GraduationCap, Network, Ghost, Radio, Share2, ArrowRight } from 'lucide-react';
import { useLocale } from '@/lib/i18n';
import { REGISTER_URL } from '@/lib/config';
import { wordLabT } from '@/lib/wordLabStrings';
import { WORD_LAB_LANDING } from '@/lib/wordLabLandingStrings';
import { Reveal } from './Reveal';

/**
 * Kelime Atölyesi (17 Aralık 2026): zayıf kelimelerden üretilen 5 özellik. Başlık/alt başlık/özellik adları
 * uygulamayla ORTAK (wordLabStrings.ts); landing'e özel kicker/başlık/CTA wordLabLandingStrings.ts'te.
 * Hero'daki "Kelime Atölyesi" çipi bu bölümün #word-lab bağlantısına gider. Düzen MoreFeatures ile aynı kartsız ızgara dili.
 */
export function WordLab() {
  const { locale } = useLocale();
  const w = wordLabT(locale);
  const l = WORD_LAB_LANDING[locale] ?? WORD_LAB_LANDING.en;

  const items = [
    { icon: GraduationCap, title: w.teachTitle, desc: w.teachSub },
    { icon: Network, title: w.mapTitle, desc: w.mapSub },
    { icon: Ghost, title: w.ghostTitle, desc: w.ghostSub },
    { icon: Radio, title: w.radioTitle, desc: w.radioSub },
    { icon: Share2, title: w.cardTitle, desc: w.cardSub },
  ];

  return (
    <section id="word-lab" className="mx-auto max-w-6xl px-5 py-20">
      <Reveal className="mb-14 max-w-2xl">
        <span className="inline-block rounded-full bg-[var(--brand-50)] px-3 py-1 text-[11px] font-bold tracking-wider text-[var(--brand-600)]">{l.kicker}</span>
        <h2 className="display mt-4 text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">{w.group}</h2>
        <p className="mt-3 text-lg text-gray-500">{l.title}</p>
      </Reveal>

      <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-3 lg:items-stretch">
        {items.map((item, i) => (
          <Reveal key={item.title} delay={i * 80} variant={i % 2 === 0 ? 'left' : 'right'} className="h-full">
            <div className="spot flex h-full flex-col gap-3 rounded-2xl p-5">
              <span className="feature-dot" />
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--brand-50)] text-[var(--brand-600)]">
                <item.icon className="h-6 w-6" />
              </div>
              <h3 className="text-base font-semibold text-gray-900">{item.title}</h3>
              <p className="text-sm leading-relaxed text-gray-500">{item.desc}</p>
            </div>
          </Reveal>
        ))}
        <Reveal delay={5 * 80} variant="right" className="h-full">
          <a
            href={REGISTER_URL}
            className="spot flex h-full flex-col items-start justify-center gap-3 rounded-2xl p-5 text-base font-semibold text-[var(--brand-600)] hover:underline"
          >
            <span className="inline-flex items-center gap-2">
              {l.cta}
              <ArrowRight className="h-4 w-4 rtl:rotate-180" />
            </span>
          </a>
        </Reveal>
      </div>
    </section>
  );
}
