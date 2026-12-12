'use client';

// KidsLanding.tsx — lexiswords.com/cocuk (12 Aralık 2026). İkinci palet: gök mavisi + güneş sarısı + turuncu.
// Bölümler: hero (Lexo & Lexa) → her bölümde dört adım → oyunlar → ebeveynler için → indir. 13 dil (kidsLandingStrings).
// Çocuk yazı tipleri (Baloo 2 + Nunito) sayfaya özel yüklenir; hareket prefers-reduced-motion'a uyar.
import Image from 'next/image';
import Link from 'next/link';
import { Baloo_2, Nunito } from 'next/font/google';
import type { PointerEvent as RPE } from 'react';
import { ArrowRight, EyeOff, Lock, MessageCircleOff, UserCheck } from 'lucide-react';
import { useLocale } from '@/lib/i18n';
import { KIDS_LANDING, KIDS_EXTRA } from '@/lib/kidsLandingStrings';
import { APP_STORE_URL, PLAY_STORE_URL, REGISTER_URL } from '@/lib/config';
import { LanguageSwitcher } from './LanguageSwitcher';
import { Reveal } from './Reveal';
import { Footer } from './Footer';
import { KidsPlayground } from './KidsPlayground';
import { KidsFeatures } from './KidsFeatures';
import { KidsStories } from './KidsStories';
import { KidsBadges } from './KidsBadges';
import { KidsGames } from './KidsGames';

const baloo = Baloo_2({ subsets: ['latin', 'latin-ext'], weight: ['600', '700', '800'], variable: '--font-baloo', display: 'swap' });
const nunito = Nunito({ subsets: ['latin', 'latin-ext'], weight: ['500', '600', '700'], variable: '--font-nunito', display: 'swap' });

const STEP_EMOJI = ['📺', '🔎', '🎮', '🏅'];

