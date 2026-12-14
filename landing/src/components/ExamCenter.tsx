'use client';

// ExamCenter.tsx — "Sınav Merkezi" bölümü (15 Aralık 2026): deneme sınavları, canlı sınavlar, sonuç analizi, günlük plan + premium paketleri.
import { ClipboardList, Radio, BarChart3, CalendarCheck, ArrowRight } from 'lucide-react';
import { useLocale } from '@/lib/i18n';
import { EXAM_CENTER } from '@/lib/examCenterStrings';
import { REGISTER_URL } from '@/lib/config';
import { Reveal } from './Reveal';
import { MagneticButton } from './MagneticButton';

export function ExamCenter() {
  const { locale } = useLocale();
  const s = EXAM_CENTER[locale] ?? EXAM_CENTER.en;
  const cards = [
    { icon: ClipboardList, t: s.c1t, d: s.c1d, grad: 'from-[#4C6FFF] to-[#7B5CFA]' },
    { icon: Radio, t: s.c2t, d: s.c2d, grad: 'from-[#EF4444] to-[#F97316]' },
    { icon: BarChart3, t: s.c3t, d: s.c3d, grad: 'from-[#10B981] to-[#06B6D4]' },
    { icon: CalendarCheck, t: s.c4t, d: s.c4d, grad: 'from-[#F59E0B] to-[#EC4899]' },
  ];
  const plans = [
    { n: s.bronze, q: 40, c: '#CD7F32' },
    { n: s.silver, q: 60, c: '#B8C0CC' },
    { n: s.gold, q: 80, c: '#F5C542' },
  ];
  return (
    <section id="exam-center" className="relative overflow-hidden py-24">
      <div className="mx-auto max-w-6xl px-5">
        <Reveal>
          <span className="inline-flex rounded-full border border-white/15 bg-white/[0.06] px-3.5 py-1.5 text-xs font-semibold text-white/80">{s.badge}</span>
          <h2 className="display mt-5 max-w-3xl text-3xl font-bold tracking-tight text-white sm:text-5xl">{s.title}</h2>
          <p className="mt-4 max-w-2xl text-lg text-white/70">{s.sub}</p>
        </Reveal>
        <div className="mt-10 grid gap-4 sm:grid-cols-2">
          {cards.map((c, i) => (
            <Reveal key={c.t} delay={i * 80}>
              <div className="spot h-full rounded-3xl p-6">
                <div className={`flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br ${c.grad} text-white`}><c.icon className="h-5 w-5" /></div>
                <h3 className="mt-4 text-lg font-semibold text-white">{c.t}</h3>
                <p className="mt-2 text-sm leading-relaxed text-white/60">{c.d}</p>
              </div>
            </Reveal>
          ))}
        </div>
        <Reveal>
          <div className="mt-6 rounded-3xl border border-white/10 bg-white/[0.04] p-6">
            <p className="text-sm font-semibold text-white">👑 {s.plansTitle}</p>
            <div className="mt-4 grid grid-cols-3 gap-3">
              {plans.map((p) => (
                <div key={p.n} className="rounded-2xl border border-white/10 bg-white/[0.04] p-4 text-center">
                  <p className="text-xs font-bold" style={{ color: p.c }}>{p.n}</p>
                  <p className="display text-3xl font-bold text-white">{p.q}</p>
                  <p className="text-[11px] text-white/50">{s.questions}</p>
                </div>
              ))}
            </div>
            <p className="mt-4 text-xs text-white/45">{s.soon}</p>
          </div>
        </Reveal>
        <MagneticButton href={REGISTER_URL} className="mt-8 items-center gap-2 rounded-full bg-white px-7 py-3.5 font-semibold text-[var(--navy-900)] shadow-lg">
          {s.cta}
          <ArrowRight className="h-4 w-4 rtl:rotate-180" />
        </MagneticButton>
      </div>
    </section>
  );
}
