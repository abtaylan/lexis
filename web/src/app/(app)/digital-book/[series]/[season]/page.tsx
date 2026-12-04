'use client';

// web/src/app/(app)/digital-book/[series]/[season]/page.tsx — bir sezonun bölüm listesi.
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { Check, Headphones, Loader2 } from 'lucide-react';
import { useLocale } from '@/lib/i18n';
import { Scene } from '@/components/BookScene';
import { SERIES, bookT, fetchBook, fetchChapters, useReadSet, lang2, levelClass, readKey } from '@/lib/bookApi';

export default function SeasonPage() {
  const { series, season } = useParams<{ series: string; season: string }>();
  const seasonNo = Number(season);
  const { locale } = useLocale();
  const s = bookT(locale);
  const lg = lang2(locale);
  const meta = SERIES.find((x) => x.slug === series);
  const book = useQuery({ queryKey: ['book', series, seasonNo], queryFn: () => fetchBook(series, seasonNo) });
  const chapters = useQuery({
    queryKey: ['book-chapters', book.data?.id],
    queryFn: () => fetchChapters(book.data!.id),
    enabled: !!book.data,
  });
  const read = useReadSet();

  const rows = chapters.data ?? [];
  const done = rows.filter((c) => read.has(readKey(series, seasonNo, c.episode))).length;

  return (
    <div className="max-w-2xl mx-auto space-y-5 pb-10">
      <div className={`relative overflow-hidden rounded-3xl bg-gradient-to-br ${meta?.gradient ?? 'from-sky-500 to-violet-500'} p-5 text-white shadow-lg`}>
        {series === 'kutsal-yolculuk' && (
          <div className="absolute inset-y-0 right-0 w-1/2 opacity-90 [mask-image:linear-gradient(to_right,transparent,black_45%)]" aria-hidden="true">
            <Scene series={series} season={seasonNo} episode={1} className="w-full h-full" />
          </div>
        )}
        <div className="relative text-xs font-bold uppercase tracking-wider text-white/80">{meta?.title[lg]}</div>
        <div className="flex items-center justify-between mt-1">
          <h1 className="text-2xl font-extrabold">{s.season} {seasonNo}</h1>
          {book.data && <span className="rounded-full bg-white/25 px-3 py-0.5 text-xs font-bold">{book.data.level}</span>}
        </div>
        {rows.length > 0 && (
          <div className="mt-3">
            <div className="flex justify-between text-xs font-semibold text-white/90 mb-1"><span>{rows.length} {s.chapters}</span><span>{done}/{rows.length} {s.read}</span></div>
            <div className="h-2 rounded-full bg-white/25 overflow-hidden"><div className="h-full rounded-full bg-white" style={{ width: `${Math.round((done / rows.length) * 100)}%` }} /></div>
          </div>
        )}
      </div>

      {(book.isLoading || chapters.isLoading) && <div className="flex items-center gap-2 text-sm text-gray-400"><Loader2 className="animate-spin" size={16} /> {s.loading}</div>}
      {(book.isError || chapters.isError) && <p className="text-sm text-red-500">{s.error}</p>}
      {book.isSuccess && !book.data && <p className="text-sm text-gray-500">{s.noChapters}</p>}

      <div className="space-y-2.5">
        {rows.map((c) => {
          const isRead = read.has(readKey(series, seasonNo, c.episode));
          return (
            <Link key={c.id} href={`/digital-book/${series}/${seasonNo}/${c.episode}`}
              className="flex items-center gap-3 rounded-2xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-3.5 shadow-sm hover:shadow-md hover:border-blue-300 dark:hover:border-blue-600 transition">
              {series === 'kutsal-yolculuk' ? (
                <span className="relative w-14 h-14 shrink-0 rounded-xl overflow-hidden ring-1 ring-black/10">
                  <Scene series={series} season={seasonNo} episode={c.episode} className="w-full h-full" />
                  <span className={`absolute left-1 top-1 w-5 h-5 rounded-full flex items-center justify-center text-[11px] font-bold ${isRead ? 'bg-emerald-500 text-white' : 'bg-black/55 text-white'}`}>
                    {isRead ? <Check size={12} /> : c.episode}
                  </span>
                </span>
              ) : (
                <span className={`w-9 h-9 shrink-0 rounded-full flex items-center justify-center text-sm font-bold ${isRead ? 'bg-emerald-500 text-white' : 'bg-gradient-to-br from-sky-500 to-violet-500 text-white'}`}>
                  {isRead ? <Check size={18} /> : c.episode}
                </span>
              )}
              <span className="flex-1 min-w-0">
                <span className="block font-semibold text-gray-800 dark:text-slate-100 truncate">{c.title}</span>
                {lg === 'tr' && c.title_tr && <span className="block text-xs text-gray-400 truncate">{c.title_tr}</span>}
                <span className="flex items-center gap-2 mt-0.5 text-xs text-gray-400">
                  {c.audio_duration_ms ? <span className="flex items-center gap-1"><Headphones size={12} /> {Math.max(1, Math.round(c.audio_duration_ms / 60000))} {s.min}</span> : null}
                  <span className={`rounded-full px-2 py-px text-[10px] font-bold ${levelClass(c.level)}`}>{c.level}</span>
                </span>
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
