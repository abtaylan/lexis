'use client';

import { useState } from 'react';
import { Play } from 'lucide-react';
import { useLocale } from '@/lib/i18n';
import { LEXO_LEXA_EPISODE_ID, LEXO_LEXA_LANDING, LEXO_LEXA_YOUTUBE_URL } from '@/lib/lexoLexaStrings';
import { Reveal } from './Reveal';

/**
 * "Lexo & Lexa ile tanış" — çizgi film serisi tanıtım bölümü (3 Aralık 2026).
 * Sol: iki karakter kartı; sağ: ilk bölüm (YouTube Shorts) — tıklayınca yüklenen
 * hafif oynatıcı (sayfa açılışında iframe yüklenmez).
 */
export function LexoLexa({ episodeId = LEXO_LEXA_EPISODE_ID }: { episodeId?: string }) {
  const { locale } = useLocale();
  const s = LEXO_LEXA_LANDING[locale] ?? LEXO_LEXA_LANDING.en;
  const [playing, setPlaying] = useState(false);

  return (
    <section id="lexo-lexa" className="relative overflow-hidden py-24" style={{ background: 'linear-gradient(160deg, #0B1E46 0%, #081A3D 100%)' }}>
      <div className="mx-auto max-w-5xl px-5">
        <Reveal className="mx-auto max-w-2xl text-center">
          <span className="inline-block rounded-full border border-sky-400/40 bg-sky-400/10 px-3 py-1 text-[11px] font-bold tracking-wider text-sky-300">{s.kicker}</span>
          <h2 className="display mt-4 text-3xl font-bold tracking-tight text-white sm:text-4xl">{s.title}</h2>
          <p className="mt-3 text-lg text-slate-300">{s.subtitle}</p>
        </Reveal>

        <div className="mt-12 grid items-center gap-10 md:grid-cols-2">
          <Reveal className="grid grid-cols-2 gap-4">
            {[
              { who: 'lexo', pose: 'merhaba', name: 'Lexo', role: s.lexoRole, desc: s.lexoDesc, color: '#7B5CD6' },
              { who: 'lexa', pose: 'mutlu', name: 'Lexa', role: s.lexaRole, desc: s.lexaDesc, color: '#2FB8A8' },
            ].map((c) => (
              <div key={c.who} className="rounded-3xl border border-white/10 bg-white/5 p-4 text-center backdrop-blur">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`/mascots/${c.who}-${c.pose}.png`} alt={c.name} width={160} height={174} loading="lazy" className="mx-auto h-auto w-32 sm:w-36" />
                <p className="mt-2 text-lg font-extrabold text-white">{c.name}</p>
                <p className="text-xs font-semibold uppercase tracking-wide" style={{ color: c.color === '#7B5CD6' ? '#B7A3F5' : '#7FE0D2' }}>{c.role}</p>
                <p className="mt-2 text-sm text-slate-300">{c.desc}</p>
              </div>
            ))}
          </Reveal>

          <Reveal variant="scale" delay={80} className="flex flex-col items-center">
            <div className="relative w-full max-w-[250px] overflow-hidden rounded-3xl border border-white/10 bg-black shadow-2xl" style={{ aspectRatio: '9 / 16' }}>
              {playing ? (
                <iframe
                  src={`https://www.youtube-nocookie.com/embed/${episodeId}?autoplay=1&rel=0&playsinline=1`}
                  title="Lexo & Lexa"
                  className="absolute inset-0 h-full w-full"
                  allow="autoplay; encrypted-media; picture-in-picture"
                  allowFullScreen
                />
              ) : (
                <button type="button" onClick={() => setPlaying(true)} aria-label={s.play} className="group absolute inset-0 h-full w-full">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={`https://i.ytimg.com/vi/${episodeId}/hqdefault.jpg`} alt="" loading="lazy" className="h-full w-full object-cover opacity-90" />
                  <span className="absolute inset-0 flex items-center justify-center bg-black/20 transition group-hover:bg-black/30">
                    <span className="flex h-16 w-16 items-center justify-center rounded-full bg-white/95 text-[#0B1E46] shadow-xl transition group-hover:scale-105">
                      <Play size={28} fill="currentColor" />
                    </span>
                  </span>
                </button>
              )}
            </div>
            <p className="mt-4 text-sm font-semibold text-sky-300">{s.daily}</p>
            <a href={LEXO_LEXA_YOUTUBE_URL} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-bold text-white transition hover:brightness-110" style={{ background: 'linear-gradient(120deg, #378ADD, #534AB7)' }}>
              <Play size={16} fill="currentColor" /> {s.channel}
            </a>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
