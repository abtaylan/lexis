'use client';

// Geçmiş Makaleler (Aralık 2026) — TASLAK: arama (başlık/kelime/hafta no), tarih aralığı, seviye ve konu filtresi.
// Alt Geri / Ana Menü çubuğu layout'tan gelir. TODO: backend /articles?query=&from=&to=&level=&topic=
import { useMemo, useState } from 'react';
import Link from 'next/link';
import { Search } from 'lucide-react';
import { useLocale } from '@/lib/i18n';
import { ARTICLE_LEVELS, ARTICLES_COMING_SOON, SAMPLE_ARCHIVE } from '@/lib/weeklyArticle';

const TOPICS = ['Hepsi', 'Gazze & Filistin', 'Afrika', 'Sömürgecilik', 'Dünyadan Hikâyeler'];

export default function ArticleArchivePage() {
  const { locale } = useLocale();
  const [q, setQ] = useState('');
  const [topic, setTopic] = useState('Hepsi');
  const [level, setLevel] = useState<string>('B1');
  const rows = useMemo(() => SAMPLE_ARCHIVE.filter((r) => {
    const s = q.trim().toLowerCase();
    const okQ = !s || r.title.toLowerCase().includes(s) || String(r.week).includes(s) || r.date.toLowerCase().includes(s);
    return okQ && (topic === 'Hepsi' || r.topic === topic);
  }), [q, topic]);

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
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Başlık, kelime veya numara ara… (örn. Gaza, hafta 49)" className="w-full bg-transparent text-sm outline-none" />
          </div>
          <input type="date" aria-label="Başlangıç tarihi" className="flex-1 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent px-3 py-2 text-sm" />
          <input type="date" aria-label="Bitiş tarihi" className="flex-1 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent px-3 py-2 text-sm" />
        </div>
        <div className="flex flex-wrap items-center gap-2"><span className="text-xs font-extrabold text-slate-500">SEVİYE</span>
          {['Tümü', ...ARTICLE_LEVELS].map((l) => <button key={l} type="button" onClick={() => setLevel(l)} className={chip(level === l)}>{l}</button>)}
        </div>
        <div className="flex flex-wrap items-center gap-2"><span className="text-xs font-extrabold text-slate-500">KONU</span>
          {TOPICS.map((t) => <button key={t} type="button" onClick={() => setTopic(t)} className={chip(topic === t)}>{t}</button>)}
        </div>
      </div>
      <p className="text-sm text-slate-500">{rows.length} makale</p>
      <div className="space-y-2.5">
        {rows.map((r) => (
          <Link key={r.slug} href="/articles" className="flex flex-wrap items-center gap-3 rounded-2xl border border-gray-100 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm">
            <div className="w-20 shrink-0"><div className="text-xs font-extrabold text-slate-500">Hafta {r.week}</div><div className="text-xs text-slate-500">{r.date}</div></div>
            <div className="flex-1 min-w-[180px]">
              <div className="font-extrabold text-slate-900 dark:text-white">{r.title}</div>
              <div className="mt-1 flex gap-1">{ARTICLE_LEVELS.map((l) => <span key={l} className={`rounded px-1.5 text-[11px] font-extrabold ${l === level ? 'bg-blue-600 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-500'}`}>{l}</span>)}</div>
            </div>
            <span className={`text-xs font-extrabold ${r.read ? 'text-green-600' : 'text-slate-400'}`}>{r.read ? '✓ Okudun' : 'Okunmadı'}</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
