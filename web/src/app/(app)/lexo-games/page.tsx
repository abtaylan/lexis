'use client';

// app/(app)/lexo-games/page.tsx — Lexo & Lexa oyunları ana sayfası (4 Aralık 2026).
// Kompakt kart ızgarası, bölümlere ayrılmış (kelime / hız / cümle-hikâye). Oyun
// listesi `GAMES` (lib/lexoGames.ts) içinden gelir; yeni oyun = oraya bir satır.
import Link from 'next/link';
import { useLocale } from '@/lib/i18n';
import { GAMES, gamesT, type GameSection } from '@/lib/lexoGames';
import { Mascot } from '@/components/Mascot';
import { GameStyles } from '@/components/lexo/GameStyles';

const SECTIONS: { id: GameSection; key: string; icon: string }[] = [
  { id: 'words', key: 'secWords', icon: '🔤' },
  { id: 'speed', key: 'secSpeed', icon: '⚡' },
  { id: 'story', key: 'secStory', icon: '📚' },
];

export default function LexoGamesHub() {
  const { locale } = useLocale();
  const g = gamesT(locale);
  return (
    <div className="max-w-3xl mx-auto space-y-6 pb-10">
      <GameStyles />
      <div className="text-center">
        <div className="flex justify-center -space-x-3">
          <Mascot who="lexo" pose="merhaba" size={72} className="lx-float" />
          <Mascot who="lexa" pose="mutlu" size={72} className="lx-float" />
        </div>
        <h1 className="mt-1 text-2xl font-extrabold text-gray-900 dark:text-white">{g.hubTitle}</h1>
        <p className="text-sm text-gray-500 dark:text-slate-400">{g.hubSub}</p>
      </div>

      {SECTIONS.map((sec) => {
        const items = GAMES.filter((x) => x.section === sec.id);
        return (
          <section key={sec.id} className="space-y-3">
            <h2 className="text-xs font-extrabold tracking-wider uppercase text-gray-400 dark:text-slate-500">{sec.icon} {g[sec.key]}</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {items.map((x) => {
                const inner = (
                  <>
                    <div className="flex items-start justify-between">
                      <Mascot who={x.who} pose={x.pose} size={44} />
                      <span className="text-2xl leading-none">{x.emoji}</span>
                    </div>
                    <p className="mt-2 text-sm font-extrabold leading-tight">{g[x.name]}</p>
                    <p className="mt-0.5 text-[11px] leading-snug text-white/85 line-clamp-2">{g[x.desc]}</p>
                    <span className="mt-2 inline-block rounded-full bg-white/95 px-3 py-0.5 text-[11px] font-bold" style={{ color: '#2D2A6E' }}>
                      {x.soon ? g.soon : `${g.play} ▶`}
                    </span>
                  </>
                );
                const style = { background: `linear-gradient(135deg,${x.from},${x.to})` };
                const cls = 'rounded-2xl p-3.5 text-white shadow-sm';
                return x.soon ? (
                  <div key={x.id} className={`${cls} opacity-60`} style={style}>{inner}</div>
                ) : (
                  <Link key={x.id} href={x.href} className={`${cls} hover:shadow-lg hover:-translate-y-0.5 transition`} style={style}>{inner}</Link>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
}
