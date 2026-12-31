'use client';

// ReadingLab.tsx — "Makale Çalışması" (6 adımlı haber/makale çalışması + Kalıplar) tanıtım bölümü, 31 Aralık 2026.
// Sağdaki 6 adım uygulamadaki sırayla gelir; EssayWorkshop ile aynı düzen.
import { ArrowRight, ClipboardList, Layers, Library } from 'lucide-react';
import { useLocale } from '@/lib/i18n';
import { REGISTER_URL } from '@/lib/config';
import { READING_LAB_LANDING } from '@/lib/readingLabLandingStrings';
import { Reveal } from './Reveal';
import { MagneticButton } from './MagneticButton';

const ICONS = [ClipboardList, Layers, Library];
const HUES = ['#4C6FFF', '#7B5CFA', '#0EA5E9', '#10B981', '#F59E0B', '#EC4899'];

export function ReadingLab() {
  const { locale } = useLocale();
  const s = READING_LAB_LANDING[locale] ?? READING_LAB_LANDING.en;

  return (
    <section id="reading-lab" className="relative overflow-hidden py-24">
      <div className="mx-auto grid max-w-6xl items-center gap-12 px-5 lg:grid-cols-[1.05fr_1fr]">
        <div className="order-2 rounded-[28px] border border-white/10 bg-[#0d1638] p-5 sm:p-6 lg:order-1">
          {s.steps.map((label, i) => (
            <Reveal key={label} delay={i * 90} className={i ? 'mt-3' : ''}>
              <div className="flex items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.04] p-4">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-sm font-extrabold text-white" style={{ background: HUES[i] }}>{i + 1}</span>
                <span className="text-base font-semibold text-white">{label}</span>
              </div>
            </Reveal>
          ))}
        </div>

        <div className="order-1 lg:order-2">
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
      </div>
    </section>
  );
}
