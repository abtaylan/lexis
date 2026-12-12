import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { SpotlightLayer } from '@/components/SpotlightLayer';
import { WorldBackdrop } from '@/components/WorldBackdrop';

// Yasal sayfalar (KVKK, gizlilik, kullanım şartları...) ana sayfa ve Hakkımızda ile aynı koyu temayı kullanır (13 Aralık 2026).
export function LegalLayout({
  title,
  updatedAt,
  children,
}: {
  title: string;
  updatedAt: string;
  children: React.ReactNode;
}) {
  return (
    <div className="dark-page">
      <SpotlightLayer />
      <Header alwaysDark />
      <main className="relative overflow-hidden">
        <WorldBackdrop className="absolute inset-0" opacity={0.1} />
        <div className="relative mx-auto max-w-3xl px-5 pb-20 pt-14 sm:pt-16">
          <h1 className="display mb-2 text-4xl font-bold tracking-tight text-white sm:text-5xl">{title}</h1>
          <p className="mb-10 text-sm text-white/50">Son güncelleme: {updatedAt}</p>
          <div className="legal-prose rounded-3xl border border-white/10 bg-white/[0.03] p-6 sm:p-10">{children}</div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
