'use client';

// Makale Çalışması (31 Aralık 2026) — tek bir makaleden 30 dk'lık 6 adımlı çalışma.
// Kaynak: kendi yapıştırdığın metin (Guardian vb.) veya bu haftanın Lexis makalesi.
// İlerleme ve notlar reading_lab_sessions tablosuna otomatik kaydedilir.
// Alt Geri / Ana Menü çubuğu (app)/layout.tsx'ten gelir; sayfaya ayrıca geri linki konmaz.
import { FilterBar, MoreButton } from '@/components/wordsets/FilterBar';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { BookOpen, Check, ChevronLeft, ChevronRight, ExternalLink, FileText, Loader2, Pause, Play, Plus, RotateCcw, Trash2 } from 'lucide-react';
import { useLocale } from '@/lib/i18n';
import { articlesApi, readingLabApi, type ReadingLabExport, type ReadingLabSession } from '@/lib/api';
import type { ArticleData } from '@/lib/weeklyArticle';

type Row = Record<string, string>;
type LabData = {
  vocab: Row[];
  colls: Row[];
  grammar: Row[];
  summary: string;
  opinionQ: string;
  opinion: string;
  personalQ: string;
  personal: string;
  speakNote: string;
};

const GRAMMAR_HINTS = [
  'Past Simple', 'Past Continuous', 'Present Perfect', 'Past Perfect', 'Relative clause (who/which/that)',
  'Infinitive (to + verb)', '-ing clause / gerund', 'Modal verb', 'Phrasal verb', 'Passive voice', 'Conditional',
];
const OPINION_QS = [
  'Do you agree with the main idea of the article? Why / why not?',
  'What is the most surprising or interesting part for you? Why?',
  'Would you recommend this article to a friend? Why?',
  'What would you change if you were the writer?',
];
const PERSONAL_QS = [
  'Was there anything you loved doing as a child that influenced your adult life?',
  'Has something similar to this ever happened to you or someone you know?',
  'How does this topic connect to your life or your work?',
  'What did you learn from this text that you can use in your own life?',
];

const STEPS = [
  { n: 1, title: 'Kesintisiz Oku', min: 5, desc: 'Sözlüğe bakmadan, takılmadan oku. Amaç genel akışı yakalamak. Varsa sesiyle birlikte gölge okuma (shadowing) dene.' },
  { n: 2, title: 'Kelime Avı', min: 5, desc: 'Bilmediğin 10 kelimeyi seç. Önce bağlamdan anlamını TAHMİN et, sonra sözlükten kontrol et.' },
  { n: 3, title: 'Kalıplar (Collocations)', min: 5, desc: 'Birlikte kullanılan 5 kalıp bul (make a decision, run a school...). Anlamını yaz, kendi cümleni kur.' },
  { n: 4, title: 'Gramer Avı', min: 5, desc: 'Metinde 3 farklı gramer yapısı bul, her biri için bir örnek cümle yaz.' },
  { n: 5, title: 'Kendi Cümlelerinle Özetle', min: 5, desc: 'Türkçeden çevirmeden, öğrendiğin kelime ve kalıpları kullanarak 5 cümleyle özetle. Sonra sesli anlat.' },
  { n: 6, title: 'Fikrin ve Kişisel Bağ (1 dk konuşma)', min: 5, desc: 'Metin hakkındaki fikrini ve kendi hayatınla bağını İngilizce anlat. Doğru cevap aranmıyor, düşünceni ifade et. Kendi sesini kaydetmeyi dene.' },
] as const;

const emptyData = (): LabData => ({
  vocab: Array.from({ length: 10 }, () => ({ word: '', guess: '', meaning: '' })),
  colls: Array.from({ length: 5 }, () => ({ phrase: '', meaning: '', sentence: '' })),
  grammar: Array.from({ length: 3 }, () => ({ structure: '', example: '' })),
  summary: '',
  opinionQ: OPINION_QS[0],
  opinion: '',
  personalQ: PERSONAL_QS[0],
  personal: '',
  speakNote: '',
});

function mergeData(d: Record<string, any> | undefined): LabData {
  const e = emptyData();
  return { ...e, ...(d ?? {}), vocab: d?.vocab?.length ? d.vocab : e.vocab, colls: d?.colls?.length ? d.colls : e.colls, grammar: d?.grammar?.length ? d.grammar : e.grammar };
}

