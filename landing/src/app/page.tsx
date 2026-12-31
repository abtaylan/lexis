import type { Metadata } from 'next';
import { Header } from '@/components/Header';
import { Hero } from '@/components/Hero';
import { Features } from '@/components/Features';
import { Games } from '@/components/Games';
import { WordLab } from '@/components/WordLab';
import { LexoLexa } from '@/components/LexoLexa';
import { ExamPrep } from '@/components/ExamPrep';
import { EssayWorkshop } from '@/components/EssayWorkshop';
import { ReadingLab } from '@/components/ReadingLab';
import { MoreFeatures } from '@/components/MoreFeatures';
import { MoreApp } from '@/components/MoreApp';
import { Showcase } from '@/components/Showcase';
import { HowItWorks } from '@/components/HowItWorks';
import { AppDownload } from '@/components/AppDownload';
import { Faq } from '@/components/Faq';
import { Cta } from '@/components/Cta';
import { Footer } from '@/components/Footer';
import { SpotlightLayer } from '@/components/SpotlightLayer';
import { LangMarquee } from '@/components/LangMarquee';
import { NewsTeaser } from '@/components/news/NewsTeaser';
import { NEWS_LANGS, fetchNewsList } from '@/lib/news';

// Lexo & Lexa bölümündeki video, yayındaki en son bölüme otomatik güncellenir
// (10 dk önbellek; backend'e ulaşılamazsa ilk bölüm gösterilir).
export const revalidate = 600;

export const metadata: Metadata = {
  alternates: { canonical: '/' },
};

export default async function HomePage() {
  // Son haberler (13 dil, 5 dk önbellek). Backend'e ulaşılamazsa veya yayında haber yoksa bölüm çizilmez.
  const news = Object.fromEntries(
    await Promise.all(NEWS_LANGS.map(async ({ code }) => [code, (await fetchNewsList(code, '1', 1, null))?.items.slice(0, 3) ?? []] as const)),
  );
  return (
    <div className="dark-page">
      <SpotlightLayer />
      <Header alwaysDark />
      <main>
        <Hero />
        <LangMarquee />
        <NewsTeaser items={news} />
        <Features />
        <Games />
        <WordLab />
        <LexoLexa />
        <ExamPrep />
        <EssayWorkshop />
        <ReadingLab />
        <MoreFeatures />
        <MoreApp />
        <Showcase />
        <HowItWorks />
        <AppDownload />
        <Faq />
        <Cta />
      </main>
      <Footer />
    </div>
  );
}
