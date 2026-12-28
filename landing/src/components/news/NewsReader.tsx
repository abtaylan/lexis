'use client';

import { useEffect, useState } from 'react';
import { Languages, Square, Volume2 } from 'lucide-react';
import { useLocale, type Locale } from '@/lib/i18n';
import {
  CAT_ORDER, NEWS_LANGS, NEWS_LEVELS, NEWS_STRINGS, formatDate, translateUrl,
  type NewsArticle, type NewsLevel,
} from '@/lib/news';
import { NewsLangSelect } from './NewsLangSelect';
import { NewsShell } from './NewsShell';

export function NewsReader({ article, initialLevel }: { article: NewsArticle; initialLevel: NewsLevel }) {
  const { locale } = useLocale();
  const s = NEWS_STRINGS[locale];
  const lang: Locale = article.lang;
  const [level, setLevel] = useState<NewsLevel>(initialLevel);
  const [speaking, setSpeaking] = useState(false);
  const body = article.levels[level];
  const rtl = lang === 'ar';

  // Sayfadan çıkınca veya dil/seviye değişince sesi kes.
  useEffect(() => () => { window.speechSynthesis?.cancel(); setSpeaking(false); }, [lang, level]);

  const changeLevel = (lv: NewsLevel) => {
    setLevel(lv);
    window.history.replaceState(null, '', `?lang=${lang}&level=${lv}`);
  };

  // Seslendirme tarayıcının kendi sesleriyle (ücretsiz). Seviye yükseldikçe hız artar.
  const toggleSpeech = () => {
    const synth = window.speechSynthesis;
    if (!synth || !body) return;
    if (speaking) { synth.cancel(); setSpeaking(false); return; }
    synth.cancel();
    const code = NEWS_LANGS.find((l) => l.code === lang)!.speech;
    const parts = [article.title ?? '', ...body.text];
    parts.forEach((text, i) => {
      const u = new SpeechSynthesisUtterance(text);
      u.lang = code;
      u.rate = { '1': 0.75, '2': 0.88, '3': 1 }[level];
      if (i === parts.length - 1) u.onend = u.onerror = () => setSpeaking(false);
      synth.speak(u);
    });
    setSpeaking(true);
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
              <h1 className="display mt-3 text-2xl font-bold leading-snug sm:text-3xl">{article.title}</h1>
            </div>

            <div className="mt-5 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={toggleSpeech}
                className="flex items-center gap-2 rounded-full bg-[var(--brand-500)] px-4 py-2 text-sm font-bold text-white hover:bg-[var(--brand-600)]"
              >
                {speaking ? <Square className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                {speaking ? s.stop : s.listen}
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

            <div dir={rtl ? 'rtl' : 'ltr'} lang={lang} className="mt-6 space-y-4 text-lg leading-relaxed text-white/90">
              {body.text.map((p, i) => <p key={i}>{p}</p>)}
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

        {article.sources && <p className="mt-8 text-xs text-white/45">{s.sources}: {article.sources}</p>}
      </article>
    </NewsShell>
  );
}
