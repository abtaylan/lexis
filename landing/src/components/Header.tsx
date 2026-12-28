'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { GraduationCap, Menu, Newspaper, X } from 'lucide-react';
import { useLocale } from '@/lib/i18n';
import { LOGIN_URL, REGISTER_URL, TEACHER_LOGIN_URL } from '@/lib/config';
import { TEACHER_ENTRY_LABEL } from '@/lib/teacherEntry';
import { LanguageSwitcher } from './LanguageSwitcher';
import { KIDS_ENTRY_LABEL } from '@/lib/kidsLandingStrings';

export function Header({ alwaysDark = false }: { alwaysDark?: boolean }) {
  const { t, locale } = useLocale();
  // Ana sayfa dışındaki sayfalarda (Hakkımızda, yasal sayfalar) #bölüm bağlantıları ana sayfaya gitmeli.
  const base = usePathname() === '/' ? '' : '/';
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  // Koyu (lacivert) Hero'nun üstündeyken şeffaf/açık renkli, Hero'yu geçince
  // opak/koyu metinli görünüme döner — bkz. Hero.tsx section#top.
  const [overHero, setOverHero] = useState(true);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const hero = document.getElementById('top');
    if (!hero) return;
    const observer = new IntersectionObserver(
      ([entry]) => setOverHero(entry.isIntersecting),
      { rootMargin: '-64px 0px 0px 0px', threshold: 0 },
    );
    observer.observe(hero);
    return () => observer.disconnect();
  }, []);

  const navItems = [
    { href: `${base}#features`, label: t('navFeatures') },
    { href: `${base}#exam-prep`, label: t('navExam') },
    { href: `${base}#how`, label: t('navHow') },
    { href: `${base}#faq`, label: t('navFaq') },
    { href: `${base}#contact`, label: t('navContact') },
  ];

  const dark = alwaysDark || overHero;
  const textLink = `rounded-full px-3 py-2 text-sm font-medium transition-colors ${
    dark ? 'text-white/80 hover:bg-white/10 hover:text-white' : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
  }`;

  return (
    <header
      className={`sticky top-0 z-40 border-b backdrop-blur-md transition-colors duration-300 ${
        dark
          ? 'bg-[var(--navy-900)]/70 border-white/10'
          : `bg-white/80 ${scrolled ? 'border-gray-200 header-elevated' : 'border-gray-100'}`
      }`}
    >
      {/* Masaüstünde tek satıra ancak çok geniş ekranda sığar; altında menü bağlantıları ikinci satıra iner. */}
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between px-5 py-3.5 min-[1700px]:max-w-[1640px] min-[1700px]:flex-nowrap">
        <a href={`${base}#top`} className="flex items-center gap-2 shrink-0">
          <Image src="/logo-icon.png" alt="Lexis" width={32} height={32} className="rounded-lg" />
          <span className={`display text-lg font-bold ${dark ? 'text-white' : 'text-gray-900'}`}>Lexis</span>
        </a>

        <nav aria-label="Ana menü" className="order-last hidden w-full items-center justify-center gap-6 whitespace-nowrap pt-2.5 xl:flex min-[1700px]:order-none min-[1700px]:w-auto min-[1700px]:gap-5 min-[1700px]:pt-0">
          {navItems.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className={`text-sm font-medium transition-colors ${
                dark ? 'text-white/70 hover:text-white' : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Sıra: dil → hedef kitle girişleri (çocuk, öğretmen) | hesap (giriş, kayıt) */}
        <div className="hidden xl:flex items-center gap-1 whitespace-nowrap">
          <LanguageSwitcher ghost dark={dark} />
          <a
            href="/cocuk"
            className="ml-1 rounded-full bg-[#FFC83D] px-3.5 py-2 text-sm font-bold text-[#14286E] shadow-sm transition-transform hover:-translate-y-0.5"
          >
            {KIDS_ENTRY_LABEL[locale]}
          </a>
          <a
            href="/news"
            target="_blank"
            rel="noopener"
            className="ml-1 flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#4c6fff] to-[#7b5cfa] px-3.5 py-2 text-sm font-bold text-white shadow-sm transition-transform hover:-translate-y-0.5"
          >
            <Newspaper className="w-4 h-4" />
            News in Lexis
          </a>
          <a href={TEACHER_LOGIN_URL} className={`flex items-center gap-1.5 ${textLink}`}>
            <GraduationCap className="w-4 h-4" />
            {TEACHER_ENTRY_LABEL[locale]}
          </a>
          <span aria-hidden="true" className={`mx-1.5 h-5 w-px ${dark ? 'bg-white/20' : 'bg-gray-200'}`} />
          <a href={LOGIN_URL} className={textLink}>
            {t('navLogin')}
          </a>
          <a
            href={REGISTER_URL}
            className={`ml-1 text-sm font-semibold rounded-full px-4 py-2 shadow-sm transition-colors ${
              dark ? 'bg-white text-[var(--navy-900)] hover:bg-white/90' : 'text-white bg-[var(--brand-500)] hover:bg-[var(--brand-600)]'
            }`}
          >
            {t('navRegister')}
          </a>
        </div>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className={`xl:hidden flex items-center justify-center w-9 h-9 rounded-lg ${
            dark ? 'text-white hover:bg-white/10' : 'text-gray-600 hover:bg-gray-100'
          }`}
          aria-label={open ? 'Menüyü kapat' : 'Menüyü aç'}
          aria-expanded={open}
        >
          {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {open && (
        <div className="xl:hidden border-t border-[#F3F4F6] bg-white px-5 py-4 space-y-3">
          {navItems.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              className="block text-sm font-medium text-[#374151] py-1.5"
            >
              {item.label}
            </a>
          ))}
          <a href="/cocuk" className="inline-block rounded-full bg-[#FFC83D] px-4 py-2 text-sm font-bold text-[#14286E]">{KIDS_ENTRY_LABEL[locale]}</a>
          <a href="/news" target="_blank" rel="noopener" className="ml-2 inline-block rounded-full bg-gradient-to-r from-[#4c6fff] to-[#7b5cfa] px-4 py-2 text-sm font-bold text-white">News in Lexis</a>
          <a href={TEACHER_LOGIN_URL} className="ml-2 inline-block rounded-full border border-[var(--brand-500)] px-4 py-2 text-sm font-semibold text-[var(--brand-600)]">{TEACHER_ENTRY_LABEL[locale]}</a>
          <div className="flex items-center justify-between pt-2 border-t border-[#F3F4F6]">
            <LanguageSwitcher />
            <div className="flex items-center gap-2">
              <a href={LOGIN_URL} className="text-sm font-medium text-[#4B5563] px-3 py-2">{t('navLogin')}</a>
              <a href={REGISTER_URL} className="text-sm font-semibold text-white bg-[var(--brand-500)] rounded-full px-4 py-2">
                {t('navRegister')}
              </a>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
