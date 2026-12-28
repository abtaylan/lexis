'use client';

import { useState } from 'react';
import { Languages, Square, Volume2 } from 'lucide-react';
import Link from 'next/link';
import { useLocale, type Locale } from '@/lib/i18n';
import {
  CAT_ORDER, NEWS_EXTRA, NEWS_LANGS, NEWS_LEVELS, NEWS_STRINGS, formatDate, translateUrl,
  type NewsArticle, type NewsLevel, type NewsSummary,
} from '@/lib/news';
import { NewsLangSelect } from './NewsLangSelect';
import { NewsShell } from './NewsShell';
import { NewsQuiz } from './NewsQuiz';
import { buildQuiz } from '@/lib/newsQuiz';
import { useReadAloud } from './useReadAloud';

const clock = (sec: number) => `${Math.floor(sec / 60)}:${String(Math.round(sec) % 60).padStart(2, '0')}`;

export function NewsReader({ article, initialLevel, related }: { article: NewsArticle; initialLevel: NewsLevel; related: NewsSummary[] }) {
  const { locale } = useLocale();
  const s = NEWS_STRINGS[locale];
  const lang: Locale = article.lang;
  const [level, setLevel] = useState<NewsLevel>(initialLevel);
  const body = article.levels[level];
  const rtl = lang === 'ar';

  // Seslendirme: başlık + paragraflar. Seviye yükseldikçe hız artar.
  const speech = useReadAloud(
    body ? [article.title ?? '', ...body.text] : [],
    lang,
    NEWS_LANGS.find((l) => l.code === lang)!.speech,
    { '1': 0.75, '2': 0.88, '3': 1 }[level],
  );
  const words = (block: number) => speech.tokens[block]?.map((t) =>
    speech.spoken?.block === block && speech.spoken.at === t.at
      ? <mark key={t.at} className="rounded-sm bg-[#FFE45C] text-[#14286E] shadow-[0_0_0_2px_#FFE45C]">{t.text}</mark>
      : <span key={t.at}>{t.text}</span>,
  );

  const changeLevel = (lv: NewsLevel) => {
    setLevel(lv);
    window.history.replaceState(null, '', `?lang=${lang}&level=${lv}`);
  };

  return (
    <NewsShell backHref={`/news?lang=${lang}&level=${level}`}>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex gap-2" role="group" aria-label={s.level}>
          {NEWS_LEVELS.map((lv, i) => (
            <button
              key={lv}
              type="button"
              onClick={() => changeLevel(lv)}
              aria-pressed={lv === level}
              title={s.levelHint[i]}
              className={`rounded-2xl border px-4 py-2 text-sm font-bold transition-colors ${
                lv === level ? 'border-transparent bg-[#FFC83D] text-[#14286E]' : 'border-white/15 text-white/80 hover:bg-white/10'
              }`}
            >
              {s.level} {lv}
            </button>
          ))}
        </div>
        <NewsLangSelect value={lang} href={(l) => `/news/${article.slug}?lang=${l}&level=${level}`} />
      </div>

      <article className="mt-6 rounded-3xl border border-white/10 bg-white/[0.04] p-6 text-white sm:p-10">
        <p className="text-xs font-semibold uppercase tracking-wide text-white/45">
          {s.cats[CAT_ORDER.indexOf(article.category)]} · {formatDate(article.publish_date, locale)}
        </p>

        {!article.available || !body ? (
          <p className="mt-6 text-white/70">{s.soon}</p>
        ) : (
          <>
            <div dir={rtl ? 'rtl' : 'ltr'} lang={lang}>
              <h1 className="display mt-3 text-2xl font-bold leading-snug sm:text-3xl">{words(0)}</h1>
            </div>

            <div className="mt-5 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={speech.toggle}
                className="flex items-center gap-2 rounded-full bg-[var(--brand-500)] px-4 py-2 text-sm font-bold text-white hover:bg-[var(--brand-600)]"
              >
                {speech.playing ? <Square className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                {speech.playing ? s.stop : s.listen}
              </button>
              <a
                href={translateUrl(lang, locale, [article.title, ...body.text].join('\n\n'))}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 rounded-full border border-white/20 px-4 py-2 text-sm font-bold text-white/90 hover:bg-white/10"
              >
                <Languages className="h-4 w-4" />
                {s.translate}
              </a>
            </div>

            {(speech.playing || speech.progress > 0) && (
              <div dir="ltr" className="sticky top-24 z-10 mt-4 flex items-center gap-3 rounded-full border border-white/10 bg-[#0d1638] px-4 py-2 text-xs font-semibold tabular-nums text-white/70">
                <span>{clock(speech.elapsed)}</span>
                <div
                  role="progressbar"
                  aria-label={s.listen}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={Math.round(speech.progress * 100)}
                  className="h-2 flex-1 overflow-hidden rounded-full bg-white/10"
                >
                  <div className="h-full rounded-full bg-[#FFE45C] transition-[width] duration-200" style={{ width: `${speech.progress * 100}%` }} />
                </div>
                <span>{clock(speech.duration)}</span>
              </div>
            )}

            <div dir={rtl ? 'rtl' : 'ltr'} lang={lang} className="mt-6 space-y-4 text-lg leading-relaxed text-white/90">
              {body.text.map((p, i) => <p key={i}>{words(i + 1)}</p>)}
            </div>

            {body.words.length > 0 && (
              <section className="mt-8 rounded-2xl bg-[#4c6fff]/15 p-5">
                <h2 className="text-sm font-bold text-[#9db3ff]">{s.words}</h2>
                <dl dir={rtl ? 'rtl' : 'ltr'} lang={lang} className="mt-3 space-y-2">
                  {body.words.map((w) => (
                    <div key={w.w}>
                      <dt className="inline font-bold">{w.w}</dt>
                      <dd className="inline text-white/70"> — {w.d}</dd>
                    </div>
                  ))}
                </dl>
              </section>
            )}

            {body.q && (
              <section className="mt-4 rounded-2xl border border-dashed border-white/20 p-5">
                <h2 className="text-sm font-bold text-white/60">{s.question}</h2>
                <p dir={rtl ? 'rtl' : 'ltr'} lang={lang} className="mt-2 font-semibold">{body.q}</p>
              </section>
            )}
          </>
        )}

        {article.available && body && (
          <NewsQuiz
            key={`${lang}-${level}`}
            lang={lang}
            locale={locale}
            questions={buildQuiz(article.slug, lang, article.title ?? '', body, related)}
          />
        )}

        {article.sources && <p className="mt-8 text-xs text-white/45">{s.sources}: {article.sources}</p>}
      </article>

      {related.length > 0 && (
        <section className="mt-10">
          <h2 className="display text-xl font-bold text-white">{NEWS_EXTRA[locale].more}</h2>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2">
            {related.map((n) => (
              <li key={n.slug}>
                <Link
                  href={`/news/${n.slug}?lang=${lang}&level=${level}`}
                  className="block h-full rounded-2xl border border-white/10 bg-white/[0.04] p-4 transition-colors hover:border-[var(--brand-400)]"
                >
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-white/45">
                    {s.cats[CAT_ORDER.indexOf(n.category)]} · {formatDate(n.publish_date, locale)}
                  </p>
                  <p dir={rtl && n.available ? 'rtl' : 'ltr'} lang={lang} className="mt-1.5 text-sm font-bold text-white">
                    {n.available ? n.title : s.soon}
                  </p>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </NewsShell>
  );
}
