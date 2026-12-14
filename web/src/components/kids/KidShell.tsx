'use client';

// components/kids/KidShell.tsx — çocuk modu çerçevesi (12 Aralık 2026): solda beyaz menü (mobilde alt çubuk),
// lacivert zemin. Reklam, premium/duyuru pencereleri ve sosyal rotalar bu çerçevede YOK.
// Ebeveyn düğmesi PIN sorar; doğrulanınca çocuk modu kapanıp dashboard'a dönülür.
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Globe2, Film, Gamepad2, Lock, Music2, UserRound } from 'lucide-react';
import { KidBackBar } from '@/components/kids/KidBackBar';
import { runBackHandler } from '@/lib/navBack';
import { getParentRoute } from '@/lib/navParent';
import { useLocale } from '@/lib/i18n';
import { kidT } from '@/lib/kidStrings';
import { kidTourT } from '@/lib/kidTourStrings';
import { useKidMode } from '@/store/kidMode';
import { KidPinDialog } from '@/components/kids/KidPinDialog';
import { kidBg, mixHex, resetKidTint, useKidTint } from '@/lib/kidTint';
import { KidTour } from '@/components/kids/KidTour';
import { KidPremiumModal } from '@/components/kids/KidPremiumModal';

// Çocuk menüsü dışındaki (paylaşılan) sayfalarda Geri: menü hiyerarşisinde bir üst sayfa; çocuk menüsünde karşılığı yoksa Oyun Parkı.
function kidParent(pathname: string | null): string {
  if (!pathname) return '/kids/reinforce';
  if (pathname.startsWith('/clip')) return '/kids/songs';
  if (pathname.startsWith('/lexo-lexa')) return '/kids/cartoon';
  const p = getParentRoute(pathname);
  if (p.startsWith('/kids')) return p;
  return '/kids/reinforce';
}

// Mobil kidPalette(tint) karşılığı: sayfaların kullandığı CSS değişkenlerini çocuk paletiyle ezer.
function kidVars(tint: string | null): React.CSSProperties {
  const night = '#0A1240';
  const ok = !!tint && /^#[0-9a-fA-F]{6}$/.test(tint);
  const bg = ok ? mixHex(tint as string, night, 0.62) : '#14286E';
  const surface = ok ? mixHex(tint as string, night, 0.38) : '#1F3A8F';
  const border = ok ? mixHex(tint as string, '#FFFFFF', 0.28) : '#3B5BB5';
  const muted = ok ? mixHex(tint as string, '#FFFFFF', 0.6) : '#AEBBEA';
  return { '--bg': bg, '--bg-card': surface, '--border': border, '--text': '#FFFFFF', '--text-muted': muted } as React.CSSProperties;
}

const TAB_COLOR: Record<string, string> = { '/kids': '#4C6FFF', '/kids/cartoon': '#9A4CF0', '/kids/reinforce': '#E8731F', '/kids/songs': '#E0457B', '/kids/me': '#17996B' };

const tabName = (href: string) => (href === '/kids' ? 'kids' : href.slice(1).replace('/', '-'));

