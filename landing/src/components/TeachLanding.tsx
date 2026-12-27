'use client';

// lexiswords.com/teach — Lexis Teach tanıtımı (27 Aralık 2026). Yalnız mevcut özellikler anlatılır.
import { BarChart3, CalendarDays, ClipboardList, ShieldCheck, Target, Users } from 'lucide-react';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { Reveal } from '@/components/Reveal';
import { SpotlightLayer } from '@/components/SpotlightLayer';
import { WorldBackdrop } from '@/components/WorldBackdrop';
import { useLocale } from '@/lib/i18n';
import { CONTACT_EMAIL, TEACHER_LOGIN_URL } from '@/lib/config';
import { teachLanding } from '@/lib/teachLandingStrings';

const ICONS = [Users, ClipboardList, CalendarDays, Target, BarChart3, ShieldCheck];

export function TeachLanding() {
  const { locale } = useLocale();
  const s = teachLanding(locale);
  const contact = `mailto:${CONTACT_EMAIL}?subject=Lexis%20Teach`;

  return (
    <div className="dark-page">
      <SpotlightLayer />
      <Header alwaysDark />
      <main className="relative overflow-hidden">
        <WorldBackdrop className="absolute inset-0" opacity={0.1} />
        <div className="relative mx-auto max-w-5xl px-5 pb-20 pt-14 sm:pt-20">
          <section className="text-center">
            <p className="mb-3 text-sm font-semibold tracking-wide text-[#8FA8FF]">Lexis Teach</p>
            <h1 className="display mx-auto max-w-3xl text-4xl font-bold tracking-tight text-white sm:text-5xl">{s.title}</h1>
            <p className="mx-auto mt-4 max-w-2xl text-base text-white/70">{s.sub}</p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <a href={contact} className="rounded-full bg-[#4C6FFF] px-6 py-3 text-sm font-semibold text-white hover:bg-[#3B5BDB]">{s.contact}</a>
              <a href={TEACHER_LOGIN_URL} className="rounded-full border border-white/25 px-6 py-3 text-sm font-semibold text-white hover:bg-white/10">{s.login}</a>
            </div>
          </section>

          <section className="mt-16 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {s.features.map(([title, text], i) => {
              const Icon = ICONS[i];
              return (
                <Reveal key={title} delay={(i % 3) * 80}>
                  <div className="h-full rounded-3xl border border-white/10 bg-white/[0.04] p-6">
                    <Icon className="mb-3 h-6 w-6 text-[#8FA8FF]" aria-hidden />
                    <h2 className="text-lg font-bold text-white">{title}</h2>
                    <p className="mt-2 text-sm leading-relaxed text-white/65">{text}</p>
                  </div>
                </Reveal>
              );
            })}
          </section>

          <section className="mt-16">
            <h2 className="display mb-6 text-center text-2xl font-bold text-white sm:text-3xl">{s.how}</h2>
            <ol className="grid gap-4 sm:grid-cols-3">
              {s.steps.map((step, i) => (
                <li key={step} className="rounded-3xl border border-white/10 bg-white/[0.04] p-6 text-sm text-white/75">
                  <span className="mb-3 flex h-9 w-9 items-center justify-center rounded-full bg-[#4C6FFF] font-bold text-white">{i + 1}</span>
                  {step}
                </li>
              ))}
            </ol>
            <p className="mt-8 text-center text-sm text-white/60">{s.price}</p>
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
}
