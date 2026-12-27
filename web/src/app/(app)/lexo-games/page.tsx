'use client';

// app/(app)/lexo-games/page.tsx — Lexo & Lexa oyunları ana sayfası (4 Aralık 2026).
// Kompakt kart ızgarası, bölümlere ayrılmış (kelime / hız / cümle-hikâye). Oyun
// listesi `GAMES` (lib/lexoGames.ts) içinden gelir; yeni oyun = oraya bir satır.
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { useLocale } from '@/lib/i18n';
import { GAMES, gamesT, lexoGamesApi, type GameSection } from '@/lib/lexoGames';
import { Mascot } from '@/components/Mascot';
import { GameStyles } from '@/components/lexo/GameStyles';
import { gameSourceT } from '@/lib/gameSourceStrings';
import { SourcePicker } from '@/components/lexo/SourcePicker';
import { useGameSource } from '@/store/gameSource';

const LOGOS: Record<string, string> = {
  meteor: 'kelime-meteoru',
  sort: 'sepet-atolyesi',
  lang: 'hangi-dil',
  tabu: 'anlat-bakalim',
  groups: 'dort-grup',
  loan: 'odunc-kelime',
  wheel: 'cark-bulmaca',
  summit: 'zirve-yarisi',
  shop: 'lexo-dukkani',
  cards: 'kart-savasi',
  script: 'yazi-atolyesi',
  defense: 'kule-savunma',
};

const SECTIONS: { id: GameSection; key: string; icon: string }[] = [
  { id: 'words', key: 'secWords', icon: '🔤' },
  { id: 'speed', key: 'secSpeed', icon: '⚡' },
  { id: 'story', key: 'secStory', icon: '📚' },
];

export default function LexoGamesHub() {
  const { locale } = useLocale();
  const g = gamesT(locale);
  const source = useGameSource();
  const t = gameSourceT(locale);
  const status = useQuery({ queryKey: ['lexo-game-status'], queryFn: () => lexoGamesApi.status(), staleTime: 30_000 });
  const streak = status.data?.streak ?? 0;
  const done = status.data?.daily_done ?? false;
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

      <Link href="/lexo-games/daily" className="block rounded-2xl p-4 text-white shadow-md hover:shadow-lg transition" style={{ background: 'linear-gradient(120deg,#F59E0B,#EF4444 60%,#BE185D)' }}>
        <div className="flex items-center gap-3">
          <span className="text-4xl lx-float">🔥</span>
          <div className="flex-1 min-w-0">
            <p className="text-base font-extrabold leading-tight">{g.dailyName}</p>
            <p className="text-xs text-white/90">{done ? g.todayDone : g.dailyDesc}</p>
            {streak > 0 && <p className="text-xs font-bold mt-0.5">{g.streakDays.replace('{n}', String(streak))}</p>}
          </div>
          <span className="rounded-full bg-white/95 px-3 py-1 text-xs font-bold whitespace-nowrap" style={{ color: '#9A3412' }}>{done ? g.dailyDone.split('!')[0] : `${g.play} ▶`}</span>
        </div>
      </Link>

      <SourcePicker />

      {SECTIONS.map((sec) => {
        const items = GAMES.filter((x) => x.section === sec.id);
        return (
          <section key={sec.id} className="space-y-3">
            <h2 className="text-xs font-extrabold tracking-wider uppercase text-gray-400 dark:text-slate-500">{sec.icon} {g[sec.key]}</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {items.map((x) => {
                const off = x.id === 'story' && source.kind !== 'system';
                const inner = (
                  <>
                    <div className="flex items-start justify-between">
                      <Mascot who={x.who} pose={x.pose} size={44} />
                      {LOGOS[x.id] ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={`/game-logos/${LOGOS[x.id]}.jpg`} alt="" width={64} height={64} loading="lazy" className="h-16 w-16 rounded-xl object-cover ring-2 ring-white/40" />
                      ) : (
                        <span className="text-2xl leading-none">{x.emoji}</span>
                      )}
                    </div>
                    <p className="mt-2 text-sm font-extrabold leading-tight">{g[x.name]}</p>
                    <p className="mt-0.5 text-[11px] leading-snug text-white/85 line-clamp-2">{g[x.desc]}</p>
                    <span className="mt-2 inline-block rounded-full bg-white/95 px-3 py-0.5 text-[11px] font-bold" style={{ color: '#2D2A6E' }}>
                      {off ? t.storyOnly : x.soon ? g.soon : `${g.play} ▶`}
                    </span>
                  </>
                );
                const style = { background: `linear-gradient(135deg,${x.from},${x.to})` };
                const cls = 'rounded-2xl p-3.5 text-white shadow-sm';
                return x.soon || off ? (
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
