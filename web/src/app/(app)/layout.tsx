'use client';

import { useEffect, useRef } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { Sidebar } from '@/components/layout/Sidebar';
import { useAuth } from '@/store/auth';
import { AdBanner } from '@/components/ads/AdBanner';
import { PremiumLimitModal } from '@/components/layout/PremiumLimitModal';
import { BackHomeBar } from '@/components/layout/BackHomeBar';
import { AnimatedSplash } from '@/components/AnimatedSplash';
import { FeatureAnnounceModal } from '@/components/layout/FeatureAnnounceModal';
import { ReviewPromptModal } from '@/components/layout/ReviewPromptModal';
import { LexoLexaAnnounceModal } from '@/components/layout/LexoLexaAnnounceModal';
import { markAppNavReset, markAppNavStep } from '@/lib/navBack';
import { KidShell } from '@/components/kids/KidShell';
import { isKidAllowedPath, useKidMode } from '@/store/kidMode';
import { FocusSessionProvider } from '@/store/focusSession';
import { FocusBanner } from '@/components/focus/FocusBanner';

// Kullanıcı geri bildirimi (24 Eylül 2026): Dashboard zaten ana ekran
// olduğu için Geri/Ana Menü'ye hiç gerek yok; Görev Haritası da kendi tam
// ekran/canvas düzenini kullanıyor, alt kısımda bir gezinme çubuğu oraya
// yakışmıyor. Her iki rota da (ve varsa alt sayfaları) BackHomeBar'dan
// muaf.
const BACK_HOME_BAR_EXCLUDED_PREFIXES = ['/dashboard', '/quests', '/kids'];

// Birlikte Çalış oturumu sayfalar arasında kopmasın diye sağlayıcı layout seviyesinde (14 Aralık 2026).
export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <FocusSessionProvider>
      <AppLayoutInner>{children}</AppLayoutInner>
    </FocusSessionProvider>
  );
}

