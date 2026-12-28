'use client';

// Ana sayfadaki "News in Lexis" bölümü: seçili arayüz dilinde son 3 haber.
import Link from 'next/link';
import { useLocale, type Locale } from '@/lib/i18n';
import { CAT_ORDER, NEWS_STRINGS, formatDate, type NewsSummary } from '@/lib/news';

export function NewsTeaser({ items }: { items: Partial<Record<Locale, NewsSummary[]>> }) {
  const { locale } = useLocale();
  const s = NEWS_STRINGS[locale];
  const list = (items[locale] ?? []).filter((n) => n.available).slice(0, 3);
  if (!list.length) return null;

  return (
    <section id="news" className="py-20">
      <div className="mx-auto max-w-6xl px-5">
        <div className="text-center">
          <h2 className="display text-3xl font-bold tracking-tight text-white sm:text-4xl">News in Lexis</h2>
          <p className="mt-3 text-lg text-white/60">{s.tagline}</p>
        </div>
        <ul className="mt-10 grid gap-4 md:grid-cols-3">
          {list.map((n) => (
            <li key={n.slug}>
              <Link
                href={`/news/${n.slug}?lang=${locale}&level=1`}
                className="flex h-full flex-col rounded-3xl border border-white/10 bg-white/[0.04] p-6 transition-colors hover:border-[var(--brand-400)] hover:bg-white/[0.07]"
              >
                <p className="text-xs font-semibold uppercase tracking-wide text-white/45">
                  {s.cats[CAT_ORDER.indexOf(n.category)]} · {formatDate(n.publish_date, locale)}
                </p>
                <div dir={locale === 'ar' ? 'rtl' : 'ltr'}>
                  <h3 className="display mt-2 text-lg font-bold text-white">{n.title}</h3>
                  <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-white/60">{n.excerpt}</p>
                </div>
                <span className="mt-auto pt-4 text-sm font-bold text-[var(--brand-400)]">{s.read} →</span>
              </Link>
            </li>
          ))}
        </ul>
        <div className="mt-8 text-center">
          <Link href="/news" className="inline-block rounded-full bg-gradient-to-r from-[#4c6fff] to-[#7b5cfa] px-6 py-3 text-sm font-bold text-white">
            News in Lexis →
          </Link>
        </div>
      </div>
    </section>
  );
}
