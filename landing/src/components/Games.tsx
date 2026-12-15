'use client';

// Games.tsx — 16 oyun modu (16.: Olta Düellosu, 15 Aralık 2026) (13 Aralık 2026 yeniden tasarım): solda seçilebilir oyun düğmeleri, sağda seçili oyunun
// büyük paneli. Panel 3,5 sn'de bir kendiliğinden sıradaki oyuna geçer; fare üstündeyken ya da kullanıcı seçince durur.
// prefers-reduced-motion'da otomatik geçiş yok. Metinler eski anahtarlardan (game1Name..game14Desc).
import { useEffect, useState } from 'react';
import {
  ListChecks, Keyboard, Type, Ear, Zap, Shuffle, Rows3, PencilLine, Scale, Link2, Grid3x3, Puzzle, Mic, Music2, CircleDot, Fish,
  type LucideIcon,
} from 'lucide-react';
import { useLocale, type TranslationKey } from '@/lib/i18n';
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

export function Games() {
  const { t } = useLocale();
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const id = window.setInterval(() => setI((v) => (v + 1) % GAMES.length), 3500);
    return () => window.clearInterval(id);
  }, [paused]);

  const g = GAMES[i];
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
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:order-1" role="tablist" aria-label={t('gamesTitle')}>
          {GAMES.map((x, k) => {
            const XIcon = x.icon;
            const on = k === i;
            return (
              <li key={x.nameKey}>
                <button
                  type="button"
                  role="tab"
                  aria-selected={on}
                  onClick={() => setI(k)}
                  onPointerEnter={() => setI(k)}
                  className={`flex w-full items-center gap-3 rounded-2xl border p-3 text-start transition ${on ? 'border-white/30 bg-white/10' : 'border-white/10 bg-white/[0.03] hover:bg-white/[0.07]'}`}
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl" style={{ background: `${x.fg}26`, color: x.fg }}>
                    <XIcon className="h-5 w-5" />
                  </span>
                  <span className="text-sm font-semibold leading-tight text-gray-900">{t(x.nameKey)}</span>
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
          <span className="relative flex h-16 w-16 items-center justify-center rounded-2xl" style={{ background: `${g.fg}2e`, color: g.fg }}>
            <Icon className="h-8 w-8" />
          </span>
          <div className="relative">
            <h3 className="display text-2xl font-bold text-gray-900 sm:text-3xl">{t(g.nameKey)}</h3>
            <p className="mt-3 max-w-md text-base leading-relaxed text-gray-500">{t(g.descKey)}</p>
          </div>
          <div aria-hidden className="relative mt-6 flex gap-1.5">
            {GAMES.map((_, k) => (
              <span key={k} className="h-1 flex-1 rounded-full" style={{ background: k === i ? g.fg : 'rgba(255,255,255,.12)' }} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
