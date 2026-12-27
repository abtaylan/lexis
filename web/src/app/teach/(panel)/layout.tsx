'use client';

// Lexis Teach kabuğu: ana uygulamadan ayrı alan (kendi giriş sayfası ve sol menüsü).
import { useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/store/auth';
import { useKidMode } from '@/store/kidMode';
import { teachApi, type TeachMe } from '@/lib/teachApi';
import { activeTeach } from '@/lib/teachMenu';
import { AnimatedSplash } from '@/components/AnimatedSplash';
import { BackHomeBar } from '@/components/layout/BackHomeBar';
import { TeachSidebar } from '@/components/teach/TeachSidebar';
import { ErrorNote, useTeachT } from '@/components/teach/ui';

export default function TeachPanelLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { t } = useTeachT();
  const { isAuthenticated, isLoading, logout } = useAuth();
  const { kidMode, kidReady } = useKidMode();
  const [me, setMe] = useState<TeachMe | null>(null);
  const [failed, setFailed] = useState(false);

  const teaching = me?.organizations.filter((o) => ['owner', 'admin', 'teacher'].includes(o.role)) ?? [];
  const denied = !!me && teaching.length === 0;

  useEffect(() => {
    if (isLoading) return;
    if (!isAuthenticated) router.replace(`/teach/login?next=${encodeURIComponent(window.location.pathname)}`);
    else teachApi.me().then(setMe).catch(() => setFailed(true));
  }, [isAuthenticated, isLoading, router]);

  // Çocuk hesabı öğretmen ekranlarını görmez; yetkisiz hesap giriş sayfasındaki açıklamaya gider.
  useEffect(() => {
    if (!isAuthenticated || !kidReady) return;
    if (kidMode) router.replace('/kids');
    else if (denied) router.replace('/teach/login');
  }, [isAuthenticated, kidReady, kidMode, denied, router]);

  if (failed) return <div className="p-6"><ErrorNote>{t.error}</ErrorNote></div>;
  if (isLoading || !isAuthenticated || !kidReady || kidMode || !me || denied) return <AnimatedSplash />;

  const home = pathname === '/teach';
  const { section, sub } = activeTeach(pathname);

  return (
    <div className="flex min-h-screen bg-slate-50 dark:bg-slate-950">
      <TeachSidebar
        manager={teaching.some((o) => o.role === 'owner' || o.role === 'admin')}
        orgNames={teaching.map((o) => o.name).join(' · ')}
        onLogout={() => { logout(); router.push('/teach/login'); }}
      />
      <main className="min-h-screen flex-1 overflow-x-hidden pt-14 md:ml-64 md:pt-0 print:ml-0">
        <div className="mx-auto w-full max-w-6xl space-y-4 p-4 md:p-8">
          {!home && (
            <div>
              <p className="text-xs font-bold uppercase tracking-wide" style={{ color: section.color }}>{t[section.key]}</p>
              <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">{t[sub.key]}</h1>
            </div>
          )}
          {children}
        </div>
        {!home && <div className="print:hidden"><BackHomeBar /></div>}
      </main>
    </div>
  );
}
