'use client';

// Herkese açık makale sayfası (Aralık 2026) — paylaşılan bağlantıyı üye olmayanlar buradan okur.
// (app) grubunun DIŞINDA: giriş yönlendirmesi ve sol menü yok. Seviye seçilebilir, metnin ilk bölümü açık,
// kelime kaydı / quiz / geçmiş makaleler için "Ücretsiz üye ol" kartı. TASLAK — veri örnek makaleden gelir.
// TODO: generateMetadata (Open Graph: başlık, Lexo&Lexa görseli), gerçek QR, backend'den slug ile makale.
import { useState } from 'react';
import Link from 'next/link';
import { Mascot } from '@/components/Mascot';
import { ARTICLE_LEVELS, ARTICLE_LINE_COUNT, ARTICLES_SITE, SAMPLE_ARTICLE, articleLines, type ArticleLevel } from '@/lib/weeklyArticle';

const PUBLIC_LINES = 12; // üye olmayan için görünen satır sayısı (üst sınır)

export default function PublicArticlePage() {
  const [level, setLevel] = useState<ArticleLevel>('A2');
  const a = SAMPLE_ARTICLE;
  const lines = articleLines(level).slice(0, PUBLIC_LINES);
  return (
    <div className="min-h-screen bg-slate-50">
      <header className="flex items-center justify-between bg-white px-6 py-3 border-b border-slate-200">
        <div className="flex items-center gap-2"><span className="text-xl font-extrabold text-blue-600">Lexis</span><span className="text-sm text-slate-500">Haftalık Makale</span></div>
        <div className="flex gap-2">
          <Link href="/login" className="rounded-full border border-slate-300 px-4 py-2 text-sm font-bold text-slate-700">Giriş yap</Link>
          <Link href="/register" className="rounded-full bg-blue-600 px-4 py-2 text-sm font-extrabold text-white">Ücretsiz üye ol</Link>
        </div>
      </header>
      <main className="mx-auto max-w-2xl space-y-4 p-4 md:p-6">
        <div className="relative overflow-hidden rounded-2xl border border-blue-200 bg-gradient-to-br from-blue-50 to-blue-100 p-6 min-h-[160px]">
          <div className="relative max-w-sm">
            <div className="text-xs font-extrabold tracking-widest text-blue-600">HAFTALIK MAKALE · HAFTA {a.week}</div>
            <h1 className="mt-2 text-2xl font-extrabold text-slate-900">{a.title}</h1>
            <span className="mt-2 inline-block rounded-full bg-blue-600 px-3 py-1 text-xs font-extrabold text-white">{level}</span>
          </div>
          <div className="absolute right-3 bottom-0 flex items-end"><Mascot who="lexo" pose="merhaba" size={88} className="-mr-2" /><Mascot who="lexa" pose="mutlu" size={88} /></div>
        </div>
        <div>
          <p className="mb-1 text-xs text-slate-500">Seviyeni seç — metin buna göre değişir:</p>
          <div className="grid grid-cols-6 gap-1.5">
            {ARTICLE_LEVELS.map((l) => (
              <button key={l} type="button" onClick={() => setLevel(l)} className={`rounded-xl border px-1 py-2 text-center ${l === level ? 'bg-blue-600 border-blue-600 text-white' : 'bg-white border-slate-300 text-slate-600'}`}>
                <div className="text-sm font-extrabold">{l}</div><div className="text-[10px] opacity-80">{ARTICLE_LINE_COUNT[l]} satır</div>
              </button>
            ))}
          </div>
        </div>
        <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
          {lines.map((l, i) => (
            <div key={i} className="flex gap-3 border-b border-slate-100 py-2 last:border-0">
              <span className="w-7 shrink-0 pt-1 text-xs font-extrabold text-slate-400">{String(i + 1).padStart(2, '0')}</span>
              <p className="text-lg leading-relaxed text-slate-800">{l}</p>
            </div>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-4 rounded-2xl border border-blue-200 bg-gradient-to-br from-blue-50 to-blue-100 p-5">
          <div className="flex items-end"><Mascot who="lexo" pose="mutlu" size={64} className="-mr-1" /><Mascot who="lexa" pose="mutlu" size={64} /></div>
          <div className="flex-1 min-w-[220px]"><div className="font-extrabold text-slate-900">Metnin geri kalanını, kelime kaydını ve quizi aç</div><p className="text-sm text-slate-600">Ücretsiz üye ol: kendi seviyende oku, kelimeleri Kelimelerim’e ekle, 3 soruluk quizi çöz, geçmiş makalelere eriş.</p></div>
          <Link href="/register" className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-extrabold text-white">Ücretsiz başla</Link>
        </div>
        <div className="flex flex-wrap items-center gap-5 rounded-2xl bg-[#0F1F4D] p-5 text-white">
          <div className="h-24 w-24 shrink-0 rounded-xl bg-white text-center text-[10px] font-bold leading-[96px] text-slate-700">QR</div>
          <div className="flex-1 min-w-[200px]"><div className="text-lg font-extrabold">Lexis</div><div className="font-extrabold text-amber-300">{ARTICLES_SITE}</div><p className="text-xs text-indigo-200">QR kodu okut: App Store ve Google Play indirme sayfası. (TODO: gerçek QR)</p></div>
        </div>
        <p className="text-center text-xs text-slate-500">Bu sayfa herkese açıktır; kayıt gerekmez. Kaynaklar: {a.sources}.</p>
      </main>
    </div>
  );
}
