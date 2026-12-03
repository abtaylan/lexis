'use client';

// app/(app)/lexo-games/page.tsx — Lexo & Lexa oyunları ana sayfası (3 Aralık 2026).
// Faz 1: Hazine Avı + Lexa'nın Mutfağı. Kelimeler yayındaki bölümlerden gelir.
import Link from 'next/link';
import { useLocale } from '@/lib/i18n';
import { gamesT } from '@/lib/lexoGames';
import { Mascot } from '@/components/Mascot';
import { GameStyles } from '@/components/lexo/GameStyles';

export default function LexoGamesHub() {
  const { locale } = useLocale();
  const g = gamesT(locale);
  const cards = [
    { href: '/lexo-games/treasure', title: g.treasureName, desc: g.treasureDesc, who: 'lexo' as const, pose: 'merhaba' as const, grad: 'linear-gradient(135deg,#7B5CD6,#534AB7)', emoji: '💎' },
    { href: '/lexo-games/kitchen', title: g.kitchenName, desc: g.kitchenDesc, who: 'lexa' as const, pose: 'mutlu' as const, grad: 'linear-gradient(135deg,#2FB8A8,#1F8C80)', emoji: '🍲' },
  ];
  return (
    <div className="max-w-2xl mx-auto space-y-6 pb-10">
      <GameStyles />
      <div className="text-center">
        <div className="flex justify-center -space-x-3">
          <Mascot who="lexo" pose="merhaba" size={84} className="lx-float" />
          <Mascot who="lexa" pose="mutlu" size={84} className="lx-float" />
        </div>
        <h1 className="mt-2 text-2xl font-extrabold text-gray-900 dark:text-white">{g.hubTitle}</h1>
        <p className="text-sm text-gray-500 dark:text-slate-400">{g.hubSub}</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        {cards.map((c) => (
          <Link key={c.href} href={c.href} className="group rounded-3xl p-5 text-white shadow-md hover:shadow-xl transition hover:-translate-y-0.5" style={{ background: c.grad }}>
            <div className="flex items-start justify-between">
              <Mascot who={c.who} pose={c.pose} size={72} />
              <span className="text-3xl">{c.emoji}</span>
            </div>
            <p className="mt-3 text-lg font-extrabold">{c.title}</p>
            <p className="text-sm text-white/85 mt-1">{c.desc}</p>
            <span className="mt-4 inline-block rounded-full bg-white/95 px-4 py-1.5 text-sm font-bold" style={{ color: '#2D2A6E' }}>{g.play} ▶</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
