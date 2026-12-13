'use client';

// components/kids/KidShell.tsx — çocuk modu çerçevesi (12 Aralık 2026): solda beyaz menü (mobilde alt çubuk),
// lacivert zemin. Reklam, premium/duyuru pencereleri ve sosyal rotalar bu çerçevede YOK.
// Ebeveyn düğmesi PIN sorar; doğrulanınca çocuk modu kapanıp dashboard'a dönülür.
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Globe2, Film, Gamepad2, Lock, Music2, UserRound } from 'lucide-react';
import { useLocale } from '@/lib/i18n';
import { kidT } from '@/lib/kidStrings';
import { kidTourT } from '@/lib/kidTourStrings';
import { useKidMode } from '@/store/kidMode';
import { KidPinDialog } from '@/components/kids/KidPinDialog';
import { kidBg, resetKidTint, useKidTint } from '@/lib/kidTint';
import { KidTour } from '@/components/kids/KidTour';
import { KidPremiumModal } from '@/components/kids/KidPremiumModal';

const tabName = (href: string) => (href === '/kids' ? 'kids' : href.slice(1).replace('/', '-'));

export function KidShell({ children, backBar }: { children: React.ReactNode; backBar?: React.ReactNode }) {
  const { locale } = useLocale();
  const t = kidT(locale);
  const tt = kidTourT(locale);
  const pathname = usePathname();
  const router = useRouter();
  const { leaveKidMode } = useKidMode();
  const [pinOpen, setPinOpen] = useState(false);

  // Çocuk modunda tema her zaman açık: iç sayfaların koyu tema sınıfları açık panelde okunmaz olmasın.
  useEffect(() => {
    const root = document.documentElement;
    const prev = root.getAttribute('data-theme');
    root.setAttribute('data-theme', 'light');
    return () => {
      if (prev) root.setAttribute('data-theme', prev);
    };
  }, []);

  const items: { href: string; label: string; icon: React.ReactNode }[] = [
    { href: '/kids', label: tt.menuTour, icon: <Globe2 size={20} /> },
    { href: '/kids/cartoon', label: tt.menuCartoon, icon: <Film size={20} /> },
    { href: '/kids/reinforce', label: tt.menuPark, icon: <Gamepad2 size={20} /> },
    { href: '/kids/songs', label: tt.menuSongs, icon: <Music2 size={20} /> },
    { href: '/kids/me', label: tt.menuMe, icon: <UserRound size={20} /> },
  ];
  const isActive = (href: string) => {
    if (href === '/kids') return pathname === '/kids';
    if (href === '/kids/me') return !!pathname && (pathname.startsWith('/kids/me') || pathname.startsWith('/kids/wardrobe') || pathname.startsWith('/kids/board'));
    return pathname === href || !!pathname?.startsWith(`${href}/`);
  };
  const tint = useKidTint();
  const mainTab = ['/kids', '/kids/cartoon', '/kids/reinforce', '/kids/songs', '/kids/me'].includes(pathname ?? '');
  useEffect(() => { if (mainTab) resetKidTint(); }, [mainTab]);
  const onKids = pathname === '/kids' || !!pathname?.startsWith('/kids/');

  return (
    <div className="min-h-screen transition-colors duration-300" style={{ background: kidBg(tint) }}>
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-56 flex-col rounded-r-3xl bg-white p-3 md:flex">
        <div className="flex items-center gap-2 px-2 py-3">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#4C6FFF] text-base font-extrabold text-white" aria-hidden="true">L</span>
          <span className="text-lg font-extrabold text-[#14286E]">Lexis</span>
        </div>
        <nav aria-label={t.modeName} className="mt-3 flex flex-1 flex-col gap-1">
          {items.map((it) => (
            <Link
              key={it.href}
              href={it.href}
              data-kidtab={tabName(it.href)}
              aria-current={isActive(it.href) ? 'page' : undefined}
              className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4C6FFF] ${isActive(it.href) ? 'bg-[#E8EDFF] font-extrabold text-[#14286E]' : 'font-semibold text-[#6B76A8] hover:bg-slate-50'}`}
            >
              {it.icon}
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
          <div className="p-2 md:p-4">
            <div className="min-h-[calc(100vh-1rem)] overflow-hidden rounded-3xl bg-slate-50 text-gray-900">
              {children}
              {backBar}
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
