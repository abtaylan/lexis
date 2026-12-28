'use client';

import Link from 'next/link';
import { useLocale, type Locale } from '@/lib/i18n';
import { CAT_ORDER, NEWS_LEVELS, NEWS_STRINGS, formatDate, type NewsCategory, type NewsLevel, type NewsSummary } from '@/lib/news';
import { NewsLangSelect } from './NewsLangSelect';
import { NewsShell } from './NewsShell';

export function NewsList({ lang, level, page, cat, items, hasMore }: {
  lang: Locale; level: NewsLevel; page: number; cat: NewsCategory | null; items: NewsSummary[] | null; hasMore: boolean;
}) {
  const { locale } = useLocale();
  const s = NEWS_STRINGS[locale];
  const url = (l: Locale, lv: NewsLevel, p = 1, c: NewsCategory | null = cat) =>
    `/news?lang=${l}&level=${lv}${c ? `&cat=${c}` : ''}${p > 1 ? `&page=${p}` : ''}`;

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

      <nav className="mt-5 flex flex-wrap gap-2">
        {[null, ...CAT_ORDER].map((c) => (
          <Link
            key={c ?? 'all'}
            href={url(lang, level, 1, c)}
            scroll={false}
            aria-current={c === cat ? 'true' : undefined}
            className={`rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${
              c === cat ? 'border-transparent bg-white text-[#14286E]' : 'border-white/15 text-white/70 hover:bg-white/10'
            }`}
          >
            {c ? s.cats[CAT_ORDER.indexOf(c)] : s.all}
          </Link>
        ))}
      </nav>

      {items === null ? (
        <p className="mt-10 text-white/60">{s.error}</p>
      ) : items.length === 0 ? (
        <p className="mt-10 text-white/60">{s.empty}</p>
      ) : (
        <ul className="mt-8 space-y-4">
          {items.map((n) => (
            <li key={n.slug}>
              <Link
                href={`/news/${n.slug}?lang=${lang}&level=${level}`}
                className="block rounded-3xl border border-white/10 bg-white/[0.04] p-6 transition-colors hover:border-[var(--brand-400)] hover:bg-white/[0.07]"
              >
                <p className="text-xs font-semibold uppercase tracking-wide text-white/45">
                  {s.cats[CAT_ORDER.indexOf(n.category)]} · {formatDate(n.publish_date, locale)}
                </p>
                <div dir={lang === 'ar' && n.available ? 'rtl' : 'ltr'} lang={lang}>
                  <h2 className="display mt-2 text-xl font-bold text-white">{n.available ? n.title : s.soon}</h2>
                  {n.excerpt && <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-white/60">{n.excerpt}</p>}
                </div>
                <span className="mt-3 inline-block text-sm font-bold text-[var(--brand-400)]">{s.read} →</span>
              </Link>
            </li>
          ))}
        </ul>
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