function AppLayoutInner({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const showBackHomeBar = !BACK_HOME_BAR_EXCLUDED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname?.startsWith(`${prefix}/`)
  );

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      // Davet bağlantısından gelen öğrencinin kodu girişten sonra kaybolmasın.
      const path = window.location.pathname;
      router.replace(path.startsWith('/join/') ? `/login?next=${encodeURIComponent(path)}` : '/login');
    }
  }, [isAuthenticated, isLoading, router]);

  // Çocuk modu (12 Aralık 2026): açıkken yalnızca izinli sayfalar (isKidAllowedPath) açılır, diğer rotalar
  // /kids'e döner; kapalıyken /kids çağrılırsa dashboard'a döner. Kabuk/reklam/duyuru farkı aşağıda.
  const { kidMode, kidReady } = useKidMode();
  const kidBlocked = kidMode && !isKidAllowedPath(pathname);
  const kidPageWithoutMode = !kidMode && (pathname === '/kids' || pathname?.startsWith('/kids/'));
  useEffect(() => {
    if (!isAuthenticated || !kidReady) return;
    if (kidBlocked) router.replace('/kids');
    else if (kidPageWithoutMode) router.replace('/dashboard');
  }, [isAuthenticated, kidReady, kidBlocked, kidPageWithoutMode, router]);

  // Kullanıcı raporu (25 Ekim 2026) — bkz. lib/navBack.ts. Bu layout, (app)
  // rota grubundaki sayfalar arasında SPA geçişlerinde remount OLMUYOR
  // (Next.js App Router layout'larının doğası), sadece gerçek bir tam sayfa
  // yüklemesinde (ilk giriş, F5, doğrudan link) yeniden mount oluyor — bu
  // yüzden uygulama-içi gezinme derinliğini tek noktadan burada izlemek için
  // doğru yer. Mount'ta sayaç sıfırlanır (henüz geri gidilecek bir uygulama
  // sayfası yok), her pathname değişiminde (gerçek bir SPA geçişi) bir artar.
  const prevPathnameRef = useRef<string | null>(null);
  useEffect(() => {
    markAppNavReset();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- sadece mount'ta bir kez
  }, []);
  useEffect(() => {
    if (prevPathnameRef.current !== null && prevPathnameRef.current !== pathname) {
      markAppNavStep();
    }
    prevPathnameRef.current = pathname;
  }, [pathname]);

  // 4 Ekim 2026: auth durumu yüklenirken eski sade spinner yerine, mobil
  // uygulamadaki açılış animasyonuyla aynı konsepti (Yıldız Tozu + Shimmer
  // Sweep) gösteriyoruz -- böylece siteye her girişte (kök sayfa /dashboard'a
  // yönlendiriyor, oradan da giriş yapılmamışsa /login'e) kısa bir an için
  // de olsa markalı, profesyonel bir açılış görülüyor; boş spinner yerine.
  if (isLoading || (isAuthenticated && (!kidReady || kidBlocked || kidPageWithoutMode))) {
    return <AnimatedSplash />;
  }

  if (!isAuthenticated) return null;

  // Çocuk modu: sade kabuk — Sidebar, reklam, premium/duyuru/değerlendirme pencereleri yok.
  if (kidMode) {
    return <KidShell backBar={showBackHomeBar ? <BackHomeBar /> : null}><FocusBanner />{children}</KidShell>;
  }

  return (
    <div className="flex min-h-screen bg-slate-50">
      <FeatureAnnounceModal />
      <ReviewPromptModal />
      <LexoLexaAnnounceModal />
      <Sidebar />
      {/*
        KULLANICI RAPORU (15 Eylül 2026, mobil ekran videosu): "mobil cihazda,
        web olarak giriş yapınca, sitede kayma oluyor" — kök neden burada
        bulundu. `ml-60` md: öneki OLMADAN uygulanıyordu; Sidebar mobilde
        (md altında) fixed + off-canvas (bkz. Sidebar.tsx: `-translate-x-full`,
        sadece `md:translate-x-0`'da kalıcı görünür) ve layout akışında YER
        KAPLAMIYOR, ama <main> her genişlikte 240px'lik sol boşluğu ayırmaya
        devam ediyordu — dar bir mobil ekranda içeriğin büyük kısmı sağa itilip
        ekran dışına taşıyordu (video tam olarak bunu gösteriyor). Aynı şekilde
        Sidebar.tsx'teki mobil üst çubuk `md:hidden fixed top-0 h-14` — sabit
        konumlu olduğu için altındaki içerik `pt-14` ile aşağı itilmezse ilk
        56px'lik kısım çubuğun arkasında kalır. İkisi de sadece md altında
        (mobilde) devreye giriyor; md ve üstünde (masaüstü) davranış aynı kaldı.
      */}
      <main className="flex-1 md:ml-60 min-h-screen overflow-y-clip pt-14 md:pt-0">
        <FocusBanner />
        {children}
        <PremiumLimitModal />
        {showBackHomeBar && <BackHomeBar />}
        {/*
          Tüm (app) sayfalarının altında tek noktadan reklam gösterimi.
          AdBanner kendi içinde zaten !isPremium ve NEXT_PUBLIC_ADSENSE_CLIENT_ID
          dolu mu kontrolü yapıyor (bkz. components/ads/AdBanner.tsx) — client ID
          boşken hiçbir şey render etmiyor, o yüzden burada ayrıca kontrol gerekmiyor.
          "slot" AdSense panelinde Reklamlar > Reklam birimi oluştur'dan alınan
          gerçek birim ID'sidir. "Lexis Web - Alt Banner (Genel)" adıyla
          29 Ağustos 2026'da oluşturuldu (ca-pub-7117270113356521 / slot
          1199541727, esnek/duyarlı boyut).
        */}
        <div className="px-6 pb-6">
          <AdBanner slot="1199541727" format="auto" className="mt-6" />
        </div>
      </main>
    </div>
  );
}