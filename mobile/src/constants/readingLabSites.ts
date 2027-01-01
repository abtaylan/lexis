// src/constants/readingLabSites.ts — Makale Çalışması haber/makale siteleri (web: reading-lab/page.tsx NEWS_CATS ile aynı liste, 31 Aralık 2026).
export type Site = { name: string; url: string; domain: string; desc: string; level: string; color: string };
export const NEWS_CATS: { key: string; label: string; hint: string; sites: Site[] }[] = [
  { key: 'levels', label: 'Seviyeli Haber', hint: 'Yeni başlayanlar ve orta seviye için sadeleştirilmiş metinler.', sites: [
    { name: 'News in Lexis', url: 'https://www.lexiswords.com/news', domain: 'lexiswords.com', desc: 'Seviyeli haberler, uygulama içi çalışmayla uyumlu', level: 'A1–C2', color: '#378ADD' },
    { name: 'News in Levels', url: 'https://www.newsinlevels.com/', domain: 'newsinlevels.com', desc: 'Aynı haber 3 seviyede, sesli okuma', level: 'A1–B1', color: '#10B981' },
    { name: 'BBC Learning English', url: 'https://www.bbc.co.uk/learningenglish', domain: 'bbc.co.uk', desc: 'Öğrenenler için hazırlanmış kısa metinler', level: 'A2–B2', color: '#F59E0B' },
    { name: 'VOA Learning English', url: 'https://learningenglish.voanews.com/', domain: 'voanews.com', desc: 'Yavaş okunan sade haberler', level: 'A2–B1', color: '#06B6D4' },
  ] },
  { key: 'world', label: 'Dünya Gündemi', hint: 'Güncel siyaset, toplum ve uluslararası haberler.', sites: [
    { name: 'The Guardian', url: 'https://www.theguardian.com/international', domain: 'theguardian.com', desc: 'Uzun okuma ve Experience köşesi', level: 'B2–C1', color: '#1D4ED8' },
    { name: 'BBC News', url: 'https://www.bbc.com/news', domain: 'bbc.com', desc: 'Kısa ve net haber dili', level: 'B1–C1', color: '#EF4444' },
    { name: 'TRT World', url: 'https://www.trtworld.com/', domain: 'trtworld.com', desc: 'Türkiye ve dünya gündeminden İngilizce haberler', level: 'B2–C1', color: '#DC2626' },
    { name: 'Anadolu Agency', url: 'https://anadoluajansi.gov.tr/en', domain: 'anadoluajansi.gov.tr', desc: 'Anadolu Ajansı İngilizce, güncel haber dili', level: 'B2–C1', color: '#0F766E' },
    { name: 'Al Jazeera', url: 'https://www.aljazeera.com/', domain: 'aljazeera.com', desc: 'Uluslararası haber ve analiz yazıları', level: 'B2–C1', color: '#D97706' },
    { name: 'Reuters', url: 'https://www.reuters.com/', domain: 'reuters.com', desc: 'Kısa, tarafsız ajans dili', level: 'B2–C1', color: '#F97316' },
    { name: 'NPR', url: 'https://www.npr.org/', domain: 'npr.org', desc: 'Amerikan kamu radyosu, akıcı anlatım', level: 'B2–C1', color: '#DC2626' },
    { name: 'DW English', url: 'https://www.dw.com/en/top-stories/s-9097', domain: 'dw.com', desc: 'Alman yayın kuruluşu, Avrupa gündemi', level: 'B1–C1', color: '#0284C7' },
  ] },
  { key: 'science', label: 'Bilim & Teknoloji', hint: 'Fen alanı YÖKDİL için bilim ve teknoloji dili.', sites: [
    { name: 'Scientific American', url: 'https://www.scientificamerican.com/', domain: 'scientificamerican.com', desc: 'Fen alanı YÖKDİL için bilim yazıları', level: 'C1', color: '#EC4899' },
    { name: 'New Scientist', url: 'https://www.newscientist.com/', domain: 'newscientist.com', desc: 'Güncel bilimsel keşifler', level: 'B2–C1', color: '#0EA5E9' },
    { name: 'Phys.org', url: 'https://phys.org/', domain: 'phys.org', desc: 'Araştırma haberleri, kısa özetler', level: 'B2–C1', color: '#2563EB' },
    { name: 'ScienceDaily', url: 'https://www.sciencedaily.com/', domain: 'sciencedaily.com', desc: 'Makale özeti tarzında sade bilim haberi', level: 'B2–C1', color: '#16A34A' },
    { name: 'Wired', url: 'https://www.wired.com/', domain: 'wired.com', desc: 'Teknoloji ve toplum yazıları', level: 'C1', color: '#111827' },
    { name: 'MIT Technology Review', url: 'https://www.technologyreview.com/', domain: 'technologyreview.com', desc: 'Yapay zekâ ve ileri teknoloji', level: 'C1', color: '#B91C1C' },
  ] },
  { key: 'health', label: 'Sağlık & Tıp', hint: 'Sağlık alanı YÖKDİL için tıp ve halk sağlığı metinleri.', sites: [
    { name: 'Medical News Today', url: 'https://www.medicalnewstoday.com/', domain: 'medicalnewstoday.com', desc: 'Hastalık ve tedavi haberleri', level: 'B2–C1', color: '#0891B2' },
    { name: 'Harvard Health', url: 'https://www.health.harvard.edu/', domain: 'health.harvard.edu', desc: 'Akademik ama anlaşılır sağlık yazıları', level: 'B2–C1', color: '#A41034' },
    { name: 'WHO News', url: 'https://www.who.int/news', domain: 'who.int', desc: 'Dünya Sağlık Örgütü duyuruları', level: 'C1', color: '#0072BC' },
    { name: 'Nature News', url: 'https://www.nature.com/news', domain: 'nature.com', desc: 'Bilimsel dergi haberleri', level: 'C1–C2', color: '#059669' },
  ] },
  { key: 'econ', label: 'Ekonomi & İş', hint: 'Sosyal alan YÖKDİL ve iş İngilizcesi için.', sites: [
    { name: 'The Economist', url: 'https://www.economist.com/', domain: 'economist.com', desc: 'Yoğun ve zengin kelime hazinesi', level: 'C1–C2', color: '#E11D48' },
    { name: 'Investopedia', url: 'https://www.investopedia.com/', domain: 'investopedia.com', desc: 'Finans terimleri ve açıklamalar', level: 'B2–C1', color: '#0D9488' },
    { name: 'Reuters Business', url: 'https://www.reuters.com/business/', domain: 'reuters.com', desc: 'Piyasa ve şirket haberleri', level: 'B2–C1', color: '#F97316' },
    { name: 'BBC Business', url: 'https://www.bbc.com/business', domain: 'bbc.com', desc: 'Sade dille ekonomi haberleri', level: 'B1–C1', color: '#EF4444' },
  ] },
  { key: 'edu', label: 'Eğitim & Akademik', hint: 'Akademik okuma dili, YDS ve YÖKDİL paragrafları.', sites: [
    { name: 'The Conversation', url: 'https://theconversation.com/global', domain: 'theconversation.com', desc: 'Akademisyenlerden herkese yazılar', level: 'B2–C2', color: '#7B5CFA' },
    { name: 'Times Higher Education', url: 'https://www.timeshighereducation.com/', domain: 'timeshighereducation.com', desc: 'Üniversite ve araştırma gündemi', level: 'C1', color: '#1E40AF' },
    { name: 'Edutopia', url: 'https://www.edutopia.org/', domain: 'edutopia.org', desc: 'Eğitim ve öğrenme üzerine yazılar', level: 'B2–C1', color: '#16A34A' },
    { name: 'Aeon', url: 'https://aeon.co/', domain: 'aeon.co', desc: 'Felsefe ve fikir denemeleri', level: 'C1–C2', color: '#1F2937' },
  ] },
  { key: 'env', label: 'Çevre & Doğa', hint: 'İklim, canlılar ve doğa yazıları.', sites: [
    { name: 'National Geographic', url: 'https://www.nationalgeographic.com/', domain: 'nationalgeographic.com', desc: 'Doğa, bilim ve keşif hikâyeleri', level: 'B2–C1', color: '#EAB308' },
    { name: 'Mongabay', url: 'https://news.mongabay.com/', domain: 'mongabay.com', desc: 'Çevre ve biyoçeşitlilik haberleri', level: 'B2–C1', color: '#15803D' },
    { name: 'Guardian Environment', url: 'https://www.theguardian.com/environment', domain: 'theguardian.com', desc: 'İklim krizi haberleri ve analizler', level: 'B2–C1', color: '#1D4ED8' },
  ] },
  { key: 'culture', label: 'Tarih & Kültür', hint: 'Tarih, kültür ve toplum yazıları.', sites: [
    { name: 'Smithsonian Magazine', url: 'https://www.smithsonianmag.com/', domain: 'smithsonianmag.com', desc: 'Tarih, sanat ve bilim yazıları', level: 'B2–C1', color: '#B45309' },
    { name: 'History.com', url: 'https://www.history.com/', domain: 'history.com', desc: 'Tarihî olaylar, anlaşılır anlatım', level: 'B1–C1', color: '#9A3412' },
    { name: 'Psychology Today', url: 'https://www.psychologytoday.com/', domain: 'psychologytoday.com', desc: 'Psikoloji ve davranış yazıları', level: 'B2–C1', color: '#0E7490' },
  ] },
];