export function KidsLanding() {
  const { locale } = useLocale();
  const k = KIDS_LANDING[locale] ?? KIDS_LANDING.en;
  const x = KIDS_EXTRA[locale] ?? KIDS_EXTRA.en;
  const steps = [k.s1, k.s2, k.s3, k.s4];
  const parents = [
    { icon: EyeOff, t: k.p1t, d: k.p1d },
    { icon: MessageCircleOff, t: k.p2t, d: k.p2d },
    { icon: Lock, t: k.p3t, d: k.p3d },
    { icon: UserCheck, t: k.p4t, d: k.p4d },
  ];
  const chips = [k.chipGames, k.chipLangs, k.chipDaily];

  return (
    <div className={`kids-page ${baloo.variable} ${nunito.variable}`}>
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-5 py-3">
          <a href="/cocuk" className="flex items-center gap-2">
            <Image src="/kids/icon-192.png" alt="Lexis Çocuk" width={40} height={40} className="rounded-xl" priority />
            <span className="kid-display text-xl font-extrabold text-[#14286E]">Lexis <span className="text-[#FF8A3D]">Çocuk</span></span>
          </a>
          <nav aria-label="Menü" className="hidden items-center gap-6 text-sm font-bold text-[#14286E] md:flex">
            <a href="#stories" className="hover:text-[#3F62F5]">{x.navStories}</a>
            <a href="#games2" className="hover:text-[#3F62F5]">{k.navGames}</a>
            <a href="#parents" className="hover:text-[#3F62F5]">{k.navParents}</a>
          </nav>
          <div className="flex items-center gap-2">
            <LanguageSwitcher />
            <Link href="/" className="rounded-full bg-[#14286E] px-4 py-2 text-sm font-bold text-white hover:bg-[#1F3A8F]">{k.forAdults}</Link>
          </div>
        </div>
      </header>

      <main>
        {/* HERO */}
        <section
          className="relative overflow-hidden bg-[#3F62F5] text-white"
          onPointerMove={(e: RPE<HTMLElement>) => {
            const r = e.currentTarget.getBoundingClientRect();
            e.currentTarget.style.setProperty('--mx', String(((e.clientX - r.left) / r.width - 0.5) * 2));
            e.currentTarget.style.setProperty('--my', String(((e.clientY - r.top) / r.height - 0.5) * 2));
          }}
        >
          <div aria-hidden className="absolute right-[8%] top-10 h-24 w-24 rounded-full bg-[#FFC83D] shadow-[0_0_0_14px_rgba(255,200,61,0.25)]" />
          <span aria-hidden className="animate-float absolute left-[6%] top-24 text-4xl">⭐</span>
          <span aria-hidden className="animate-float absolute left-[44%] top-8 text-4xl" style={{ animationDelay: '500ms' }}>🚀</span>
          <span aria-hidden className="animate-float absolute bottom-40 left-[30%] hidden text-4xl sm:block" style={{ animationDelay: '900ms' }}>🪐</span>
          <div className="relative mx-auto grid max-w-6xl items-center gap-6 px-5 pb-36 pt-14 lg:grid-cols-[1.1fr_0.9fr] lg:pt-20">
            <div>
              <h1 className="kid-display text-4xl font-extrabold leading-[1.05] sm:text-6xl">{k.title}</h1>
              <p className="mt-5 max-w-lg text-lg font-semibold text-white/90">{k.sub}</p>
              <div className="mt-8 flex flex-wrap items-center gap-4">
                <a
                  href={REGISTER_URL}
                  className="kid-btn inline-flex items-center gap-2 rounded-full bg-[#FF8A3D] px-8 py-4 text-lg font-extrabold text-white"
                >
                  {k.cta}
                  <ArrowRight className="h-5 w-5 rtl:rotate-180" />
                </a>
                <span className="text-sm font-bold text-white/85">{k.note}</span>
              </div>
              <ul className="mt-9 flex flex-wrap gap-3">
                {chips.map((c) => (
                  <li key={c} className="rounded-2xl bg-[#FFC83D] px-4 py-2.5 text-base font-extrabold text-[#14286E] kid-display shadow-[0_4px_0_#C99A10]">{c}</li>
                ))}
              </ul>
            </div>
            <div className="relative mx-auto flex w-full max-w-md items-end justify-center">
              <div className="kid-parallax"><div className="animate-float">
                <Image src="/mascots/lexo-merhaba.png" alt="Lexo" width={260} height={260} priority className="h-auto w-[46vw] max-w-[250px]" />
              </div></div>
              <div className="kid-parallax -ml-8"><div className="animate-float" style={{ animationDelay: '600ms' }}>
                <Image src="/mascots/lexa-mutlu.png" alt="Lexa" width={260} height={260} priority className="h-auto w-[46vw] max-w-[250px]" />
              </div></div>
            </div>
          </div>
          <svg aria-hidden viewBox="0 0 1440 120" preserveAspectRatio="none" className="absolute bottom-[-1px] left-0 h-24 w-full sm:h-32">
            <path d="M0 120V66Q70 4 150 58Q235 -4 335 56Q420 2 520 60Q620 -2 720 58Q820 6 920 60Q1020 -2 1120 56Q1220 4 1310 60Q1390 22 1440 52V120Z" fill="#F3F7FF" />
          </svg>
        </section>

        {/* DÖRT ADIM */}
        <section className="bg-[#F3F7FF] px-5 py-16">
          <div className="mx-auto max-w-5xl">
            <h2 className="kid-display text-center text-3xl font-extrabold text-[#14286E] sm:text-4xl">{k.pathTitle}</h2>
            <ol className="relative mt-12 grid gap-8 md:grid-cols-4">
              <div aria-hidden className="absolute left-[12%] right-[12%] top-9 hidden border-t-4 border-dashed border-[#B9C4FF] md:block" />
              {steps.map((s, i) => (
                <li key={s}>
                  <Reveal delay={i * 90}>
                    <div className="relative flex flex-col items-center text-center">
                      <div
                        className="kid-display relative flex h-[4.5rem] w-[4.5rem] items-center justify-center rounded-full text-3xl font-extrabold text-white"
                        style={{ background: i === 3 ? '#FF8A3D' : '#3F62F5', boxShadow: `0 6px 0 ${i === 3 ? '#C85F1F' : '#2B3F8F'}` }}
                      >
                        <span aria-hidden>{STEP_EMOJI[i]}</span>
                        <span className="absolute -right-1 -top-1 flex h-7 w-7 items-center justify-center rounded-full bg-white text-sm text-[#14286E] shadow">{i + 1}</span>
                      </div>
                      <p className="kid-display mt-5 text-lg font-bold text-[#14286E]">{s}</p>
                    </div>
                  </Reveal>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <KidsPlayground />
        <KidsStories />
        <KidsFeatures />

        <KidsGames />

        <KidsBadges />

        {/* EBEVEYNLER */}
        <section id="parents" className="bg-[#14286E] px-5 py-16 text-white">
          <div className="mx-auto max-w-5xl">
            <h2 className="kid-display text-3xl font-extrabold sm:text-4xl">{k.parentsTitle}</h2>
            <p className="mt-2 text-base font-semibold text-[#AEBBEA]">{k.age}</p>
            <ul className="mt-10 grid gap-4 sm:grid-cols-2">
              {parents.map(({ icon: Icon, t, d }) => (
                <li key={t} className="flex gap-4 rounded-3xl bg-[#1F3A8F] p-5">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#FFC83D] text-[#14286E]">
                    <Icon className="h-6 w-6" aria-hidden />
                  </span>
                  <div>
                    <h3 className="kid-display text-lg font-extrabold">{t}</h3>
                    <p className="mt-1 text-[15px] font-semibold leading-relaxed text-[#C9D3FF]">{d}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* İNDİR */}
        <section className="overflow-hidden bg-[#FFC83D] px-5 py-16">
          <div className="mx-auto grid max-w-5xl items-center gap-10 md:grid-cols-2">
            <div className="text-center md:text-start">
              <h2 className="kid-display text-3xl font-extrabold text-[#14286E] sm:text-4xl">{k.ctaTitle}</h2>
              <div className="mt-8 flex flex-wrap items-center justify-center gap-3 md:justify-start">
                <a href={APP_STORE_URL} target="_blank" rel="noopener noreferrer" className="kid-btn-dark rounded-full bg-[#14286E] px-7 py-3.5 text-base font-extrabold text-white">App Store</a>
                <a href={PLAY_STORE_URL} target="_blank" rel="noopener noreferrer" className="kid-btn-dark rounded-full bg-[#14286E] px-7 py-3.5 text-base font-extrabold text-white">Google Play</a>
                <a href={REGISTER_URL} className="rounded-full bg-white px-7 py-3.5 text-base font-extrabold text-[#14286E] shadow-[0_5px_0_rgba(20,40,110,0.25)]">{k.ctaBtn} · Web</a>
              </div>
            </div>
            <div aria-hidden className="relative mx-auto h-[330px] w-full max-w-[470px]">
              {/* Tablet */}
              <div className="absolute start-0 top-6 h-[270px] w-[380px] max-w-[82%] rounded-[26px] bg-[#14286E] p-2.5 shadow-[0_12px_0_rgba(20,40,110,0.28)]">
                <div className="relative h-full w-full overflow-hidden rounded-[18px] bg-gradient-to-b from-[#8EC8FF] to-[#E3F2FF]">
                  <div className="absolute left-4 top-3 flex gap-1.5">
                    <span className="rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-extrabold text-[#14286E]">⭐ 12</span>
                    <span className="rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-extrabold text-[#14286E]">🔥 5</span>
                  </div>
                  <div className="absolute right-4 top-14 grid grid-cols-2 gap-2">
                    {['🎈', '🧩', '🎧', '💎'].map((e, i) => (
                      <span key={e} className="flex h-12 w-12 items-center justify-center rounded-2xl text-2xl text-white" style={{ background: ['#FF8A3D', '#7B5CFA', '#2FB8A8', '#3F62F5'][i] }}>{e}</span>
                    ))}
                  </div>
                  <Image src="/mascots/lexo-merhaba.png" alt="" width={150} height={150} className="absolute bottom-0 left-2 h-auto w-[34%]" />
                  <Image src="/mascots/lexa-mutlu.png" alt="" width={150} height={150} className="absolute bottom-0 left-[30%] h-auto w-[30%]" />
                </div>
              </div>
              {/* Telefon */}
              <div className="absolute bottom-0 end-0 h-[300px] w-[150px] rounded-[30px] bg-[#14286E] p-2 shadow-[0_12px_0_rgba(20,40,110,0.3)]">
                <div className="relative h-full w-full overflow-hidden rounded-[23px] bg-gradient-to-b from-[#FFE9A8] to-[#FFF6DB]">
                  <span className="absolute left-1/2 top-1.5 h-1.5 w-12 -translate-x-1/2 rounded-full bg-[#14286E]/70" />
                  <Image src="/mascots/lexa-mutlu.png" alt="" width={120} height={120} className="mx-auto mt-8 h-auto w-[62%]" />
                  <div className="mx-3 mt-2 rounded-2xl bg-[#3F62F5] px-2 py-2 text-center text-[13px] font-extrabold text-white">Hello! 👋</div>
                  <div className="mx-3 mt-2 rounded-2xl bg-[#FF8A3D] px-2 py-2 text-center text-[13px] font-extrabold text-white">🎈 Balloon</div>
                  <div className="mx-3 mt-2 rounded-2xl bg-[#2FB8A8] px-2 py-2 text-center text-[13px] font-extrabold text-white">🎧 Listen</div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
