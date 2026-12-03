'use client';

// components/lexo/GameFrame.tsx — Lexo & Lexa oyunları için ortak çerçeve ve sonuç kartı
// (geri bağlantısı, başlık, yükleniyor/hata/boş durumları, tur sonu kartı).
import type { ReactNode } from 'react';
import Link from 'next/link';
import { Loader2 } from 'lucide-react';
import { Mascot } from '@/components/Mascot';
import { GameStyles } from '@/components/lexo/GameStyles';

type G = Record<string, string>;

export function GameFrame({ g, emoji, title, loading, error, empty, emptyText, children }: {
  g: G; emoji: string; title: string; loading?: boolean; error?: boolean; empty?: boolean; emptyText?: string; children?: ReactNode;
}) {
  return (
    <div className="max-w-xl mx-auto space-y-5 pb-10">
      <GameStyles />
      <Link href="/lexo-games" className="text-sm text-gray-500 dark:text-slate-400">‹ {g.back}</Link>
      <h1 className="text-xl font-extrabold text-gray-900 dark:text-white">{emoji} {title}</h1>
      {loading && <div className="flex items-center gap-2 text-sm text-gray-400"><Loader2 className="animate-spin" size={16} /> {g.loading}</div>}
      {error && <p className="text-sm text-red-500">{g.error}</p>}
      {!loading && !error && empty && (
        <div className="text-center py-10"><Mascot who="lexo" pose="uykulu" size={120} className="mx-auto" /><p className="text-sm text-gray-500 mt-3">{emptyText ?? g.empty}</p></div>
      )}
      {!loading && !error && !empty && children}
    </div>
  );
}

export function ResultCard({ g, emoji, title, lines, gradient, onAgain }: {
  g: G; emoji: string; title: string; lines: string[]; gradient: string; onAgain: () => void;
}) {
  return (
    <div className="lx-pop rounded-3xl bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800 shadow-sm p-6 text-center space-y-3">
      <div className="text-6xl lx-bounce">{emoji}</div>
      <div className="flex justify-center -space-x-3">
        <Mascot who="lexo" pose="mutlu" size={88} />
        <Mascot who="lexa" pose="mutlu" size={88} />
      </div>
      <h2 className="text-2xl font-extrabold text-gray-900 dark:text-white">{title}</h2>
      {lines.map((l, i) => <p key={i} className="text-sm text-gray-500 dark:text-slate-400">{l}</p>)}
      <button onClick={onAgain} className="w-full rounded-2xl py-3 text-sm font-bold text-white" style={{ background: gradient }}>{g.again}</button>
      <Link href="/lexo-games" className="block text-sm text-gray-500 dark:text-slate-400 py-1">{g.back}</Link>
    </div>
  );
}
