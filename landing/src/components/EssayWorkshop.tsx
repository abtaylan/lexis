'use client';

// EssayWorkshop.tsx — "Yazma Atölyesi" (essay dersleri) tanıtım bölümü. Sağdaki örnek metin uygulamadaki
// renkli paragraf yapısını gösterir; İngilizce essay olduğu için çevrilmez.
import { ArrowRight, BookOpen, LayoutList, ListChecks } from 'lucide-react';
import { useLocale } from '@/lib/i18n';
import { REGISTER_URL } from '@/lib/config';
import { ESSAY_LANDING } from '@/lib/essayLandingStrings';
import { Reveal } from './Reveal';
import { MagneticButton } from './MagneticButton';

// Uygulamadaki kalıp renkleriyle aynı (zemin / yazı).
const BLOCKS = [
  { bg: '#FFE8B8', ink: '#4A3300', phrase: 'It is often argued that', rest: ' students learn better online.' },
  { bg: '#CFE9FF', ink: '#0E3A66', phrase: 'Furthermore,', rest: ' recorded lessons can be watched again.' },
  { bg: '#DCD3FF', ink: '#2A1A70', phrase: 'Admittedly,', rest: ' face-to-face classes offer quicker feedback.' },
  { bg: '#CDEFD9', ink: '#0F4A2A', phrase: 'For this reason,', rest: ' schools should combine both.' },
  { bg: '#FFD6DD', ink: '#6B1325', phrase: 'In conclusion,', rest: ' a mixed model works best.' },
];

const ICONS = [BookOpen, LayoutList, ListChecks];

export function EssayWorkshop() {
  const { locale } = useLocale();
  const s = ESSAY_LANDING[locale] ?? ESSAY_LANDING.en;

  return (
    <section id="essay" className="relative overflow-hidden py-24">
      <div className="mx-auto grid max-w-6xl items-center gap-12 px-5 lg:grid-cols-[1fr_1.05fr]">
        <div>
          <Reveal>
            <span className="inline-flex rounded-full border border-white/15 bg-white/[0.06] px-3.5 py-1.5 text-xs font-semibold text-white/80">{s.badge}</span>
            <h2 className="display mt-5 text-3xl font-bold tracking-tight text-white sm:text-4xl">{s.title}</h2>
            <p className="mt-4 max-w-xl text-lg text-white/70">{s.sub}</p>
          </Reveal>
          <div className="mt-8 grid gap-3">
            {s.points.map((p, i) => {
              const Icon = ICONS[i];
              return (
                <Reveal key={p.t} delay={i * 70}>
                  <div className="spot flex gap-4 rounded-2xl p-5">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#4C6FFF] text-white"><Icon className="h-5 w-5" /></div>
                    <div>
                      <h3 className="text-base font-semibold text-white">{p.t}</h3>
                      <p className="mt-1 text-sm leading-relaxed text-white/60">{p.d}</p>
                    </div>
                  </div>
                </Reveal>
              );
            })}
          </div>
          <p className="mt-5 text-sm leading-relaxed text-white/55">{s.note}</p>
          <MagneticButton href={REGISTER_URL} className="mt-8 items-center gap-2 rounded-full bg-white px-7 py-3.5 font-semibold text-[var(--navy-900)] shadow-lg">
            {s.cta}
            <ArrowRight className="h-4 w-4 rtl:rotate-180" />
          </MagneticButton>
        </div>

        <div className="rounded-[28px] border border-white/10 bg-[#0d1638] p-5 sm:p-6">
          {BLOCKS.map((b, i) => (
            <Reveal key={b.phrase} delay={i * 110} className={i ? 'mt-3' : ''}>
              <div className="rounded-2xl p-4" style={{ background: b.bg, color: b.ink }}>
                <p className="text-xs font-extrabold">{s.blocks[i]}</p>
                <p dir="ltr" lang="en" className="mt-1 text-left text-[15px] leading-relaxed"><b>{b.phrase}</b>{b.rest}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
