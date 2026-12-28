'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Users, BarChart3, ArrowLeft, LogOut, ShieldCheck, Activity, CreditCard,
  BookOpen, Share2, Bell, Gamepad2, History, Smartphone, Eye, LayoutDashboard,
  GraduationCap, FileBarChart, Newspaper, Building2, Menu, X, Flag, Crown, UserCheck,
  ChevronDown, Globe, Layers, Megaphone, Settings, Wallet, type LucideIcon,
} from 'lucide-react';
import { newsAdminApi } from '@/lib/api';
import { useAuth } from '@/store/auth';

// NOT: Bu dosya önceden artık var olmayan bir i18n API'sine (useT/t) bağlıydı
// — bkz. app/(admin)/layout.tsx'teki not. Admin panel iç kullanım için
// olduğundan burada bilinçli olarak sabit Türkçe metin kullanılıyor.
// Menü ana uygulamadaki sol menüyle aynı mantıkta (28 Aralık 2026): tek satırlık
// sayfalar + başlığa tıklayınca açılan alt başlıklar. Aynı anda tek grup açık.
interface NavItem { href: string; label: string; icon: LucideIcon }
type NavEntry = NavItem | { id: string; label: string; icon: LucideIcon; items: NavItem[] };

const NEWS_HREF = '/admin/news';

const adminNav: NavEntry[] = [
  // "Genel Bakış" — anlık aktiflik + platform özeti + bölüm kullanımı, admin
  // panelin yeni varsayılan iniş sayfası (4 Eylül 2026, bkz. overview/page.tsx).
  { href: '/admin/overview', label: 'Genel Bakış', icon: LayoutDashboard },
  // Haber onayı her gün bakılacağı için tek tıkla erişilir; onay bekleyen sayısı yanında görünür.
  { href: NEWS_HREF, label: 'Haberler', icon: Globe },
  {
    id: 'users', label: 'Kullanıcı & Kurum', icon: Users,
    items: [
      { href: '/admin/users', label: 'Kullanıcılar', icon: Users },
      // 13 Eylül 2026 — kurum oluşturma self-serve'den admin-only'e taşınırken
      // eklendi (bkz. app/(admin)/admin/organizations/page.tsx).
      { href: '/admin/organizations', label: 'Kurumlar', icon: Building2 },
    ],
  },
  {
    id: 'revenue', label: 'Gelir & Abonelik', icon: Wallet,
    items: [
      { href: '/admin/payments', label: 'Ödemeler', icon: CreditCard },
      { href: '/admin/subscribers', label: 'Aboneler', icon: UserCheck },
      { href: '/admin/premium', label: 'Premium Kodları', icon: Crown },
    ],
  },
  {
    id: 'content', label: 'İçerik', icon: Layers,
    items: [
      { href: '/admin/content', label: 'Kelime Havuzu', icon: BookOpen },
      { href: '/admin/exam-questions', label: 'Sınav Soruları', icon: GraduationCap },
      { href: '/admin/articles', label: 'Makaleler', icon: Newspaper },
      { href: '/admin/question-reports', label: 'Hata Bildirimleri', icon: Flag },
    ],
  },
  {
    id: 'analytics', label: 'Analiz & Rapor', icon: BarChart3,
    items: [
      { href: '/admin/stats', label: 'İstatistikler', icon: BarChart3 },
      { href: '/admin/reports', label: 'Raporlar', icon: FileBarChart },
      { href: '/admin/game-analytics', label: 'Oyun Analitiği', icon: Gamepad2 },
    ],
  },
  {
    id: 'comms', label: 'İletişim', icon: Megaphone,
    items: [
      { href: '/admin/social', label: 'Sosyal Medya', icon: Share2 },
      { href: '/admin/notifications-log', label: 'Bildirim Logları', icon: Bell },
    ],
  },
  {
    id: 'system', label: 'Sistem', icon: Settings,
    items: [
      { href: '/admin/system-health', label: 'Sistem Sağlığı', icon: Activity },
      { href: '/admin/audit-log', label: 'Denetim Kaydı', icon: History },
      { href: '/admin/mobile', label: 'Mobil Uygulama', icon: Smartphone },
    ],
  },
];

