'use client';
/* eslint-disable @next/next/no-img-element */

// Games.tsx — 37 oyun modu (son 21'i 26 Aralık 2026, metinleri lib/newGames.ts) (13 Aralık 2026 yeniden tasarım): solda seçilebilir oyun düğmeleri, sağda seçili oyunun
// büyük paneli. Panel 3,5 sn'de bir kendiliğinden sıradaki oyuna geçer; fare üstündeyken ya da kullanıcı seçince durur.
// prefers-reduced-motion'da otomatik geçiş yok. Metinler eski anahtarlardan (game1Name..game14Desc).
import { useEffect, useRef, useState } from 'react';
import {
  ListChecks, Keyboard, Type, Ear, Zap, Shuffle, Rows3, PencilLine, Scale, Link2, Grid3x3, Puzzle, Mic, Music2, CircleDot, Fish,
  Swords, VenetianMask, Languages, Phone, Users, Flame, KeyRound, Coins, Rocket, ShoppingBasket, Globe, VolumeX, LayoutGrid,
  Search, RotateCw, Mountain, Store, Layers, PenTool, Castle,
  type LucideIcon,
} from 'lucide-react';
import { useLocale, type TranslationKey } from '@/lib/i18n';
import { NEW_GAMES, type NewGameId } from '@/lib/newGames';
import { Reveal } from './Reveal';

const GAMES: { icon: LucideIcon; fg: string; nameKey: TranslationKey; descKey: TranslationKey }[] = [
  { icon: ListChecks, fg: '#5BA4F0', nameKey: 'game1Name', descKey: 'game1Desc' },
  { icon: Keyboard, fg: '#F2B35C', nameKey: 'game2Name', descKey: 'game2Desc' },
  { icon: Type, fg: '#F27AA6', nameKey: 'game3Name', descKey: 'game3Desc' },
  { icon: Ear, fg: '#5BA4F0', nameKey: 'game4Name', descKey: 'game4Desc' },
  { icon: Zap, fg: '#FFC83D', nameKey: 'game5Name', descKey: 'game5Desc' },
  { icon: Shuffle, fg: '#5FD08B', nameKey: 'game6Name', descKey: 'game6Desc' },
  { icon: Rows3, fg: '#F27AA6', nameKey: 'game7Name', descKey: 'game7Desc' },
  { icon: PencilLine, fg: '#5FD08B', nameKey: 'game8Name', descKey: 'game8Desc' },
  { icon: Scale, fg: '#F27B7B', nameKey: 'game9Name', descKey: 'game9Desc' },
  { icon: Link2, fg: '#9D8CFF', nameKey: 'game10Name', descKey: 'game10Desc' },
  { icon: Grid3x3, fg: '#FFC83D', nameKey: 'game11Name', descKey: 'game11Desc' },
  { icon: Puzzle, fg: '#5FD08B', nameKey: 'game12Name', descKey: 'game12Desc' },
  { icon: Mic, fg: '#9D8CFF', nameKey: 'game13Name', descKey: 'game13Desc' },
  { icon: Music2, fg: '#5BA4F0', nameKey: 'game14Name', descKey: 'game14Desc' },
  { icon: CircleDot, fg: '#F97316', nameKey: 'game15Name', descKey: 'game15Desc' },
  { icon: Fish, fg: '#22D3EE', nameKey: 'game16Name', descKey: 'game16Desc' },
];