export function KidShell({ children }: { children: React.ReactNode; backBar?: React.ReactNode }) {
  const { locale } = useLocale();
  const t = kidT(locale);
  const tt = kidTourT(locale);
  const pathname = usePathname();
  const router = useRouter();
  const { leaveKidMode } = useKidMode();
  const [pinOpen, setPinOpen] = useState(false);

  const onKids = pathname === '/kids' || !!pathname?.startsWith('/kids/');
  // Mobildeki gibi: çocuk menüsündeki sayfalar kendi renkleriyle çizilir; paylaşılan (yetişkin) sayfalar çocuk paletiyle KOYU temada açılır.
  useEffect(() => {
    const root = document.documentElement;
    const prev = root.getAttribute('data-theme');
    root.setAttribute('data-theme', onKids ? 'light' : 'dark');
    return () => {
      if (prev) root.setAttribute('data-theme', prev);
    };
  }, [onKids]);

  const items: { href: string; label: string; icon: React.ReactNode }[] = [
    { href: '/kids', label: tt.menuTour, icon: <Globe2 size={18} /> },
    { href: '/kids/cartoon', label: tt.menuCartoon, icon: <Film size={18} /> },
    { href: '/kids/reinforce', label: tt.menuPark, icon: <Gamepad2 size={18} /> },
    { href: '/kids/songs', label: tt.menuSongs, icon: <Music2 size={18} /> },
    { href: '/kids/me', label: tt.menuMe, icon: <UserRound size={18} /> },
  ];
  const isActive = (href: string) => {
    if (href === '/kids') return pathname === '/kids';
    if (href === '/kids/cartoon') return pathname === href || !!pathname?.startsWith('/kids/cartoon/') || !!pathname?.startsWith('/lexo-lexa');
    if (href === '/kids/songs') return pathname === href || !!pathname?.startsWith('/kids/songs/') || !!pathname?.startsWith('/clip');
    if (href === '/kids/reinforce') return pathname === href || !!pathname?.startsWith('/kids/reinforce/') || !!pathname?.startsWith('/kids/play') || ['/flashcards', '/quiz', '/word-lab', '/lexo-games', '/game', '/word-cards', '/daily-word', '/focus'].some((q) => !!pathname && (pathname === q || pathname.startsWith(`${q}/`)));
    if (href === '/kids/me') return !!pathname && (pathname.startsWith('/kids/me') || pathname.startsWith('/kids/wardrobe') || pathname.startsWith('/kids/board'));
    return pathname === href || !!pathname?.startsWith(`${href}/`);
  };
  const tintState = useKidTint();
  const tint = tintState ?? (pathname?.startsWith('/lexo-lexa') ? '#7A2BC0' : pathname?.startsWith('/clip') ? '#E0457B' : null);
  const mainTab = ['/kids', '/kids/cartoon', '/kids/reinforce', '/kids/songs', '/kids/me'].includes(pathname ?? '');
  useEffect(() => { if (mainTab) resetKidTint(); }, [mainTab]);
  const inCartoon = pathname === '/kids/cartoon' || !!pathname?.startsWith('/lexo-lexa');
  const shellBg = pathname === '/kids' ? 'linear-gradient(180deg,#14286E,#2A1F7E,#4A2A8F)' : inCartoon ? 'linear-gradient(180deg,#14286E,#7A2BC0,#E0457B)' : kidBg(tint);

  return (
    <div className="min-h-screen transition-colors duration-300" style={{ background: shellBg, backgroundAttachment: 'fixed' }}>
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-56 flex-col rounded-r-3xl bg-white p-3 md:flex">
        <div className="flex items-center gap-2 px-2 py-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/kids-logo.svg" alt="" width={36} height={36} className="h-9 w-9 rounded-xl" />
          <span className="text-lg font-extrabold leading-tight text-[#14286E]">Lexis<small className="block text-[11px] font-bold text-[#FF5C93]">{t.modeName}</small></span>
        </div>
        <nav aria-label={t.modeName} className="mt-3 flex flex-1 flex-col gap-1">
          {items.map((it) => (
            <Link
              key={it.href}
              href={it.href}
              data-kidtab={tabName(it.href)}
              aria-current={isActive(it.href) ? 'page' : undefined}
              className={`flex items-center gap-3 rounded-xl px-2.5 py-2 text-sm transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4C6FFF] ${isActive(it.href) ? 'font-extrabold text-[#14286E]' : 'font-semibold text-[#6B76A8] hover:bg-slate-50'}`}
              style={isActive(it.href) ? { background: `${TAB_COLOR[it.href]}22` } : undefined}
            >
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-white" style={{ background: TAB_COLOR[it.href], opacity: isActive(it.href) ? 1 : 0.85 }}>{it.icon}</span>
              {it.label}
            </Link>
          ))}
        </nav>
        <button
          type="button"
          data-kidtab="parent"
          onClick={() => setPinOpen(true)}
          className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-bold text-[#6B76A8] hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4C6FFF]"
        >
          <Lock size={20} />
          {t.menuParent}
        </button>
      </aside>

      <nav aria-label={t.modeName} className="fixed inset-x-0 bottom-0 z-30 flex items-stretch justify-around rounded-t-3xl bg-white px-1 pb-[env(safe-area-inset-bottom)] pt-1 md:hidden">
        {items.map((it) => (
          <Link
            key={it.href}
            href={it.href}
            data-kidtab={tabName(it.href)}
            aria-current={isActive(it.href) ? 'page' : undefined}
            className={`flex min-w-0 flex-1 flex-col items-center gap-0.5 rounded-xl px-1 py-2 text-[10px] ${isActive(it.href) ? 'bg-[#E8EDFF] font-extrabold text-[#14286E]' : 'font-semibold text-[#6B76A8]'}`}
            style={isActive(it.href) ? { color: TAB_COLOR[it.href] } : undefined}
          >
            {it.icon}
            <span className="max-w-full truncate">{it.label}</span>
          </Link>
        ))}
        <button type="button" data-kidtab="parent" onClick={() => setPinOpen(true)} className="flex min-w-0 flex-1 flex-col items-center gap-0.5 rounded-xl px-1 py-2 text-[10px] font-semibold text-[#6B76A8]">
          <Lock size={20} />
          <span className="max-w-full truncate">{t.menuParent}</span>
        </button>
      </nav>

      <main className="min-h-screen pb-24 md:ml-56 md:pb-6">
        {onKids ? (
          children
        ) : (
          <div className="min-h-screen" style={{ ...kidVars(tint), background: inCartoon ? 'transparent' : 'var(--bg)', color: 'var(--text)' }}>
            <div className="mx-auto max-w-4xl px-3 pt-4 md:px-6">
              {children}
              <div className="pb-4"><KidBackBar href={kidParent(pathname)} onClick={(e) => { if (runBackHandler()) e.preventDefault(); }} /></div>
            </div>
          </div>
        )}
      </main>

      <KidPremiumModal />
      <KidTour />
      {pinOpen && (
        <KidPinDialog
          mode="verify"
          onCancel={() => setPinOpen(false)}
          onDone={() => {
            leaveKidMode();
            setPinOpen(false);
            router.replace('/dashboard');
          }}
        />
      )}
    </div>
  );
}
