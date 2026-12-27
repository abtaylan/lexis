'use client';

// (auth)/layout.tsx — giriş/kayıt ortak çatısı (13 Aralık 2026 yeniden tasarım): landing ile aynı koyu tema,
// solda yavaş kayan dünya haritası + 13 dilde yazılan selamlama, sağda form kartı. Form bileşenleri `dark:` sınıflarını
// kullandığı için sayfa `data-theme="dark"` ile sarılır. Hareket prefers-reduced-motion'a uyar.
import { useEffect, useMemo, useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { Globe, ChevronDown } from 'lucide-react';
import { useAuth } from '@/store/auth';
import { useLocale, LOCALE_META } from '@/lib/i18n';
import { WORLD_BORDERS } from '@/lib/worldBorders';

const GREETINGS: [string, string][] = [
  ['Merhaba', 'Türkçe'], ['Hello', 'English'], ['Привет', 'Русский'], ['你好', '中文'], ['Hola', 'Español'],
  ['مرحبا', 'العربية'], ['Bonjour', 'Français'], ['こんにちは', '日本語'], ['Ciao', 'Italiano'], ['Hallo', 'Deutsch'],
  ['안녕', '한국어'], ['Olá', 'Português'], ['Hallo', 'Nederlands'],
];

/** 13 dilde sırayla yazılıp silinen selamlama. Hareket azaltılmışsa ilk kelime sabit kalır. */
function Greeting() {
  const [view, setView] = useState({ i: 0, j: GREETINGS[0][0].length });

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let i = 0;
    let j = GREETINGS[0][0].length;
    let dir = -1;
    let hold = 14;
    const id = window.setInterval(() => {
      if (hold > 0) { hold -= 1; return; }
      const word = GREETINGS[i][0];
      j += dir;
      if (dir > 0 && j >= word.length) { j = word.length; dir = -1; hold = 14; }
      else if (dir < 0 && j <= 0) { j = 0; dir = 1; i = (i + 1) % GREETINGS.length; }
      setView({ i, j });
    }, 110);
    return () => window.clearInterval(id);
  }, []);

  const [word, lang] = GREETINGS[view.i];
  return (
    <div aria-hidden>
      <div className="min-h-[1.15em] text-5xl font-bold leading-tight tracking-tight text-[#6f8cff] xl:text-7xl">
        {word.slice(0, view.j)}
        <span className="ms-1 inline-block h-[0.85em] w-[3px] translate-y-[0.08em] animate-pulse bg-[#6f8cff]" />
      </div>
      <div className="mt-1.5 min-h-[1.25em] text-sm text-white/55">{lang}</div>
    </div>
  );
}

/** Ülke sınırlarından (isimsiz) oluşan, yavaşça kayan arka plan. */
function WorldMap() {
  const d = useMemo(() => {
    let s = '';
    for (const line of WORLD_BORDERS) {
      for (let k = 0; k < line.length; k += 2) {
        s += (k === 0 ? 'M' : 'L') + (line[k] + 180).toFixed(1) + ' ' + (90 - line[k + 1]).toFixed(1);
      }
    }
    return s;
  }, []);
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden opacity-[0.13]">
      <div className="flex h-full w-[200%] motion-safe:animate-[authDrift_90s_linear_infinite]">
        {[0, 1].map((k) => (
          <svg key={k} viewBox="0 0 360 180" preserveAspectRatio="xMidYMid slice" className="h-full w-1/2 shrink-0">
            <path d={d} fill="none" stroke="#a5beff" strokeWidth="0.35" vectorEffect="non-scaling-stroke" />
          </svg>
        ))}
      </div>
      <style>{'@keyframes authDrift{to{transform:translateX(-50%)}}'}</style>
    </div>
  );
}