function findGroupForPath(path: string): string | null {
  for (const entry of adminNav) {
    if ('items' in entry && entry.items.some((i) => path.startsWith(i.href))) return entry.id;
  }
  return null;
}

export function AdminSidebar() {
  const pathname = usePathname();
  const router   = useRouter();
  const { user, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  // Sayfa değiştiğinde mobil menüyü otomatik kapat — Sidebar.tsx'teki (ana
  // uygulama kenar çubuğu) ile birebir aynı desen (bkz. o dosyadaki not).
  const [prevPathname, setPrevPathname] = useState(pathname);
  const [openGroup, setOpenGroup] = useState<string | null>(() => findGroupForPath(pathname));
  if (pathname !== prevPathname) {
    setPrevPathname(pathname);
    setMobileOpen(false);
    const matched = findGroupForPath(pathname);
    if (matched) setOpenGroup(matched);
  }

  // Onay bekleyen haber sayısı: sayfa değişince ve haber onaylanınca yenilenir.
  const [pendingNews, setPendingNews] = useState(0);
  useEffect(() => {
    const refresh = () => {
      newsAdminApi.list()
        .then((r) => setPendingNews(r.items.filter((i) => i.status === 'draft').length))
        .catch(() => {});
    };
    refresh();
    window.addEventListener('news-admin-changed', refresh);
    return () => window.removeEventListener('news-admin-changed', refresh);
  }, [pathname]);

  const renderLink = ({ href, label, icon: Icon }: NavItem, sub = false) => {
    const active = pathname.startsWith(href);
    return (
      <Link key={href} href={href}
        className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
          active ? 'bg-[#534AB7] text-white' : 'text-gray-400 dark:text-slate-500 hover:bg-white/5 hover:text-white'
        }`}>
        <Icon className={`${sub ? 'w-3.5 h-3.5' : 'w-4 h-4'} shrink-0`} />{label}
        {href === NEWS_HREF && pendingNews > 0 && (
          <span className="ml-auto rounded-full bg-amber-400 px-1.5 text-[11px] font-bold text-[#1e1b2e]" title="Onay bekleyen haber">
            {pendingNews}
          </span>
        )}
      </Link>
    );
  };

  const handleLogout = () => { logout(); router.push('/login'); };

  const displayName = user?.display_name || user?.username || user?.email?.split('@')[0] || 'Admin';
  const isReadonly = user?.role === 'admin_readonly';

  return (
    <>
      {/*
        KULLANICI İSTEĞİ (15 Eylül 2026, "her şeyi düzelt") — bu dosyada hiç
        mobil/hamburger desteği yoktu (aside sabit `w-60 fixed`, her genişlikte
        kalıcı görünür), ana uygulama kenar çubuğundaki (Sidebar.tsx) mobil
        kayma hatasıyla aynı köke sahipti ama daha da eksikti: sidebar kendisi
        de daraltılmıyordu. Aşağıdaki mobil üst çubuk + off-canvas davranışı
        Sidebar.tsx ile birebir aynı desen.
      */}
      <div className="md:hidden fixed top-0 left-0 right-0 h-14 bg-[#1e1b2e] border-b border-white/10 flex items-center px-4 z-40">
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          aria-label="Menüyü aç"
          className="p-2 -ml-2 text-gray-300 hover:bg-white/10 rounded-lg transition-colors"
        >
          <Menu className="w-5 h-5" />
        </button>
        <div className="w-6 h-6 rounded-lg bg-[#534AB7] flex items-center justify-center shrink-0 ml-2">
          <ShieldCheck className="w-3.5 h-3.5 text-white" />
        </div>
        <span className="ml-1.5 text-base font-bold text-white tracking-tight">Lexis</span>
        <span className="ml-1.5 text-[10px] text-gray-400 uppercase tracking-wider">Yönetim</span>
      </div>

      {mobileOpen && (
        <div
          className="md:hidden fixed inset-0 bg-black/30 z-40"
          onClick={() => setMobileOpen(false)}
          aria-hidden="true"
        />
      )}

      {/*
        Sidebar.tsx'teki "sol bar sabit kalıyor" düzeltmesiyle aynı kök sebep
        — `overflow-y-auto` buradaydı ama `min-h-screen` (sadece alt sınır)
        yüzünden hiç devreye girmiyordu, kutu içeriğe göre viewport'un
        ötesine büyüyordu. `h-screen` ile yükseklik viewport'a sabitlendi,
        artık taşan nav öğeleri gerçekten kaydırılabiliyor.
      */}
      <aside
        className={`flex flex-col w-60 h-screen bg-[#1e1b2e] text-gray-300 dark:text-slate-600 px-4 py-6 fixed left-0 top-0 z-50 overflow-y-auto transition-transform duration-200 ease-in-out ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        } md:translate-x-0`}
      >
      {/* Logo */}
      <div className="mb-6 px-2 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-8 h-8 rounded-xl bg-[#534AB7] flex items-center justify-center shrink-0">
            <ShieldCheck className="w-4 h-4 text-white" />
          </div>
          <div className="min-w-0">
            <span className="text-base font-bold text-white tracking-tight">Lexis</span>
            <span className="block text-[10px] text-gray-400 dark:text-slate-500 -mt-0.5 uppercase tracking-wider">Yönetim Paneli</span>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          aria-label="Menüyü kapat"
          className="md:hidden p-1.5 text-gray-400 hover:bg-white/10 rounded-lg transition-colors shrink-0"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {isReadonly && (
        <div className="mb-4 px-3 py-2 rounded-lg bg-amber-500/10 border border-amber-500/20 flex items-center gap-2 text-amber-300 text-xs">
          <Eye className="w-3.5 h-3.5 shrink-0" />
          <span>Salt görüntüleme modu</span>
        </div>
      )}

      {/* Nav */}
      <nav className="flex-1 space-y-1">
        {adminNav.map((entry) => {
          if (!('items' in entry)) return renderLink(entry);
          const { id, label, icon: Icon, items } = entry;
          const open = openGroup === id;
          const hasActive = items.some((i) => pathname.startsWith(i.href));
          return (
            <div key={id}>
              <button type="button" onClick={() => setOpenGroup(open ? null : id)} aria-expanded={open}
                className={`flex w-full items-center gap-3 px-3 py-2 rounded-lg text-sm font-semibold transition-colors hover:bg-white/5 hover:text-white ${
                  open || hasActive ? 'text-white' : 'text-gray-300'
                }`}>
                <Icon className="w-4 h-4 shrink-0" />{label}
                <ChevronDown className={`ml-auto w-4 h-4 shrink-0 transition-transform ${open ? 'rotate-180' : ''}`} />
              </button>
              {open && (
                <div className="ml-5 mt-1 space-y-1 border-l border-white/10 pl-2">
                  {items.map((i) => renderLink(i, true))}
                </div>
              )}
            </div>
          );
        })}
      </nav>

      {/* Alt — uygulamaya dön + kullanıcı + çıkış */}
      <div className="mt-6 border-t border-white/10 pt-4 space-y-1">
        <Link href="/dashboard"
          className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-gray-400 dark:text-slate-500 hover:bg-white hover:dark:bg-slate-900/5 hover:text-white transition-colors">
          <ArrowLeft className="w-4 h-4 shrink-0" />Uygulamaya Dön
        </Link>

        <div className="flex items-center gap-3 px-2 py-2">
          <div className="w-8 h-8 rounded-full bg-[#534AB7] flex items-center justify-center text-white text-sm font-semibold shrink-0">
            {displayName[0].toUpperCase()}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-medium text-white truncate">{displayName}</p>
            <p className="text-xs text-gray-500 dark:text-slate-400 truncate">{user?.email}</p>
          </div>
        </div>

        <button onClick={handleLogout}
          className="flex items-center gap-3 w-full px-3 py-2 rounded-lg text-sm font-medium text-gray-400 dark:text-slate-500 hover:bg-white hover:dark:bg-slate-900/5 hover:text-white transition-colors">
          <LogOut className="w-4 h-4 shrink-0" />Çıkış Yap
        </button>
      </div>
      </aside>
    </>
  );
}
