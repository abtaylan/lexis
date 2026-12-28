'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Search } from 'lucide-react';
import { useLocale, type Locale } from '@/lib/i18n';
import { CAT_ORDER, NEWS_EXTRA, NEWS_LEVELS, NEWS_STRINGS, formatDate, formatMonth,
  type NewsCategory, type NewsFacets, type NewsLevel, type NewsSummary,
 } from '@/lib/news';
import { NewsLangSelect } from './NewsLangSelect';
import { NewsShell } from './NewsShell';

export function NewsList({ lang, level, page, cat, month, search, facets, items, hasMore }: {
  lang: Locale; level: NewsLevel; page: number; cat: NewsCategory | null; month: string | null; search: string;
  facets: NewsFacets | null; items: NewsSummary[] | null; hasMore: boolean;
}) {
  const router = useRouter();
  const { locale } = useLocale();
  const s = NEWS_STRINGS[locale];
  const extra = NEWS_EXTRA[locale];
  const url = (l: Locale, lv: NewsLevel, p = 1, c: NewsCategory | null = cat, m: string | null = month, find = search) => {
    const params = new URLSearchParams({ lang: l, level: lv });
    if (c) params.set('cat', c);
    if (m) params.set('month', m);
    if (find) params.set('q', find);
    if (p > 1) params.set('page', String(p));
    return `/news?${params}`;
  };
  // Aynı güne ait haberler tek başlık altında (arşiv görünümü).
  const days = (items ?? []).reduce<{ date: string; list: NewsSummary[] }[]>((acc, n) => {
    const last = acc[acc.length - 1];
    if (last?.date === n.publish_date) last.list.push(n);
    else acc.push({ date: n.publish_date, list: [n] });
    return acc;
  }, []);

  return (
    <NewsShell backHref="/">
      <h1 className="display text-4xl font-bold tracking-tight text-white sm:text-5xl">News in Lexis</h1>
      <p className="mt-3 text-white/60">{s.tagline}</p>

      <div className="mt-7 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap gap-2" role="group" aria-label={s.level}>
          {NEWS_LEVELS.map((lv, i) => (
            <Link
              key={lv}
              href={url(lang, lv)}
              scroll={false}
              aria-current={lv === level ? 'true' : undefined}
              className={`rounded-2xl border px-4 py-2 text-sm font-bold transition-colors ${
                lv === level ? 'border-transparent bg-[#FFC83D] text-[#14286E]' : 'border-white/15 text-white/80 hover:bg-white/10'
              }`}
            >
              {s.level} {lv}
              <span className="ml-1.5 font-normal opacity-70">{s.levelHint[i]}</span>
            </Link>
          ))}
        </div>
        <NewsLangSelect value={lang} href={(l) => url(l, level)} />
      </div>

      <nav className="mt-5 grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-6">
        {[null, ...CAT_ORDER].map((c) => (
          <Link
            key={c ?? 'all'}
            href={url(lang, level, 1, c)}
            scroll={false}
            aria-current={c === cat ? 'true' : undefined}
            className={`flex items-center justify-center rounded-full border px-2 py-1.5 text-center text-xs font-semibold transition-colors ${
              c === cat ? 'border-transparent bg-white text-[#14286E]' : 'border-white/15 text-white/70 hover:bg-white/10'
            }`}
          >
            {c ? s.cats[CAT_ORDER.indexOf(c)] : s.all}
            {c && facets && <span className="ml-1 opacity-60">{facets.categories[c] ?? 0}</span>}
          </Link>
        ))}
      </nav>

      <div className="mt-5 flex flex-wrap gap-3">
        <form
          role="search"
          className="flex min-w-[220px] flex-1 items-center gap-2 rounded-xl border border-white/15 bg-[#121b3d] px-3"
          onSubmit={(e) => {
            e.preventDefault();
            const find = String(new FormData(e.currentTarget).get('q') ?? '').trim();
            router.push(url(lang, level, 1, cat, month, find), { scroll: false });
          }}
        >
          <Search className="h-4 w-4 text-white/50" />
          <input
            key={search}
            name="q"
            type="search"
            defaultValue={search}
            maxLength={60}
            placeholder={extra.search}
            aria-label={extra.search}
            className="w-full bg-transparent py-2 text-sm text-white outline-none placeholder:text-white/40"
          />
        </form>
        {facets && facets.months.length > 0 && (
          <select
            value={month ?? ''}
            aria-label={extra.dates}
            onChange={(e) => router.push(url(lang, level, 1, cat, e.target.value || null), { scroll: false })}
            className="rounded-xl border border-white/15 bg-[#121b3d] px-3 py-2 text-sm font-semibold text-white"
          >
            <option value="">{extra.dates}</option>
            {facets.months.map((m) => (
              <option key={m.month} value={m.month}>{formatMonth(m.month, locale)} ({m.count})</option>
            ))}
          </select>
        )}
      </div>

      {items === null ? (
        <p className="mt-10 text-white/60">{s.error}</p>
      ) : items.length === 0 ? (
        <p className="mt-10 text-white/60">{s.empty}</p>
      ) : (
        days.map((day) => (
          <section key={day.date} className="mt-8">
            <h2 className="text-sm font-bold text-white/55">{formatDate(day.date, locale)}</h2>
            <ul className="mt-3 space-y-4">
              {day.list.map((n) => (
                <li key={n.slug}>
                  <Link
                    href={`/news/${n.slug}?lang=${lang}&level=${level}`}
                    className="block rounded-3xl border border-white/10 bg-white/[0.04] p-6 transition-colors hover:border-[var(--brand-400)] hover:bg-white/[0.07]"
                  >
                    <p className="text-xs font-semibold uppercase tracking-wide text-white/45">
                      {s.cats[CAT_ORDER.indexOf(n.category)]}
                    </p>
                    <div dir={lang === 'ar' && n.available ? 'rtl' : 'ltr'} lang={lang}>
                      <h3 className="display mt-2 text-xl font-bold text-white">{n.available ? n.title : s.soon}</h3>
                      {n.excerpt && <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-white/60">{n.excerpt}</p>}
                    </div>
                    <span className="mt-3 inline-block text-sm font-bold text-[var(--brand-400)]">{s.read} →</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))
      )}

      {(page > 1 || hasMore) && (
        <div className="mt-8 flex justify-between text-sm font-semibold">
          {page > 1 ? <Link className="text-white/80 hover:text-white" href={url(lang, level, page - 1)}>← {s.newer}</Link> : <span />}
          {hasMore && <Link className="text-white/80 hover:text-white" href={url(lang, level, page + 1)}>{s.older} →</Link>}
        </div>
      )}
    </NewsShell>
  );
}