function LanguageSwitcher() {
  const { uiLocale, setLocale, t } = useLocale();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const current = LOCALE_META.find((l) => l.code === uiLocale) ?? LOCALE_META[0];

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, []);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        title={t('interfaceLanguageLabel')}
        className="flex items-center gap-1.5 rounded-full border border-white/10 bg-white px-3 py-1.5 text-xs font-medium text-[#374151] shadow-sm transition-colors hover:bg-white/90"
      >
        <Globe size={13} className="text-[#9CA3AF]" />
        <span>{current.flag}</span>
        <span>{current.label}</span>
        <ChevronDown size={12} className={`text-[#9CA3AF] transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div className="absolute right-0 z-50 mt-2 max-h-72 w-44 overflow-y-auto rounded-xl border border-[#F3F4F6] bg-white py-1.5 shadow-lg">
          {LOCALE_META.map((l) => (
            <button
              key={l.code}
              type="button"
              onClick={() => { setLocale(l.code); setOpen(false); }}
              className={`flex w-full items-center gap-2 px-3 py-2 text-left text-sm transition-colors ${
                l.code === uiLocale ? 'bg-sky-50 font-medium text-sky-700' : 'text-[#4B5563] hover:bg-[#F9FAFB]'
              }`}
            >
              <span>{l.flag}</span>
              <span>{l.label}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading } = useAuth();
  const { t, dir } = useLocale();
  const router = useRouter();

  useEffect(() => {
    // Öğretmen sayfaları yetkiyi kendisi denetler.
    if (!isLoading && isAuthenticated && !window.location.pathname.startsWith('/teach/')) {
      // `next` varsa (ör. Teach girişinden OTP'ye gelindiyse) oraya dönülür.
      const next = new URLSearchParams(window.location.search).get('next');
      router.replace(next && next.startsWith('/') && !next.startsWith('//') ? next : '/dashboard');
    }
  }, [isAuthenticated, isLoading, router]);

  return (
    <div data-theme="dark" className="flex min-h-screen bg-[#060b1f]">
      {/* Sol panel — marka */}
      <div className="relative hidden flex-col justify-between overflow-hidden bg-[radial-gradient(900px_600px_at_20%_10%,rgba(76,111,255,0.22),transparent_60%),radial-gradient(700px_500px_at_90%_90%,rgba(123,92,250,0.18),transparent_60%)] p-12 text-white lg:flex lg:w-[52%]">
        <WorldMap />

        <div className="relative flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-[#0d1638] p-1.5">
            <Image src="/logo-icon.png" alt="Lexis" width={28} height={28} />
          </div>
          <span className="text-2xl font-bold tracking-tight">Lexis</span>
        </div>

        <div className="relative max-w-lg">
          <Greeting />
          <h2 className="mt-7 text-3xl font-bold leading-tight tracking-tight">
            {t('brandHeadlineLine1')}<br />{t('brandHeadlineLine2')}
          </h2>
          <p className="mt-4 text-lg leading-relaxed text-white/70">{t('brandSubtitle')}</p>

          <div className="mt-8 grid grid-cols-3 gap-3">
            {[
              { label: t('statAlgorithmLabel'), value: 'SM-2' },
              { label: t('statLanguagesLabel'), value: t('statLanguagesValue') },
              { label: t('statPlanLabel'), value: t('statPlanValue') },
            ].map((s) => (
              <div key={s.label} className="rounded-2xl border border-white/10 bg-white/[0.05] p-4">
                <p className="text-lg font-bold leading-tight">{s.value}</p>
                <p className="mt-0.5 text-sm text-white/55">{s.label}</p>
              </div>
            ))}
          </div>
        </div>

        <p className="relative text-sm text-white/45">
          {t('copyrightTpl').replace('{year}', String(new Date().getFullYear()))}
        </p>
      </div>

      {/* Sağ panel — form */}
      <div className="flex flex-1 flex-col bg-[#080e26] p-6">
        <div className="mb-4 flex justify-end lg:mb-2">
          <LanguageSwitcher />
        </div>
        <div className="flex flex-1 items-center justify-center">
          <div className="animate-fade-in w-full max-w-md" dir={dir}>
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
