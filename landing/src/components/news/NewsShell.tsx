'use client';

// News in Lexis sayfa iskeleti: ana sitenin koyu teması + altta tam genişlik Geri çubuğu.
import { ArrowLeft } from 'lucide-react';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { useLocale } from '@/lib/i18n';
import { NEWS_STRINGS } from '@/lib/news';

export function NewsShell({ backHref, children }: { backHref: string; children: React.ReactNode }) {
  const { locale } = useLocale();
  return (
    <div className="dark-page">
      <Header alwaysDark />
      <main className="mx-auto min-h-[70vh] max-w-4xl px-5 pb-12 pt-10">
        {children}
        <a
          href={backHref}
          className="mt-10 flex w-full items-center justify-center gap-2 rounded-2xl bg-[var(--brand-500)] px-4 py-3.5 text-sm font-bold text-white transition-colors hover:bg-[var(--brand-600)]"
        >
          <ArrowLeft className="h-4 w-4" />
          {NEWS_STRINGS[locale].back}
        </a>
      </main>
      <Footer />
    </div>
  );
}
