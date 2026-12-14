import { Header } from '@/components/Header';
import { Hero } from '@/components/Hero';
import { Features } from '@/components/Features';
import { Games } from '@/components/Games';
import { LexoLexa } from '@/components/LexoLexa';
import { ExamPrep } from '@/components/ExamPrep';
import { ExamCenter } from '@/components/ExamCenter';
import { MoreFeatures } from '@/components/MoreFeatures';
import { ExamWords } from '@/components/ExamWords';
import { Showcase } from '@/components/Showcase';
import { HowItWorks } from '@/components/HowItWorks';
import { AppDownload } from '@/components/AppDownload';
import { Faq } from '@/components/Faq';
import { Cta } from '@/components/Cta';
import { Footer } from '@/components/Footer';
import { SpotlightLayer } from '@/components/SpotlightLayer';
import { LangMarquee } from '@/components/LangMarquee';

// Lexo & Lexa bölümündeki video, yayındaki en son bölüme otomatik güncellenir
// (10 dk önbellek; backend'e ulaşılamazsa ilk bölüm gösterilir).
export const revalidate = 600;

export default function HomePage() {
  return (
    <div className="dark-page">
      <SpotlightLayer />
      <Header alwaysDark />
      <main>
        <Hero />
        <LangMarquee />
        <Features />
        <Games />
        <LexoLexa />
        <ExamPrep />
        <ExamCenter />
        <ExamWords />
        <MoreFeatures />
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