function StepTimer({ minutes, resetKey }: { minutes: number; resetKey: number }) {
  const [left, setLeft] = useState(minutes * 60);
  const [running, setRunning] = useState(false);
  useEffect(() => { setLeft(minutes * 60); setRunning(false); }, [minutes, resetKey]);
  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => setLeft((s) => (s > 0 ? s - 1 : 0)), 1000);
    return () => clearInterval(t);
  }, [running]);
  const mm = String(Math.floor(left / 60)).padStart(2, '0');
  const ss = String(left % 60).padStart(2, '0');
  return (
    <div className="flex items-center gap-2">
      <span className={`font-mono text-lg font-bold ${left === 0 ? 'text-red-600' : 'text-slate-800 dark:text-slate-100'}`}>{mm}:{ss}</span>
      <button type="button" onClick={() => setRunning((r) => !r)} className="h-8 w-8 rounded-lg border border-slate-300 dark:border-slate-700 flex items-center justify-center" aria-label={running ? 'Duraklat' : 'Başlat'}>
        {running ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
      </button>
      <button type="button" onClick={() => { setLeft(minutes * 60); setRunning(false); }} className="h-8 w-8 rounded-lg border border-slate-300 dark:border-slate-700 flex items-center justify-center" aria-label="Sıfırla">
        <RotateCcw className="h-4 w-4" />
      </button>
    </div>
  );
}

