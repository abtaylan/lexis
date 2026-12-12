'use client';

// LangMarquee.tsx — hero'nun hemen altında 13 dilin kendi yazısıyla iki yönde akan şeridi (13 Aralık 2026).
// Üzerine gelince akış durur. prefers-reduced-motion: akış durur, şerit kaydırılabilir kalır.
import { GLOBE_LANGS, GLOBE_WORDS } from '@/lib/globeWords';

export function LangMarquee() {
  const row = (rev: boolean) => {
    const items = GLOBE_LANGS.map((l, i) => ({ l, w: GLOBE_WORDS[(i * 5 + (rev ? 3 : 0)) % GLOBE_WORDS.length][i] }));
    const list = [...items, ...items];
    return (
      <div className="marquee-row overflow-hidden">
        <div className={`marquee-track flex w-max gap-3 ${rev ? 'marquee-rev' : ''}`}>
          {list.map(({ l, w }, i) => (
            <span
              key={i}
              lang={l.code}
              className="inline-flex items-center gap-2.5 rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 text-sm text-white/80"
            >
              <span aria-hidden className="h-2 w-2 rounded-full" style={{ background: l.color }} />
              <span className="font-medium text-white">{w}</span>
              <span className="text-xs text-white/45">{l.name}</span>
            </span>
          ))}
        </div>
      </div>
    );
  };
  return (
    <div aria-hidden className="relative space-y-3 border-y border-white/[0.06] py-6" style={{ background: '#080e26' }}>
      {row(false)}
      {row(true)}
    </div>
  );
}
