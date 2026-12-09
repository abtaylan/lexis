'use client';

import { ArrowRight } from 'lucide-react';
import { useLocale } from '@/lib/i18n';
import { REGISTER_URL } from '@/lib/config';
import { wordLabT } from '@/lib/wordLabStrings';
import { WORD_LAB_LANDING } from '@/lib/wordLabLandingStrings';
import { Reveal } from './Reveal';
import { RibbonMotif } from './RibbonMotif';
import { MagneticButton } from './MagneticButton';
import { GhostMascot, WLTeachIcon, WLMapIcon, WLGhostIcon, WLRadioIcon, WLCardIcon } from './WLIcons';

/**
 * Kelime Atölyesi tanıtım bölümü (10 Aralık 2026) — kullanıcının zayıf/yanlış kelimelerinden
 * üretilen 5 özellik (Lexo'ya Öğret, Karıştırma Haritam, Hayalet Düello, Haftalık Radyo, Hata Kartı).
 * Metinler uygulamayla ORTAK (wordLabStrings.ts, 13 dil); yalnızca rozet/başlık/CTA landing'e özel.
 * Düzen: Games.tsx'in açık zemin + renkli ikon kutusu dili; 6. kutu Hayalet karakteriyle lacivert CTA kartı.
 */
const ITEMS = [
  { icon: WLTeachIcon, bg: '#E6F1FB', fg: '#378ADD', title: 'teachTitle', desc: 'teachSub' },
  { icon: WLMapIcon, bg: '#EEEDFE', fg: '#534AB7', title: 'mapTitle', desc: 'mapSub' },
  { icon: WLGhostIcon, bg: '#F1EFFF', fg: '#2B2233', title: 'ghostTitle', desc: 'ghostSub' },
  { icon: WLRadioIcon, bg: '#FFF1D6', fg: '#9A6400', title: 'radioTitle', desc: 'radioSub' },
  { icon: WLCardIcon, bg: '#FDEAF0', fg: '#9F1D53', title: 'cardTitle', desc: 'cardSub' },
] as const;

export function WordLab() {
  const { locale } = useLocale();
  const s = wordLabT(locale);
  const l = WORD_LAB_LANDING[locale] ?? WORD_LAB_LANDING.en;

  return (
    <section id="word-lab" className="mx-auto max-w-6xl px-5 py-20">
      <Reveal className="max-w-2xl mb-12">
        <div className="inline-flex items-center gap-2 rounded-full bg-[#EEEDFE] px-3.5 py-1.5 text-xs font-bold tracking-wide text-[#534AB7]">
          <span>{l.kicker}</span>
          <span aria-hidden="true">·</span>
          <span>{s.group}</span>
        </div>
        <h2 className="display mt-4 text-3xl sm:text-4xl font-bold tracking-tight text-gray-900">{l.title}</h2>
        <p className="mt-3 text-lg text-gray-500">{s.groupSub}</p>
      </Reveal>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {ITEMS.map((it, i) => (
          <Reveal key={it.title} delay={i * 70} variant={i % 2 === 0 ? 'left' : 'right'}>
            <article className="h-full rounded-2xl border border-gray-100 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl" style={{ backgroundColor: it.bg, color: it.fg }}>
                <it.icon className="h-6 w-6" color={it.fg} />
              </div>
              <h3 className="mt-4 text-base font-semibold text-gray-900">{s[it.title]}</h3>
              <p className="mt-2 text-sm leading-relaxed text-gray-500">{s[it.desc]}</p>
            </article>
          </Reveal>
        ))}

        <Reveal delay={350} variant="scale">
          <div className="relative flex h-full min-h-[220px] flex-col justify-between overflow-hidden rounded-2xl bg-[var(--navy-900)] p-6">
            <RibbonMotif className="absolute right-[-40px] top-[-60px] h-[300px] w-[180px]" opacity={0.35} />
            <GhostMascot className="animate-float relative h-24 w-auto self-end" />
            <MagneticButton
              href={REGISTER_URL}
              className="relative mt-5 items-center gap-2 self-start rounded-full bg-white px-5 py-3 text-sm font-semibold text-[var(--navy-900)] shadow-lg"
            >
              {l.cta}
              <ArrowRight className="h-4 w-4 rtl:rotate-180" />
            </MagneticButton>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