// public/game-logos: GAMES sırasıyla ve yeni oyunlar. Logosu olmayan oyun eklenirse simgeyle gösterilir.
const LOGOS = [
  'coktan-secmeli', 'adam-asmaca', 'yazma', 'dinleme', 'sprint', 'eslestirme', 'cumle-kurma', 'bosluk-doldurma',
  'dogru-yanlis', 'kelime-zinciri', 'lingo', 'cengel-bulmaca', 'haydi-konusalim', 'muzikle-ogren', 'harf-cemberi', 'olta-duellosu',
];
const NEW_LOGOS: Partial<Record<NewGameId, string>> = {
  match: 'eslestirme-cilginligi',
  arena: 'kelime-arenasi',
  bluff: 'kandir-beni',
  babel: 'babil-duellosu',
  phone: 'bozuk-telefon',
  teamlive: 'takim-canli',
  lava: 'lav-kacisi',
  escape: 'kacis-odasi',
  gold: 'altin-avi',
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

const NEW: Record<NewGameId, { icon: LucideIcon; fg: string }> = {
  match: { icon: Shuffle, fg: '#5FD08B' },
  arena: { icon: Swords, fg: '#F27B7B' },
  bluff: { icon: VenetianMask, fg: '#9D8CFF' },
  babel: { icon: Languages, fg: '#5BA4F0' },
  phone: { icon: Phone, fg: '#F2B35C' },
  teamlive: { icon: Users, fg: '#2DD4BF' },
  lava: { icon: Flame, fg: '#F97316' },
  escape: { icon: KeyRound, fg: '#9D8CFF' },
  gold: { icon: Coins, fg: '#FFC83D' },
  meteor: { icon: Rocket, fg: '#818CF8' },
  sort: { icon: ShoppingBasket, fg: '#F2B35C' },
  lang: { icon: Globe, fg: '#2DD4BF' },
  tabu: { icon: VolumeX, fg: '#F27AA6' },
  groups: { icon: LayoutGrid, fg: '#9D8CFF' },
  loan: { icon: Search, fg: '#FFC83D' },
  wheel: { icon: RotateCw, fg: '#2DD4BF' },
  summit: { icon: Mountain, fg: '#818CF8' },
  shop: { icon: Store, fg: '#F2B35C' },
  cards: { icon: Layers, fg: '#F27AA6' },
  script: { icon: PenTool, fg: '#5FD08B' },
  defense: { icon: Castle, fg: '#5BA4F0' },
};

export function Games() {
  const { t, locale } = useLocale();
  const listRef = useRef<HTMLUListElement>(null);
  const games = [
    ...GAMES.map((x, k) => ({ logo: LOGOS[k] as string | undefined, id: x.nameKey as string, icon: x.icon, fg: x.fg, name: t(x.nameKey), desc: t(x.descKey) })),
    ...(Object.keys(NEW) as NewGameId[]).map((id) => ({ id: id as string, logo: NEW_LOGOS[id], ...NEW[id], name: NEW_GAMES[locale][id][0], desc: NEW_GAMES[locale][id][1] })),
  ];
  const count = games.length;
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const id = window.setInterval(() => setI((v) => (v + 1) % count), 3500);
    return () => window.clearInterval(id);
  }, [paused, count]);

  // Seçili oyun listede görünür kalsın; sayfayı değil yalnızca listeyi kaydırır.
  useEffect(() => {
    const list = listRef.current;
    const item = list?.children[i] as HTMLElement | undefined;
    if (!list || !item) return;
    const top = item.offsetTop - list.offsetTop;
    if (top < list.scrollTop) list.scrollTop = top;
    else if (top + item.offsetHeight > list.scrollTop + list.clientHeight) list.scrollTop = top + item.offsetHeight - list.clientHeight;
  }, [i]);

  const g = games[i];
  const Icon = g.icon;

  return (
    <section id="games" className="mx-auto max-w-6xl px-5 py-20">
      <Reveal className="mb-12 max-w-2xl">
        <h2 className="display text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">{t('gamesTitle')}</h2>
        <p className="mt-3 text-lg text-gray-500">{t('gamesSubtitle')}</p>
      </Reveal>

      <div
        className="grid gap-5 lg:grid-cols-[1.15fr_1fr]"
        onPointerEnter={() => setPaused(true)}
        onPointerLeave={() => setPaused(false)}
        onFocus={() => setPaused(true)}
        onBlur={() => setPaused(false)}
      >
        <ul ref={listRef} className="grid max-h-[30rem] grid-cols-2 content-start gap-3 overflow-y-auto pe-1 sm:grid-cols-3 lg:order-1" role="tablist" aria-label={t('gamesTitle')}>
          {games.map((x, k) => {
            const XIcon = x.icon;
            const on = k === i;
            return (
              <li key={x.id}>
                <button
                  type="button"
                  role="tab"
                  aria-selected={on}
                  onClick={() => setI(k)}
                  onPointerEnter={() => setI(k)}
                  className={`flex w-full items-center gap-3 rounded-2xl border p-3 text-start transition ${on ? 'border-white/30 bg-white/10' : 'border-white/10 bg-white/[0.03] hover:bg-white/[0.07]'}`}
                >
                  {x.logo ? (
                    <img src={`/game-logos/${x.logo}.jpg`} alt="" width={44} height={44} loading="lazy" className="h-11 w-11 shrink-0 rounded-xl object-cover" />
                  ) : (
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl" style={{ background: `${x.fg}26`, color: x.fg }}>
                      <XIcon className="h-5 w-5" />
                    </span>
                  )}
                  <span className="text-sm font-semibold leading-tight text-gray-900">{x.name}</span>
                </button>
              </li>
            );
          })}
        </ul>

        <div
          key={i}
          role="tabpanel"
          className="lx-panel spot relative flex min-h-[320px] flex-col justify-between overflow-hidden rounded-3xl p-8 lg:order-2"
          style={{ boxShadow: `inset 0 0 0 1px ${g.fg}55` }}
        >
          <div aria-hidden className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full opacity-30 blur-3xl" style={{ background: g.fg }} />
          <Icon aria-hidden className="absolute -bottom-8 -right-6 h-56 w-56 opacity-[0.07]" style={{ color: g.fg }} strokeWidth={1.2} />
          {g.logo ? (
            <img src={`/game-logos/${g.logo}.jpg`} alt="" width={176} height={176} className="relative h-36 w-36 rounded-3xl object-cover shadow-lg sm:h-44 sm:w-44" />
          ) : (
            <span className="relative flex h-16 w-16 items-center justify-center rounded-2xl" style={{ background: `${g.fg}2e`, color: g.fg }}>
              <Icon className="h-8 w-8" />
            </span>
          )}
          <div className="relative">
            <h3 className="display text-2xl font-bold text-gray-900 sm:text-3xl">{g.name}</h3>
            <p className="mt-3 max-w-md text-base leading-relaxed text-gray-500">{g.desc}</p>
          </div>
          <div aria-hidden className="relative mt-6 h-1 overflow-hidden rounded-full bg-white/10">
            <div className="h-full rounded-full" style={{ width: `${((i + 1) / count) * 100}%`, background: g.fg }} />
          </div>
        </div>
      </div>
    </section>
  );
}
