'use client';

// web/src/app/(app)/digital-book/[series]/page.tsx — bir serinin sezonları (hikâyelere göre gruplu).
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { Loader2 } from 'lucide-react';
import { useLocale } from '@/lib/i18n';
import { Scene } from '@/components/BookScene';
import { SERIES, bookT, fetchBooks, fetchChapterIndex, useReadSet, lang2, levelClass } from '@/lib/bookApi';

export default function SeriesPage() {
  const { series } = useParams<{ series: string }>();
  const { locale } = useLocale();
  const s = bookT(locale);
  const lg = lang2(locale);
  const meta = SERIES.find((x) => x.slug === series);
  const books = useQuery({ queryKey: ['books-all'], queryFn: fetchBooks });
  const index = useQuery({ queryKey: ['book-chapter-index'], queryFn: fetchChapterIndex });
  const read = useReadSet();

  const list = (books.data ?? []).filter((b) => b.series === series);
  const stories = [...new Set(list.map((b) => b.story_no ?? 1))].sort((a, b) => a - b);

  return (
    <div className="max-w-3xl mx-auto space-y-6 pb-10">
      <div className={`rounded-3xl bg-gradient-to-br ${meta?.gradient ?? 'from-sky-500 to-violet-500'} p-5 text-white shadow-lg`}>
        <h1 className="text-2xl font-extrabold">{meta?.title[lg] ?? series}</h1>
        <p className="text-sm text-white/90 mt-1">{meta?.tagline[lg]}</p>
      </div>

      {books.isLoading && <div className="flex items-center gap-2 text-sm text-gray-400"><Loader2 className="animate-spin" size={16} /> {s.loading}</div>}
      {books.isError && <p className="text-sm text-red-500">{s.error}</p>}

      {stories.map((st) => (
        <section key={st} className="space-y-3">
          <h2 className="text-xs font-bold uppercase tracking-wider text-gray-400">{s.story} {st}</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {list.filter((b) => (b.story_no ?? 1) === st).map((b) => {
              const total = (index.data ?? []).filter((c) => c.book_id === b.id).length;
              const done = [...read].filter((k) => k.startsWith(`${series}:${b.season}:`)).length;
              const firstTitle = (index.data ?? []).find((c) => c.book_id === b.id && c.episode === 1)?.title ?? '';
              const pct = total ? Math.round((Math.min(done, total) / total) * 100) : 0;
              return (
                <Link key={b.id} href={`/digital-book/${series}/${b.season}`}
                  className="group rounded-2xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-4 shadow-sm hover:shadow-md hover:border-blue-300 dark:hover:border-blue-600 transition">
                  <div className="-mx-4 -mt-4 mb-3 h-20 overflow-hidden rounded-t-2xl" aria-hidden="true">
                    <Scene series={series} season={b.season} episode={1} text={firstTitle} className="w-full h-full" />
                  </div>
                  <div className="flex items-start justify-between">
                    <span className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-br from-sky-500 to-violet-500">{b.season}</span>
                    <span className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${levelClass(b.level)}`}>{b.level}</span>
                  </div>
                  <div className="mt-2 text-sm font-bold text-gray-800 dark:text-slate-100">{s.season} {b.season}</div>
                  <div className="mt-3 h-1.5 rounded-full bg-gray-100 dark:bg-slate-700 overflow-hidden"><div className="h-full rounded-full bg-gradient-to-r from-sky-500 to-violet-500" style={{ width: `${pct}%` }} /></div>
                  <div className="mt-1 text-[11px] text-gray-400">{Math.min(done, total)}/{total} {s.read}</div>
                </Link>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}
