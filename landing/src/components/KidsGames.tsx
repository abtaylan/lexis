'use client';

// KidsGames.tsx — /cocuk "Oyun oyna, kelime öğren" bölümü (13 Aralık 2026): 21 oyun, 5 kategori; her kategori kendi
// satırında sola doğru kayan kutucuklar (satırların hızı farklı, üstüne gelince durur). Macera oyunları çocuk moduna özel
// 6 oyun; diğer 14 oyun modu uygulamadaki oyun listesiyle aynı adları kullanır (game1Name..game14Name, 13 dil).
// prefers-reduced-motion: satırlar kaymaz, kutucuklar alt satıra sarılır (kopyalar gizlenir).
import { Ear, Grid3x3, Keyboard, Link2, ListChecks, Mic, Music2, PencilLine, Puzzle, Rows3, Scale, Shuffle, Type, Zap, type LucideIcon } from 'lucide-react';
import { useLocale, type TranslationKey } from '@/lib/i18n';
import { KIDS_LANDING } from '@/lib/kidsLandingStrings';
import { KIDS_GAME_CATS } from '@/lib/kidsGames';
import { KIDS_HARF } from '@/lib/landingPlus';

interface Card { name: string; desc?: string; emoji?: string; icon?: LucideIcon }
interface Row { title: string; color: string; ink: string; cards: Card[]; secs: number }

export function KidsGames() {
  const { locale, t } = useLocale();
  const k = KIDS_LANDING[locale] ?? KIDS_LANDING.en;
  const c = KIDS_GAME_CATS[locale] ?? KIDS_GAME_CATS.en;
  const hf = KIDS_HARF[locale] ?? KIDS_HARF.en;
  const g = (n: number, icon: LucideIcon): Card => ({
    name: t(`game${n}Name` as TranslationKey),
    desc: t(`game${n}Desc` as TranslationKey),
    icon,
  });

  const rows: Row[] = [
    {
      title: c.adventure, color: '#FF8A3D', ink: '#fff', secs: 38,
      cards: [
        { name: k.g1, emoji: '💎' }, { name: k.g2, emoji: '🍲' }, { name: k.g3, emoji: '🃏' },
        { name: k.g4, emoji: '⌨️' }, { name: k.g5, emoji: '🎈' }, { name: k.g6, emoji: '🎧' },
      ],
    },
    { title: c.choose, color: '#3F62F5', ink: '#fff', secs: 44, cards: [g(1, ListChecks), g(5, Zap), g(9, Scale), { name: hf.n, desc: hf.d, emoji: '🔤' }] },
    { title: c.write, color: '#EC4899', ink: '#fff', secs: 50, cards: [g(2, Keyboard), g(3, Type), g(8, PencilLine)] },
    { title: c.listen, color: '#2FB8A8', ink: '#fff', secs: 42, cards: [g(4, Ear), g(13, Mic), g(14, Music2)] },
    { title: c.match, color: '#7B5CFA', ink: '#fff', secs: 56, cards: [g(6, Shuffle), g(7, Rows3), g(10, Link2), g(11, Grid3x3), g(12, Puzzle)] },
  ];

  return (
    <section id="games2" className="overflow-hidden bg-white py-16">
      <div className="mx-auto max-w-6xl px-5">
        <h2 className="kid-display text-center text-3xl font-extrabold text-[#14286E] sm:text-4xl">{k.gamesTitle}</h2>
      </div>
      <div className="mt-10 grid grid-cols-[minmax(0,1fr)] gap-8">
        {rows.map((r) => {
          // Az kartlı satırlar şeridi doldursun diye kopyalanır; ilk kopya dışındakiler ekran okuyuculardan gizlenir.
          const reps = Math.max(2, Math.ceil(12 / r.cards.length));
          return (
            <div key={r.title} className="min-w-0 overflow-hidden pb-2">
              <div className="mx-auto mb-3 flex max-w-6xl items-center gap-3 px-5">
                <span className="h-4 w-4 rounded-full" style={{ background: r.color }} />
                <h3 className="kid-display text-xl font-extrabold text-[#14286E]">{r.title}</h3>
              </div>
              <ul className="lx-track flex w-max gap-4 ps-5" style={{ animationDuration: `${r.secs}s` }}>
                {Array.from({ length: reps }).flatMap((_, rep) =>
                  r.cards.map((cd, i) => {
                    const Icon = cd.icon;
                    return (
                      <li key={`${rep}-${i}`} aria-hidden={rep > 0 || undefined} className={rep > 0 ? 'lx-dup w-[230px] shrink-0' : 'w-[230px] shrink-0'}>
                        <div className="flex h-full min-h-[150px] flex-col gap-2 rounded-3xl p-4" style={{ background: r.color, color: r.ink, boxShadow: '0 6px 0 rgba(20,40,110,0.28)' }}>
                          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/25 text-3xl">
                            {cd.emoji ? <span aria-hidden>{cd.emoji}</span> : Icon ? <Icon className="h-6 w-6" aria-hidden /> : null}
                          </span>
                          <h4 className="kid-display text-lg font-extrabold leading-tight">{cd.name}</h4>
                          {cd.desc && <p className="line-clamp-2 text-[13px] font-semibold leading-snug opacity-90">{cd.desc}</p>}
                        </div>
                      </li>
                    );
                  }),
                )}
              </ul>
            </div>
          );
        })}
      </div>
    </section>
  );
}
