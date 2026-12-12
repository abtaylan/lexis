'use client';

// Hero.tsx — yeniden tasarım (12 Aralık 2026): sol tarafta 13 dilde yazılıp silinen kelime + başlık + CTA,
// sağda ülke sınırlı dünya (WorldGlobe); şeritteki bir çipe dokununca aynı kelimenin 13 dildeki karşılığı kartı açılır.
// Ekran görüntüleri artık Showcase bölümünde. Hareket: prefers-reduced-motion'a uyar (bkz. WordGlobe/TypedWord).
import { useEffect, useState } from 'react';
import { ArrowRight, MousePointerClick, X } from 'lucide-react';
import { useLocale } from '@/lib/i18n';
import { LOGIN_URL, REGISTER_URL } from '@/lib/config';
import { GLOBE_LANGS, GLOBE_WORDS } from '@/lib/globeWords';
import { GLOBE_STRINGS, FEATURE_CHIPS, FEATURE_ANCHORS } from '@/lib/globeStrings';
import { MagneticButton } from './MagneticButton';
import { WorldGlobe } from './WorldGlobe';
import { KIDS_LANDING } from '@/lib/kidsLandingStrings';
import { TypedWord } from './TypedWord';

export function Hero() {
  const { t, locale } = useLocale();
  const g = GLOBE_STRINGS[locale] ?? GLOBE_STRINGS.en;
  const [sel, setSel] = useState<number | null>(null);
  const [tag, setTag] = useState<string | undefined>(undefined);
  const kl = KIDS_LANDING[locale] ?? KIDS_LANDING.en;
  const games = [kl.g1, kl.g2, kl.g3, kl.g4, kl.g5, kl.g6];
  const uiLang = Math.max(0, GLOBE_LANGS.findIndex((l) => l.code === locale));

  useEffect(() => {
    if (sel === null) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setSel(null);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [sel]);

  const stats = [
    { value: t('heroStat1Value'), label: t('heroStat1Label') },
    { value: t('heroStat2Value'), label: t('heroStat2Label') },
    { value: t('heroStat3Value'), label: t('heroStat3Label') },
  ];

  return (
    <section id="top" className="hero-sky relative overflow-hidden bg-[var(--navy-900)]">
      <div className="relative mx-auto grid max-w-6xl items-center gap-4 px-5 pt-14 pb-16 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] lg:pt-10 lg:pb-12">
        <div className="relative z-10">
          <TypedWord />
          <h1 className="display mt-6 text-4xl font-bold leading-[1.06] tracking-tight text-white sm:text-5xl">{t('heroTitle')}</h1>
          <p className="mt-5 max-w-md text-lg text-white/70">{t('heroSubtitle')}</p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <MagneticButton
              href={REGISTER_URL}
              className="items-center gap-2 rounded-full bg-white px-6 py-3.5 font-semibold text-[var(--navy-900)] shadow-lg hover:bg-white/90"
            >
              {t('heroCtaPrimary')}
              <ArrowRight className="h-4 w-4 rtl:rotate-180" />
            </MagneticButton>
            <MagneticButton
              href={LOGIN_URL}
              className="items-center gap-2 rounded-full border border-white/20 px-6 py-3.5 font-semibold text-white hover:border-white/40"
            >
              {t('heroCtaSecondary')}
            </MagneticButton>
          </div>

          <dl className="mt-10 grid max-w-md grid-cols-3 gap-4">
            {stats.map((s) => (
              <div key={s.label}>
                <dt className="sr-only">{s.label}</dt>
                <dd className="display text-2xl font-bold text-white">{s.value}</dd>
                <div aria-hidden className="mt-0.5 text-xs leading-snug text-white/55">{s.label}</div>
              </div>
            ))}
          </dl>
        </div>

        <div className="relative h-[460px] sm:h-[560px] lg:h-[640px]">
          <WorldGlobe
            selected={sel}
            onSelect={(c, tg) => { setSel(c); setTag(tg); }}
            onFeature={(i) => document.querySelector(FEATURE_ANCHORS[i])?.scrollIntoView({ behavior: 'smooth' })}
            label={g.globeLabel}
            uiLang={uiLang}
            games={games}
            features={FEATURE_CHIPS[locale] ?? FEATURE_CHIPS.en}
          />
          <div className="pointer-events-none absolute inset-x-0 bottom-1 flex justify-center">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.06] px-3 py-1.5 text-xs font-medium text-white/70 backdrop-blur">
              <MousePointerClick className="h-3.5 w-3.5" aria-hidden />
              {g.hint}
            </span>
          </div>

          {sel !== null && (
            <div
              role="dialog"
              aria-label={g.sameWord}
              className="globe-card absolute bottom-10 right-0 z-20 w-full max-w-[19rem] rounded-2xl border border-white/15 bg-[var(--navy-800)]/90 p-4 shadow-2xl backdrop-blur-md sm:right-2"
            >
              <button
                type="button"
                onClick={() => setSel(null)}
                aria-label={g.close}
                className="absolute right-2.5 top-2.5 rounded-full p-1 text-white/60 hover:bg-white/10 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
              <div className="text-xs font-medium text-white/55">{tag ? `${tag} · ${g.sameWord}` : g.sameWord}</div>
              <div className="display mt-0.5 text-2xl font-bold text-white">{GLOBE_WORDS[sel][uiLang]}</div>
              <ul className="mt-3 grid grid-cols-2 gap-x-3 gap-y-1.5">
                {GLOBE_LANGS.map((l, i) => (
                  <li key={l.code} className="flex items-baseline gap-2 text-sm">
                    <span aria-hidden className="h-1.5 w-1.5 shrink-0 translate-y-[-1px] rounded-full" style={{ background: l.color }} />
                    <span className="min-w-0 truncate text-white" lang={l.code}>{GLOBE_WORDS[sel][i]}</span>
                  </li>
                ))}
              </ul>
              <a
                href={REGISTER_URL}
                className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[var(--brand-500)] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[var(--brand-600)]"
              >
                {g.learn}
                <ArrowRight className="h-4 w-4 rtl:rotate-180" />
              </a>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
