'use client';

// web/src/app/(app)/digital-book/page.tsx — Dijital Kitap ana ekranı: seri vitrini.
// Seri -> sezonlar (/digital-book/[series]) -> bölümler (/digital-book/[series]/[season])
// -> okuyucu (/digital-book/[series]/[season]/[episode]). Her adım ayrı adres olduğundan
// alttaki Geri / Ana Menü çubuğu doğal çalışır.
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { BookOpen, Loader2, Sparkles } from 'lucide-react';
import { useLocale } from '@/lib/i18n';
import { Mascot } from '@/components/Mascot';
import { SERIES, bookT, fetchBooks, fetchChapterIndex, useReadSet, lang2 } from '@/lib/bookApi';

export default function DigitalBookHome() {
  const { locale } = useLocale();
  const s = bookT(locale);
  const lg = lang2(locale);
  const books = useQuery({ queryKey: ['books-all'], queryFn: fetchBooks });
  const index = useQuery({ queryKey: ['book-chapter-index'], queryFn: fetchChapterIndex });
  const read = useReadSet();

  const all = books.data ?? [];
  const chapterCount = (series: string) => {
    const ids = new Set(all.filter((b) => b.series === series).map((b) => b.id));
    return (index.data ?? []).filter((c) => ids.has(c.book_id)).length;
  };
  const readCount = (series: string) => [...read].filter((k) => k.startsWith(series + ':')).length;

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-10">
      <div className="flex items-center gap-3">
        <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-sky-500 to-violet-500 flex items-center justify-center text-white shadow-md"><BookOpen size={22} /></div>
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900 dark:text-white">{s.title}</h1>
          <p className="text-sm text-gray-500 dark:text-slate-400">{s.subtitle}</p>
        </div>
      </div>

      {books.isLoading && <div className="flex items-center gap-2 text-sm text-gray-400"><Loader2 className="animate-spin" size={16} /> {s.loading}</div>}
      {books.isError && <p className="text-sm text-red-500">{s.error}</p>}

      <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
        {SERIES.map((sr) => {
          const available = all.some((b) => b.series === sr.slug);
          const total = chapterCount(sr.slug);
          const done = Math.min(readCount(sr.slug), total);
          const pct = total ? Math.round((done / total) * 100) : 0;
          const card = (
            <div className={`relative overflow-hidden rounded-3xl bg-gradient-to-br ${sr.gradient} p-4 text-white shadow-lg min-h-[190px] h-full flex flex-col justify-between ${available ? 'hover:scale-[1.015] transition-transform' : 'opacity-90'}`}>
              <div className="absolute -right-8 -top-8 w-40 h-40 rounded-full bg-white/10" />
              <div className="absolute -left-10 -bottom-12 w-44 h-44 rounded-full bg-black/10" />
              {sr.mascot && (
                <div className="absolute right-2 bottom-2 flex -space-x-4 opacity-95">
                  <Mascot who="lexo" pose="merhaba" size={64} />
                  <Mascot who="lexa" pose="mutlu" size={64} />
                </div>
              )}
              {!sr.mascot && sr.cover && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={sr.cover}
                  alt={sr.title[lg]}
                  className="absolute right-4 bottom-4 w-[84px] rounded-lg shadow-xl ring-1 ring-white/30 rotate-3"
                  style={{ aspectRatio: '360 / 520' }}
                />
              )}
              {!sr.mascot && !sr.cover && <Sparkles className="absolute right-5 bottom-5 opacity-30" size={72} />}
              <div className={`relative ${!sr.mascot && sr.cover ? 'pr-24' : ''}`}>
                {!available && <span className="inline-block rounded-full bg-white/25 px-3 py-0.5 text-xs font-bold mb-2">{s.soon}</span>}
                <h2 className="text-lg font-extrabold leading-tight line-clamp-3">{sr.title[lg]}</h2>
                <p className="text-xs text-white/90 mt-1 max-w-[16rem] line-clamp-2">{sr.tagline[lg]}</p>
              </div>
              {available && (
                <div className="relative mt-4 max-w-[14rem]">
                  <div className="flex justify-between text-xs font-semibold text-white/90 mb-1">
                    <span>{total} {s.chapters}</span><span>{done}/{total} {s.read}</span>
                  </div>
                  <div className="h-2 rounded-full bg-white/25 overflow-hidden"><div className="h-full rounded-full bg-white" style={{ width: `${pct}%` }} /></div>
                </div>
              )}
            </div>
          );
          return available ? (
            <Link key={sr.slug} href={`/digital-book/${sr.slug}`} className="block h-full">{card}</Link>
          ) : (
            <div key={sr.slug}>{card}</div>
          );
        })}
      </div>
    </div>
  );
}
