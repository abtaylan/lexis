import { Header } from '@/components/Header';
import { Hero } from '@/components/Hero';
import { Features } from '@/components/Features';
import { Games } from '@/components/Games';
import { LexoLexa } from '@/components/LexoLexa';
import { ExamPrep } from '@/components/ExamPrep';
import { MoreFeatures } from '@/components/MoreFeatures';
import { Showcase } from '@/components/Showcase';
import { HowItWorks } from '@/components/HowItWorks';
import { AppDownload } from '@/components/AppDownload';
import { Faq } from '@/components/Faq';
import { Cta } from '@/components/Cta';
import { Footer } from '@/components/Footer';
import { getLatestEpisodeId } from '@/lib/latestEpisode';

// Lexo & Lexa bölümündeki video, yayındaki en son bölüme otomatik güncellenir
// (10 dk önbellek; backend'e ulaşılamazsa ilk bölüm gösterilir).
export const revalidate = 600;

export default async function HomePage() {
  const latestEpisodeId = await getLatestEpisodeId();
  return (
    <>
      <Header />
      <main>
        <Hero />
        <Features />
        <Games />
        <LexoLexa episodeId={latestEpisodeId} />
        <ExamPrep />
        <MoreFeatures />
        <Showcase />
        <HowItWorks />
        <AppDownload />
        <Faq />
        <Cta />
      </main>
      <Footer />
    </>
  );
}