const inp = 'w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-slate-100';
const card = 'rounded-2xl border border-gray-100 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900';
const HUES = ['#378ADD', '#7B5CFA', '#10B981', '#F59E0B', '#EF4444', '#06B6D4'];
// Konuya göre haber/makale siteleri — tıklayınca yeni sekmede açılır.
// Logo: sitenin kendi favicon'u (tarayıcıdan yüklenir); yüklenmezse renkli baş harfler gösterilir.
type Site = { name: string; url: string; domain: string; desc: string; level: string; color: string };
const NEWS_CATS: { key: string; label: string; hint: string; sites: Site[] }[] = [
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

function SiteLogo({ site }: { site: Site }) {
  const [failed, setFailed] = useState(false);
  if (failed) {
    return <span className="flex h-11 w-11 items-center justify-center rounded-2xl text-sm font-extrabold text-white" style={{ background: site.color }}>{site.name.slice(0, 2)}</span>;
  }
  return (
    <span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-gray-100 bg-white p-1.5 dark:border-slate-700 dark:bg-slate-800">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`https://www.google.com/s2/favicons?domain=${site.domain}&sz=64`} alt={`${site.name} logosu`} className="h-full w-full object-contain" loading="lazy" onError={() => setFailed(true)} />
    </span>
  );
}

export default function ReadingLabPage() {
  const { locale } = useLocale();
  const [past, setPast] = useState<Awaited<ReturnType<typeof readingLabApi.list>>>([]);
  const [sess, setSess] = useState<ReadingLabSession | null>(null);
  const [data, setData] = useState<LabData>(emptyData());
  const [step, setStep] = useState(0);
  const [stepsDone, setStepsDone] = useState<number[]>([]);
  const [timerKey, setTimerKey] = useState(0);
  const [saving, setSaving] = useState<'idle' | 'saving' | 'saved'>('idle');
  const [loading, setLoading] = useState(true);
  // yeni çalışma formu
  const [title, setTitle] = useState('');
  const [url, setUrl] = useState('');
  const [text, setText] = useState('');
  const [weekly, setWeekly] = useState<ArticleData | null>(null);
  const [err, setErr] = useState('');
  const [catKey, setCatKey] = useState(NEWS_CATS[0].key);
  const PAST_PAGE = 6;
  const [pq, setPq] = useState('');
  const [pStatus, setPStatus] = useState('all');
  const [pSrc, setPSrc] = useState('all');
  const [pSort, setPSort] = useState('new');
  const [pLimit, setPLimit] = useState(PAST_PAGE);
  const carRef = useRef<HTMLDivElement>(null);
  const [summary, setSummary] = useState<{ busy: boolean; exp?: ReadingLabExport; err?: string } | null>(null);
  const chipRef = useRef<HTMLDivElement>(null);
  const slideChips = (dir: 1 | -1) => chipRef.current?.scrollBy({ left: dir * 300, behavior: 'smooth' });
  const slide = (dir: 1 | -1) => carRef.current?.scrollBy({ left: dir * 520, behavior: 'smooth' });
  const sessRef = useRef<ReadingLabSession | null>(null);
  sessRef.current = sess;

  const pastFiltered = useMemo(() => {
    const n = pq.trim().toLowerCase();
    const r = past.filter((p) => (pStatus === 'all' || (pStatus === 'done' ? p.completed : !p.completed)) && (pSrc === 'all' || p.source_kind === pSrc) && (!n || (p.title || '').toLowerCase().includes(n)));
    return [...r].sort((a, b) => pSort === 'old' ? a.session_date.localeCompare(b.session_date) : pSort === 'az' ? (a.title || '').localeCompare(b.title || '', 'tr') : b.session_date.localeCompare(a.session_date));
  }, [past, pq, pStatus, pSrc, pSort]);
  const pastShown = pastFiltered.slice(0, pLimit);
  const refreshList = useCallback(() => readingLabApi.list().then(setPast).catch(() => {}), []);
  useEffect(() => {
    if (locale !== 'tr') { setLoading(false); return; }
    const openId = typeof window !== 'undefined' ? new URLSearchParams(window.location.search).get('open') : null;
    Promise.all([refreshList(), articlesApi.current().then(setWeekly).catch(() => {}), openId ? openSession(openId).catch(() => {}) : Promise.resolve()]).finally(() => setLoading(false));
  }, [locale, refreshList]);

  const save = useCallback(async (nextData: LabData, nextDone: number[], completed = false) => {
    const s = sessRef.current;
    if (!s) return;
    setSaving('saving');
    try {
      const u = await readingLabApi.update(s.id, {
        title: s.title, source_kind: s.source_kind, source_slug: s.source_slug, source_url: s.source_url,
        article_text: s.article_text, data: nextData, steps_done: nextDone, completed,
      });
      setSess(u);
      setSaving('saved');
    } catch { setSaving('idle'); }
  }, []);

  // otomatik kayıt (2 sn sessizlikten sonra)
  const first = useRef(true);
  useEffect(() => {
    if (!sess) return;
    if (first.current) { first.current = false; return; }
    const t = setTimeout(() => save(data, stepsDone, sess.completed), 2000);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data, stepsDone]);

  const startSession = async (kind: 'own' | 'lexis') => {
    setErr('');
    try {
      const body = kind === 'lexis' && weekly?.available
        ? { title: weekly.title ?? 'Lexis makalesi', source_kind: 'lexis' as const, source_slug: weekly.slug, article_text: (weekly.lines ?? []).join('\n'), data: emptyData(), steps_done: [], completed: false }
        : { title: title.trim() || 'Adsız makale', source_kind: 'own' as const, source_url: url.trim() || null, article_text: text, data: emptyData(), steps_done: [], completed: false };
      if (kind === 'own' && text.trim().length < 80) { setErr('Metni yapıştır (en az birkaç cümle).'); return; }
      const created = await readingLabApi.create(body);
      first.current = true;
      setSess(created); setData(mergeData(created.data)); setStepsDone([]); setStep(0); setTitle(''); setUrl(''); setText('');
      refreshList();
    } catch { setErr('Çalışma başlatılamadı.'); }
  };

  const openSession = async (id: string) => {
    const s = await readingLabApi.get(id);
    first.current = true;
    setSess(s); setData(mergeData(s.data)); setStepsDone(s.steps_done ?? []); setStep(Math.min(5, (s.steps_done?.length ?? 0)));
  };

  const removeSession = async (id: string) => {
    if (!confirm('Bu çalışma silinsin mi?')) return;
    await readingLabApi.remove(id);
    if (sess?.id === id) setSess(null);
    refreshList();
  };

  const markDone = (n: number) => setStepsDone((d) => (d.includes(n) ? d : [...d, n].sort()));
  const finish = async () => {
    const all = [0, 1, 2, 3, 4, 5];
    const cur = sessRef.current;
    if (!cur) return;
    setStepsDone(all);
    await save(data, all, true);
    refreshList();
    setSummary({ busy: true });
    try {
      const exp = await readingLabApi.exportSession(cur.id);
      setSummary({ busy: false, exp });
    } catch (e: any) {
      const d = e?.response?.data?.detail;
      setSummary({ busy: false, err: d?.code === 'quota_exceeded' ? 'Kelime Setlerim sınırına ulaştın, bu yüzden setler oluşturulamadı. Premium ile sınır kalkar ya da eski bir seti silebilirsin.' : 'Setlere aktarılamadı. Daha sonra Öğrendiklerim sayfasından tekrar deneyebilirsin.' });
    }
  };

  if (locale !== 'tr') {
    return <div className="max-w-xl mx-auto p-8 text-center"><h1 className="text-xl font-bold text-slate-900 dark:text-white">Article Lab</h1><p className="text-sm text-slate-500 mt-1">Coming soon.</p></div>;
  }
  if (loading) return <div className="flex justify-center p-10"><Loader2 className="h-6 w-6 animate-spin text-blue-600" /></div>;

  // ── Başlangıç ekranı ──
  if (!sess) {
    return (
      <div className="mx-auto max-w-4xl p-4 sm:p-6">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0B1330] via-[#16214d] to-[#2a2370] p-6 text-white shadow-lg">
          <p className="text-xs font-semibold uppercase tracking-widest text-white/50">Lexis · Okuma Laboratuvarı</p>
          <h1 className="mt-1 text-2xl font-extrabold sm:text-3xl">Makale Çalışması</h1>
          <Link href="/reading-lab/library" className="absolute right-5 top-5 rounded-xl bg-white/10 px-3 py-2 text-xs font-bold hover:bg-white/20">Öğrendiklerim →</Link>
          <p className="mt-2 max-w-2xl text-sm text-white/70">Tek bir 4-5 dakikalık metinden 30-45 dakikalık kapsamlı bir çalışma çıkar: kesintisiz okuma, kelime avı, kalıplar, gramer avı, özet ve konuşma.</p>
          <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {[['6', 'Adım'], ['30 dk', 'Süre'], ['10', 'Kelime'], ['5', 'Kalıp']].map(([v, l]) => (
              <div key={l} className="rounded-xl bg-white/10 px-3 py-2.5 text-center"><p className="text-xl font-extrabold">{v}</p><p className="text-[10px] uppercase tracking-wide text-white/60">{l}</p></div>
            ))}
          </div>
        </div>

        <div className="mt-5">
          <h2 className="text-sm font-bold text-slate-900 dark:text-white">6 adım nasıl işler?</h2>
          <p className="text-xs text-gray-400">Her adım 5 dakika. Makaleyi yapıştırınca bu sırayla ilerlersin, adım başına bir sayaç çalışır ve notların otomatik kaydedilir.</p>
          <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {STEPS.map((st, i) => (
              <div key={st.n} className={`${card} !p-4`}>
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-sm font-extrabold text-white" style={{ background: HUES[i % HUES.length] }}>{st.n}</span>
                  <div className="min-w-0">
                    <p className="text-sm font-bold leading-tight text-slate-900 dark:text-white">{st.title}</p>
                    <p className="text-[11px] font-semibold text-gray-400">{st.min} dakika</p>
                  </div>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-gray-500 dark:text-slate-400">{st.desc}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-6">
          <h2 className="text-sm font-bold text-slate-900 dark:text-white">1 · Okunacak makaleyi bul</h2>
          <p className="text-xs text-gray-400">İlgi alanını seç, o konudaki sitelerden birini aç, bir makale seç, metni kopyala ve aşağıya yapıştır.</p>
          <div className="mt-3 flex items-center gap-2">
            <button type="button" onClick={() => slideChips(-1)} aria-label="Önceki kategoriler"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-gray-200 bg-white text-slate-700 shadow-md hover:bg-gray-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button type="button" onClick={() => slideChips(1)} aria-label="Sonraki kategoriler"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-gray-200 bg-white text-slate-700 shadow-md hover:bg-gray-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
              <ChevronRight className="h-5 w-5" />
            </button>
            <div ref={chipRef} className="flex min-w-0 flex-1 gap-2 overflow-x-auto scroll-smooth py-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {NEWS_CATS.map((c) => (
                <button key={c.key} type="button" onClick={() => { setCatKey(c.key); carRef.current?.scrollTo({ left: 0 }); }}
                  className={`shrink-0 rounded-full px-4 py-2 text-xs font-bold transition-colors ${catKey === c.key ? 'bg-gradient-to-r from-[#4C6FFF] to-[#7B5CFA] text-white shadow-sm' : 'border border-gray-200 bg-white text-slate-600 hover:bg-gray-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'}`}>
                  {c.label} <span className="opacity-60">· {c.sites.length}</span>
                </button>
              ))}
            </div>
          </div>
          {(() => {
            const cat = NEWS_CATS.find((c) => c.key === catKey) ?? NEWS_CATS[0];
            return (
              <>
                <p className="mt-3 text-xs text-gray-500">{cat.hint}</p>
                <div className="mt-3 flex items-center gap-2">
                  <button type="button" onClick={() => slide(-1)} aria-label="Önceki siteler"
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-gray-200 bg-white text-slate-700 shadow-md hover:bg-gray-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button type="button" onClick={() => slide(1)} aria-label="Sonraki siteler"
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-gray-200 bg-white text-slate-700 shadow-md hover:bg-gray-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
                    <ChevronRight className="h-5 w-5" />
                  </button>
                  <div ref={carRef} className="flex min-w-0 flex-1 snap-x snap-mandatory gap-3 overflow-x-auto scroll-smooth py-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                    {cat.sites.map((n) => (
                      <a key={n.name} href={n.url} target="_blank" rel="noopener noreferrer"
                        className="group relative w-[220px] shrink-0 snap-start overflow-hidden rounded-2xl border border-gray-100 bg-white p-4 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md dark:border-slate-800 dark:bg-slate-900">
                        <div className="flex items-start justify-between">
                          <SiteLogo site={n} />
                          <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[10px] font-bold text-[#378ADD] dark:bg-blue-500/10">{n.level}</span>
                        </div>
                        <p className="mt-3 font-bold text-slate-900 dark:text-white">{n.name}</p>
                        <p className="mt-0.5 min-h-[32px] text-xs text-gray-400">{n.desc}</p>
                        <span className="mt-3 flex items-center justify-center gap-1 rounded-xl bg-blue-50 py-2 text-xs font-bold text-[#378ADD] group-hover:bg-blue-100 dark:bg-blue-500/10">Siteyi aç <ExternalLink className="h-3 w-3" /></span>
                      </a>
                    ))}
                  </div>
                </div>
              </>
            );
          })()}
        </div>

        <div className="mt-6">
          <h2 className="text-sm font-bold text-slate-900 dark:text-white">2 · Metni yapıştır ve başla</h2>
          <div className={`${card} mt-3 space-y-3`}>
            <input className={inp} placeholder="Makale başlığı" value={title} onChange={(e) => setTitle(e.target.value)} />
            <input className={inp} placeholder="Bağlantı (isteğe bağlı)" value={url} onChange={(e) => setUrl(e.target.value)} />
            <textarea className={`${inp} min-h-[160px]`} placeholder="Makale metnini buraya yapıştır. Metin sadece sana özel kaydedilir." value={text} onChange={(e) => setText(e.target.value)} />
            {err && <p className="rounded-xl bg-red-50 p-3 text-sm text-red-700 dark:bg-red-500/10">{err}</p>}
            <button type="button" onClick={() => startSession('own')} className="w-full rounded-xl bg-gradient-to-r from-[#4C6FFF] to-[#7B5CFA] py-3 text-sm font-bold text-white">Çalışmayı başlat</button>
          </div>
        </div>

        {weekly?.available && (
          <div className={`${card} mt-4 flex items-center justify-between gap-3`}>
            <div className="flex items-center gap-3 min-w-0">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-emerald-500 text-white"><BookOpen className="h-5 w-5" /></span>
              <div className="min-w-0">
                <p className="text-[11px] font-bold uppercase tracking-wide text-emerald-600">Bu haftanın Lexis makalesi</p>
                <p className="truncate font-bold text-slate-900 dark:text-white">{weekly.title}</p>
              </div>
            </div>
            <button type="button" onClick={() => startSession('lexis')} className="shrink-0 rounded-xl bg-emerald-50 px-4 py-2.5 text-xs font-bold text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-500/10">Bununla çalış</button>
          </div>
        )}

        {past.length > 0 && (
          <div className="mt-6">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">Önceki çalışmalarım <span className="font-normal text-gray-400">· toplam {past.length}</span></h2>
            <div className="mt-3">
              <FilterBar q={pq} onQ={(v) => { setPq(v); setPLimit(PAST_PAGE); }} placeholder="Çalışma ara..." shown={pastShown.length} total={pastFiltered.length} unit="çalışma"
                onReset={() => { setPq(''); setPStatus('all'); setPSrc('all'); setPSort('new'); setPLimit(PAST_PAGE); }}
                chips={{ value: pStatus, onChange: (v) => { setPStatus(v); setPLimit(PAST_PAGE); }, options: [
                  { key: 'all', label: 'Tümü', count: past.length },
                  { key: 'doing', label: 'Devam eden', count: past.filter((p) => !p.completed).length },
                  { key: 'done', label: 'Tamamlanan', count: past.filter((p) => p.completed).length }] }}
                selects={[
                  { label: 'Kaynak', value: pSrc, onChange: (v) => { setPSrc(v); setPLimit(PAST_PAGE); }, options: [{ key: 'all', label: 'Hepsi' }, { key: 'lexis', label: 'Lexis haftalık' }, { key: 'own', label: 'Kendi metnim' }] },
                  { label: 'Sırala', value: pSort, onChange: setPSort, options: [{ key: 'new', label: 'Yeniden eskiye' }, { key: 'old', label: 'Eskiden yeniye' }, { key: 'az', label: 'A → Z' }] },
                ]} />
            </div>
            {pastFiltered.length === 0 ? <p className="py-6 text-center text-sm text-gray-500">Filtreye uyan çalışma yok.</p> : null}
            <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {pastShown.map((p, idx) => (
                <div key={p.id} className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                  <div className="flex items-start justify-between">
                    <span className="flex h-10 w-10 items-center justify-center rounded-2xl text-white" style={{ background: HUES[idx % HUES.length] }}><FileText className="h-4 w-4" /></span>
                    <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${p.completed ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10' : 'bg-blue-50 text-[#378ADD] dark:bg-blue-500/10'}`}>{p.completed ? 'Tamamlandı' : `${p.steps_done?.length ?? 0}/6 adım`}</span>
                  </div>
                  <p className="mt-3 line-clamp-2 font-bold text-slate-900 dark:text-white">{p.title || 'Adsız makale'}</p>
                  <p className="text-xs text-gray-400">{p.session_date}</p>
                  <div className="mt-3 flex gap-2">
                    <button type="button" onClick={() => openSession(p.id)} className="flex-1 rounded-xl bg-blue-50 py-2 text-xs font-bold text-[#378ADD] hover:bg-blue-100 dark:bg-blue-500/10">Devam et</button>
                    <button type="button" onClick={() => removeSession(p.id)} className="rounded-xl bg-gray-100 px-3 text-gray-500 hover:text-red-600 dark:bg-slate-800" aria-label="Sil"><Trash2 className="h-4 w-4" /></button>
                  </div>
                </div>
              ))}
            </div>
            <MoreButton shown={pastShown.length} total={pastFiltered.length} step={PAST_PAGE} onMore={() => setPLimit((l) => l + PAST_PAGE)} unit="çalışma" />
          </div>
        )}
      </div>
    );
  }

  // ── Çalışma ekranı ──
  const cur = STEPS[step];
  const setRow = (key: 'vocab' | 'colls' | 'grammar', i: number, f: string, v: string) =>
    setData((d) => ({ ...d, [key]: d[key].map((r, idx) => (idx === i ? { ...r, [f]: v } : r)) }));
  const pct = Math.round((100 * stepsDone.length) / 6);

  if (summary) {
    const t = (v?: string) => (v ?? '').trim();
    const fc = {
      vocab: data.vocab.filter((r) => t(r.word) && (t(r.meaning) || t(r.guess))).length,
      colls: data.colls.filter((r) => t(r.phrase) && t(r.meaning)).length,
      grammar: data.grammar.filter((r) => t(r.structure) && t(r.example)).length,
    };
    const gaps: string[] = [];
    if (fc.vocab < 10) gaps.push(`Kelime Avı: ${fc.vocab}/10 kelime dolu`);
    if (fc.colls < 5) gaps.push(`Kalıplar: ${fc.colls}/5 kalıp dolu`);
    if (fc.grammar < 3) gaps.push(`Gramer Avı: ${fc.grammar}/3 yapı dolu`);
    if (t(data.summary).length < 40) gaps.push('Özet: henüz yazılmadı veya çok kısa');
    if (!t(data.opinion) && !t(data.personal)) gaps.push('Fikir ve kişisel bağ: boş');
    const studyBtn = 'rounded-xl bg-blue-50 px-3 py-2 text-xs font-bold text-[#378ADD] hover:bg-blue-100 dark:bg-blue-500/10';
    return (
      <div className="mx-auto max-w-3xl p-4 sm:p-6">
        <div className="overflow-hidden rounded-3xl bg-gradient-to-br from-[#0B1330] via-[#16214d] to-[#2a2370] p-6 text-white shadow-lg">
          <p className="text-xs font-semibold uppercase tracking-widest text-white/50">Makale Çalışması · tamamlandı</p>
          <h1 className="mt-1 text-2xl font-extrabold">{sess.title}</h1>
          <div className="mt-4 grid grid-cols-3 gap-2">
            {[[fc.vocab, 'Kelime'], [fc.colls, 'Kalıp'], [fc.grammar, 'Gramer yapısı']].map(([v, l]) => (
              <div key={String(l)} className="rounded-xl bg-white/10 px-3 py-2.5 text-center"><p className="text-xl font-extrabold">{v}</p><p className="text-[10px] uppercase tracking-wide text-white/60">{l}</p></div>
            ))}
          </div>
        </div>

        <div className={`${card} mt-4`}>
          <h2 className="text-sm font-bold text-slate-900 dark:text-white">Setlerine aktarma</h2>
          {summary.busy && <p className="mt-2 flex items-center gap-2 text-sm text-gray-500"><Loader2 className="h-4 w-4 animate-spin" /> Kelime ve kalıpların setlere ekleniyor...</p>}
          {summary.err && <p className="mt-2 rounded-xl bg-amber-50 p-3 text-sm text-amber-800 dark:bg-amber-500/10">{summary.err}</p>}
          {summary.exp?.empty && <p className="mt-2 text-sm text-gray-500">Kelime, kalıp ya da gramer satırı doldurmadığın için aktarılacak bir şey yok. Aşağıdan çalışmaya dönüp doldurabilirsin.</p>}
          {summary.exp && !summary.exp.empty && (
            <div className="mt-3 space-y-3">
              <p className="text-xs text-gray-500">"Kelime Setlerim" içinde <b>Makale Çalışması</b> klasörüne eklendi. Kelime ve kalıplar ayrıca kelime listene girdi, yani oyunlarda ve testlerde soru olarak çıkacak ({summary.exp.words_added} yeni kayıt).</p>
              {summary.exp.sets.map((st) => (
                <div key={st.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-gray-100 p-3 dark:border-slate-800">
                  <div className="min-w-0"><p className="truncate text-sm font-bold text-slate-900 dark:text-white">{st.name}</p><p className="text-[11px] text-gray-400">{st.count} kart</p></div>
                  <div className="flex gap-1.5">
                    <Link href={`/word-lab/sets/${st.id}/study/cards`} className={studyBtn}>Kartlar</Link>
                    <Link href={`/word-lab/sets/${st.id}/study/test`} className={studyBtn}>Test</Link>
                    <Link href={`/word-lab/sets/${st.id}/study/type`} className={studyBtn}>Yazma</Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className={`${card} mt-4`}>
          <h2 className="text-sm font-bold text-slate-900 dark:text-white">Eksiklerin</h2>
          {gaps.length === 0 ? <p className="mt-2 text-sm text-emerald-700">Tüm adımları doldurmuşsun, eksik yok.</p> : (
            <ul className="mt-2 space-y-1.5 text-sm text-slate-700 dark:text-slate-300">{gaps.map((g) => <li key={g} className="flex gap-2"><span className="text-amber-500">●</span>{g}</li>)}</ul>
          )}
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          <Link href="/reading-lab/library" className="rounded-xl bg-gradient-to-r from-[#4C6FFF] to-[#7B5CFA] px-4 py-2.5 text-sm font-bold text-white">Öğrendiklerim</Link>
          <button type="button" onClick={() => setSummary(null)} className="rounded-xl bg-gray-100 px-4 py-2.5 text-sm font-medium dark:bg-slate-800">Çalışmaya dön</button>
          <button type="button" onClick={() => { setSummary(null); setSess(null); refreshList(); }} className="rounded-xl bg-gray-100 px-4 py-2.5 text-sm font-medium dark:bg-slate-800">Yeni makale</button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl p-4 sm:p-6">
      <div className="overflow-hidden rounded-3xl bg-gradient-to-br from-[#0B1330] via-[#16214d] to-[#2a2370] p-5 text-white shadow-lg">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-widest text-white/50">Makale Çalışması · {saving === 'saving' ? 'kaydediliyor...' : saving === 'saved' ? 'kaydedildi ✓' : 'otomatik kayıt'}</p>
            <h1 className="mt-1 truncate text-xl font-extrabold sm:text-2xl">{sess.title}</h1>
          </div>
          <button type="button" onClick={() => { save(data, stepsDone, sess.completed); setSess(null); refreshList(); }} className="shrink-0 rounded-xl bg-white/10 px-3 py-2 text-xs font-bold hover:bg-white/20">Çalışma listesi</button>
        </div>
        <div className="mt-4 h-2 overflow-hidden rounded-full bg-white/15"><div className="h-2 rounded-full bg-emerald-400 transition-all" style={{ width: `${pct}%` }} /></div>
        <p className="mt-1 text-[11px] text-white/60">{stepsDone.length}/6 adım tamamlandı</p>
      </div>

      <div className="mt-4 grid grid-cols-6 gap-2">
        {STEPS.map((s, i) => (
          <button key={s.n} type="button" onClick={() => { setStep(i); setTimerKey((k) => k + 1); }}
            className={`flex flex-col items-center gap-1 rounded-2xl border p-2 text-[10px] font-bold transition-all ${i === step ? 'border-[#378ADD] bg-blue-50 text-[#378ADD] shadow-sm dark:bg-blue-500/10' : 'border-gray-100 bg-white text-gray-500 dark:border-slate-800 dark:bg-slate-900'}`}>
            <span className="flex h-8 w-8 items-center justify-center rounded-xl text-sm font-extrabold text-white" style={{ background: stepsDone.includes(i) ? '#10B981' : HUES[i % HUES.length] }}>{stepsDone.includes(i) ? '✓' : s.n}</span>
            <span className="hidden sm:block text-center leading-tight">{s.title.split(' (')[0]}</span>
          </button>
        ))}
      </div>

      <div className="mt-4 grid items-start gap-4 lg:grid-cols-2">
        <div className={`${card} max-h-[75vh] overflow-y-auto`}>
          <p className="mb-2 text-xs font-bold uppercase tracking-wide text-[#378ADD]">Metin{sess.source_url ? ' · ' : ''}{sess.source_url && <a href={sess.source_url} target="_blank" rel="noopener noreferrer" className="underline">kaynak</a>}</p>
          <div className="whitespace-pre-wrap text-base leading-relaxed text-slate-800 dark:text-slate-100">{sess.article_text}</div>
        </div>

        <div className={`${card} space-y-4`}>
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-xl font-extrabold text-white" style={{ background: HUES[step % HUES.length] }}>{cur.n}</span>
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wide text-gray-400">Adım {cur.n} / 6 · {cur.min} dk</p>
                <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">{cur.title}</h2>
              </div>
            </div>
            <StepTimer minutes={cur.min} resetKey={timerKey} />
          </div>
          <p className="rounded-xl bg-gray-50 p-3 text-sm text-gray-600 dark:bg-slate-800 dark:text-slate-300">{cur.desc}</p>

          {step === 1 && (
            <div className="space-y-2">
              {data.vocab.map((r, i) => (
                <div key={i} className="grid grid-cols-3 gap-2">
                  <input className={inp} placeholder={`Kelime ${i + 1}`} value={r.word} onChange={(e) => setRow('vocab', i, 'word', e.target.value)} />
                  <input className={inp} placeholder="Tahminim" value={r.guess} onChange={(e) => setRow('vocab', i, 'guess', e.target.value)} />
                  <input className={inp} placeholder="Gerçek anlam" value={r.meaning} onChange={(e) => setRow('vocab', i, 'meaning', e.target.value)} />
                </div>
              ))}
            </div>
          )}

          {step === 2 && (
            <div className="space-y-3">
              {data.colls.map((r, i) => (
                <div key={i} className="space-y-1.5 rounded-xl border border-gray-100 p-3 dark:border-slate-800">
                  <input className={inp} placeholder={`Kalıp ${i + 1} (örn. run a school)`} value={r.phrase} onChange={(e) => setRow('colls', i, 'phrase', e.target.value)} />
                  <input className={inp} placeholder="Anlamı" value={r.meaning} onChange={(e) => setRow('colls', i, 'meaning', e.target.value)} />
                  <input className={inp} placeholder="Kendi cümlen" value={r.sentence} onChange={(e) => setRow('colls', i, 'sentence', e.target.value)} />
                </div>
              ))}
            </div>
          )}

          {step === 3 && (
            <div className="space-y-3">
              <div className="flex flex-wrap gap-1.5">{GRAMMAR_HINTS.map((g) => <span key={g} className="rounded-full bg-blue-50 px-2.5 py-1 text-[11px] font-semibold text-[#378ADD] dark:bg-blue-500/10">{g}</span>)}</div>
              {data.grammar.map((r, i) => (
                <div key={i} className="space-y-1.5 rounded-xl border border-gray-100 p-3 dark:border-slate-800">
                  <input className={inp} placeholder={`Yapı ${i + 1} (örn. Past Simple)`} value={r.structure} onChange={(e) => setRow('grammar', i, 'structure', e.target.value)} />
                  <input className={inp} placeholder="Metinden örnek cümle" value={r.example} onChange={(e) => setRow('grammar', i, 'example', e.target.value)} />
                </div>
              ))}
              <button type="button" onClick={() => setData((d) => ({ ...d, grammar: [...d.grammar, { structure: '', example: '' }] }))} className="flex items-center gap-1 text-xs font-bold text-[#378ADD]"><Plus className="h-3.5 w-3.5" /> Yapı ekle</button>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-2">
              <p className="text-xs text-gray-400">Rehber sorular: Who/what is it about? What happened? Why is it important? How does it end?</p>
              <textarea className={`${inp} min-h-[180px]`} placeholder="Write your 5-sentence summary here..." value={data.summary} onChange={(e) => setData((d) => ({ ...d, summary: e.target.value }))} />
              <p className="text-xs text-gray-400">{data.summary.split(/[.!?]+/).filter((x) => x.trim()).length} cümle</p>
            </div>
          )}

          {step === 5 && (
            <div className="space-y-3">
              <div>
                <select className={inp} value={data.opinionQ} onChange={(e) => setData((d) => ({ ...d, opinionQ: e.target.value }))}>{OPINION_QS.map((q) => <option key={q}>{q}</option>)}</select>
                <textarea className={`${inp} mt-1.5 min-h-[90px]`} placeholder="My opinion..." value={data.opinion} onChange={(e) => setData((d) => ({ ...d, opinion: e.target.value }))} />
              </div>
              <div>
                <select className={inp} value={data.personalQ} onChange={(e) => setData((d) => ({ ...d, personalQ: e.target.value }))}>{PERSONAL_QS.map((q) => <option key={q}>{q}</option>)}</select>
                <textarea className={`${inp} mt-1.5 min-h-[90px]`} placeholder="My personal connection..." value={data.personal} onChange={(e) => setData((d) => ({ ...d, personal: e.target.value }))} />
              </div>
              <p className="text-xs text-gray-400">Zamanlayıcıyı başlat ve cevabını 1 dakika boyunca sesli anlat. Duraksadığın yerleri not et:</p>
              <textarea className={`${inp} min-h-[60px]`} placeholder="Konuşurken takıldığım yerler / eksik kelimeler" value={data.speakNote} onChange={(e) => setData((d) => ({ ...d, speakNote: e.target.value }))} />
            </div>
          )}

          <div className="flex items-center justify-between gap-2 pt-1">
            <button type="button" disabled={step === 0} onClick={() => { setStep(step - 1); setTimerKey((k) => k + 1); }} className="rounded-xl bg-gray-100 px-4 py-2.5 text-sm font-medium disabled:opacity-40 dark:bg-slate-800">Önceki</button>
            {step < 5 ? (
              <button type="button" onClick={() => { markDone(step); setStep(step + 1); setTimerKey((k) => k + 1); }} className="flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#4C6FFF] to-[#7B5CFA] px-4 py-2.5 text-sm font-bold text-white"><Check className="h-4 w-4" /> Adımı bitir, sonrakine geç</button>
            ) : (
              <button type="button" onClick={finish} className="flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white"><Check className="h-4 w-4" /> {sess.completed ? 'Özeti gör' : 'Çalışmayı bitir'}</button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
