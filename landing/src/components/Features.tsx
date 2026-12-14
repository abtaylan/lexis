'use client';

// Features.tsx — 6 özellik, "bento" düzeni (13 Aralık 2026 yeniden tasarım). Eski scrollytelling yerine
// tek bakışta taranan, imleci izleyen ışıklı (.spot) kartlar; üç kartta küçük canlı görsel var.
// Metinler eski i18n anahtarlarından (f1..f6) gelir; hareket prefers-reduced-motion'da kapanır (.lx-anim).
import { BookOpen, Gamepad2, CalendarDays, Trophy, Users, Globe2, ListChecks, Keyboard, Type, Ear, Zap, Shuffle, Puzzle, CircleDot, type LucideIcon } from 'lucide-react';
import { useLocale } from '@/lib/i18n';
import { Reveal } from './Reveal';

function SpacedViz() {
  // Aralıklı tekrar: aralıklar uzadıkça noktalar büyür.
  return (
    <div aria-hidden className="mt-6 flex w-full items-end justify-between gap-3 pr-2 sm:pr-8">
      {[1, 3, 7, 14, 30].map((d, i) => (
        <div key={d} className="flex flex-col items-center gap-1.5">
          <span
            className="lx-anim block rounded-full bg-gradient-to-br from-[#4C6FFF] to-[#7B5CFA]"
            style={{ width: 12 + i * 7, height: 12 + i * 7, animation: `lxPulse 3s ease-in-out ${i * 0.35}s infinite` }}
          />
          <span className="text-[10px] font-semibold text-white/45">{d}g</span>
        </div>
      ))}
    </div>
  );
}

function GamesViz() {
  // Oyunlar: renkli mini oyun karoları, sırayla hafifçe zıplar.
  const tiles: [LucideIcon, string][] = [
    [ListChecks, '#60A5FA'], [Keyboard, '#FBBF24'], [Type, '#F472B6'], [Ear, '#38BDF8'],
    [Zap, '#FACC15'], [Shuffle, '#34D399'], [Puzzle, '#4ADE80'], [CircleDot, '#F97316'],
  ];
  return (
    <div aria-hidden className="mt-6 flex w-full flex-wrap gap-2.5">
      {tiles.map(([Icon, c], i) => (
        <span
          key={i}
          className="lx-anim flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 bg-white/5"
          style={{ animation: `lxBob 2.8s ease-in-out ${i * 0.2}s infinite` }}
        >
          <Icon className="h-5 w-5" style={{ color: c }} />
        </span>
      ))}
    </div>
  );
}

function StreakViz() {
  return (
    <div aria-hidden className="mt-6 flex items-end gap-1.5">
      {[40, 65, 50, 80, 95, 70, 100].map((h, i) => (
        <span key={i} className="lx-anim w-6 rounded-md bg-gradient-to-t from-[#4C6FFF]/60 to-[#9BB0FF]" style={{ height: h * 0.6, animation: `lxRise 3.2s ease-in-out ${i * 0.15}s infinite alternate` }} />
      ))}
    </div>
  );
}

function BadgeViz() {
  return (
    <div aria-hidden className="mt-6 flex gap-2.5">
      {['#FFC83D', '#C9D3FF', '#FF8A3D', '#7B5CFA'].map((c, i) => (
        <span key={c} className="lx-anim flex h-10 w-10 items-center justify-center rounded-full" style={{ background: c, animation: `lxBob 2.6s ease-in-out ${i * 0.3}s infinite` }}>
          <Trophy className="h-5 w-5 text-[#0b1330]" />
        </span>
      ))}
    </div>
  );
}

export function Features() {
  const { t } = useLocale();

  const items: { icon: LucideIcon; title: string; desc: string; span: string; viz?: React.ReactNode }[] = [
    { icon: BookOpen, title: t('f1Title'), desc: t('f1Desc'), span: 'lg:col-span-3', viz: <SpacedViz /> },
    { icon: Gamepad2, title: t('f2Title'), desc: t('f2Desc'), span: 'lg:col-span-3', viz: <GamesViz /> },
    { icon: CalendarDays, title: t('f3Title'), desc: t('f3Desc'), span: 'lg:col-span-2', viz: <StreakViz /> },
    { icon: Trophy, title: t('f4Title'), desc: t('f4Desc'), span: 'lg:col-span-2', viz: <BadgeViz /> },
    { icon: Users, title: t('f5Title'), desc: t('f5Desc'), span: 'lg:col-span-2' },
    { icon: Globe2, title: t('f6Title'), desc: t('f6Desc'), span: 'lg:col-span-6' },
  ];

  return (
    <section id="features" className="mx-auto max-w-6xl px-5 py-24">
      <Reveal className="mb-12 max-w-2xl">
        <h2 className="display text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">{t('featuresTitle')}</h2>
        <p className="mt-3 text-lg text-gray-500">{t('featuresSubtitle')}</p>
      </Reveal>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
        {items.map((item, i) => (
          <Reveal key={item.title} delay={i * 60} className={`${item.span} ${i === 5 ? 'sm:col-span-2' : ''}`}>
            <article className="spot flex h-full min-h-[200px] flex-col justify-between rounded-3xl p-7">
              <div>
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#4C6FFF] to-[#7B5CFA] text-white shadow-[0_8px_24px_-8px_rgba(76,111,255,.8)]">
                  <item.icon className="h-6 w-6" />
                </div>
                <h3 className="display mt-5 text-xl font-bold text-gray-900">{item.title}</h3>
                <p className="mt-2 max-w-md text-[15px] leading-relaxed text-gray-500">{item.desc}</p>
              </div>
              {item.viz}
            </article>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
