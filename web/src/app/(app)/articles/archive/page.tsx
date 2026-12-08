'use client';

// Geçmiş Makaleler (Aralık 2026) — arama (başlık/kelime/hafta no/tarih), tarih aralığı, konu filtresi.
// Veri: GET /articles?q=&date_from=&date_to=&topic=. Alt Geri / Ana Menü çubuğu layout'tan gelir.
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Search } from 'lucide-react';
import { useLocale } from '@/lib/i18n';
import { articlesApi } from '@/lib/api';
import { ARTICLE_TOPICS, ARTICLES_COMING_SOON, formatArticleDate, type ArticleListItem } from '@/lib/weeklyArticle';

export default function ArticleArchivePage() {
  const { locale } = useLocale();
  const [q, setQ] = useState('');
  const [topic, setTopic] = useState('Hepsi');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [rows, setRows] = useState<ArticleListItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (locale !== 'tr') return;
    const t = setTimeout(async () => {
      setLoading(true);
      try {
        const r = await articlesApi.archive({ q: q || undefined, date_from: from || undefined, date_to: to || undefined, topic: topic === 'Hepsi' ? undefined : topic });
        setRows(r.items);
      } catch { setRows([]); }
      setLoading(false);
    }, 250);
    return () => clearTimeout(t);
  }, [q, topic, from, to, locale]);

  if (locale !== 'tr') {
    return <div className="max-w-xl mx-auto p-8 text-center text-sm text-slate-500">{ARTICLES_COMING_SOON[locale] ?? ARTICLES_COMING_SOON.en}</div>;
  }
  const chip = (on: boolean) => `rounded-full px-3 py-1 text-xs font-bold border ${on ? 'bg-blue-600 border-blue-600 text-white' : 'border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300'}`;
  return (
    <div className="max-w-3xl mx-auto p-4 md:p-6 space-y-4">
      <div>
        <h1 className="text-xl font-bold text-slate-900 dark:text-white">Geçmiş Makaleler</h1>
        <p className="text-sm text-slate-500">Tarihe, başlığa veya kelimeye göre ara; istediğin seviyede oku</p>
      </div>
      <div className="rounded-2xl border border-gray-100 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3 shadow-sm">
        <div className="flex flex-wrap gap-2">
          <div className="flex flex-[2_1_240px] items-center gap-2 rounded-xl border border-slate-300 dark:border-slate-700 px-3 py-2">
            <Search className="h-4 w-4 text-slate-400" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Başlık, kelime, hafta no veya tarih ara… (örn. Gaza, 49, 2026-12)" className="w-full bg-transparent text-sm outline-none" />
          </div>
          <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} aria-label="Başlangıç tarihi" className="flex-1 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent px-3 py-2 text-sm" />
          <input type="date" value={to} onChange={(e) => setTo(e.target.value)} aria-label="Bitiş tarihi" className="flex-1 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent px-3 py-2 text-sm" />
        </div>
        <div className="flex flex-wrap items-center gap-2"><span className="text-xs font-extrabold text-slate-500">KONU</span>
          {ARTICLE_TOPICS.map((t) => <button key={t} type="button" onClick={() => setTopic(t)} className={chip(topic === t)}>{t}</button>)}
        </div>
      </div>
      <p className="text-sm text-slate-500">{loading ? 'Aranıyor…' : `${rows.length} makale`}</p>
      <div className="space-y-2.5">
        {rows.map((r) => (
          <Link key={r.slug} href={`/articles?slug=${r.slug}`} className="flex flex-wrap items-center gap-3 rounded-2xl border border-gray-100 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm">
            <div className="w-24 shrink-0"><div className="text-xs font-extrabold text-slate-500">Hafta {r.week_no}</div><div className="text-xs text-slate-500">{formatArticleDate(r.publish_date)}</div></div>
            <div className="flex-1 min-w-[180px]">
              <div className="font-extrabold text-slate-900 dark:text-white">{r.title}</div>
              <div className="text-xs text-slate-500">{r.title_tr} · {r.topic}</div>
            </div>
            <span className={`text-xs font-extrabold ${r.read ? 'text-green-600' : 'text-slate-400'}`}>{r.read ? '✓ Okudun' : 'Okunmadı'}</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
