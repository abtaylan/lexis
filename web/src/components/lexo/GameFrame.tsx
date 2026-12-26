'use client';

// components/lexo/GameFrame.tsx — Lexo & Lexa oyunları için ortak çerçeve ve sonuç kartı
// (geri bağlantısı, başlık, yükleniyor/hata/boş durumları, tur sonu kartı).
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Loader2 } from 'lucide-react';
import { Mascot } from '@/components/Mascot';
import { lexoGamesApi } from '@/lib/lexoGames';
import { GameStyles } from '@/components/lexo/GameStyles';
import { useLocale } from '@/lib/i18n';
import { gameSourceT } from '@/lib/gameSourceStrings';
import { SourceBadge } from '@/components/lexo/SourcePicker';
import { useGameSource } from '@/store/gameSource';

type G = Record<string, string>;

export function GameFrame({ g, emoji, title, loading, error, empty, emptyText, noSource, children }: {
  g: G; emoji: string; title: string; loading?: boolean; error?: boolean; empty?: boolean; emptyText?: string; noSource?: boolean; children?: ReactNode;
}) {
  const source = useGameSource();
  const { locale } = useLocale();
  const fallback = source.kind === 'system' ? g.empty : gameSourceT(locale).notEnough;
  return (
    <div className="max-w-xl mx-auto space-y-5 pb-10">
      <GameStyles />
      <h1 className="text-xl font-extrabold text-gray-900 dark:text-white">{emoji} {title}</h1>
      {noSource ? null : <SourceBadge />}
      {loading && <div className="flex items-center gap-2 text-sm text-gray-400"><Loader2 className="animate-spin" size={16} /> {g.loading}</div>}
      {error && <p className="text-sm text-red-500">{g.error}</p>}
      {!loading && !error && empty && (
        <div className="text-center py-10"><Mascot who="lexo" pose="uykulu" size={120} className="mx-auto" /><p className="text-sm text-gray-500 mt-3">{emptyText ?? fallback}</p></div>
      )}
      {!loading && !error && !empty && children}
    </div>
  );
}

/** Tur bitince bir kez sunucuya bildirir ve kazanılan XP'yi gösterir (günlük sınır sunucuda). */
export function RewardLine({ g, game, score, total }: { g: G; game: string; score: number; total: number }) {
  const [res, setRes] = useState<{ xp_gained: number; capped: boolean; new_badges?: string[] } | null>(null);
  const sent = useRef(false);
  useEffect(() => {
    if (sent.current || score <= 0) return;
    sent.current = true;
    lexoGamesApi.complete(game, score, total).then(setRes).catch(() => {});
  }, [game, score, total]);
  if (!res) return null;
  const badge = res.new_badges && res.new_badges.length > 0 ? <p className="lx-pop text-sm font-extrabold text-violet-500">🏅 {g.newBadge}</p> : null;
  if (res.xp_gained > 0) return <><p className="lx-pop text-sm font-extrabold text-amber-500">⭐ {g.xpGained.replace('{n}', String(res.xp_gained))}</p>{badge}</>;
  if (badge) return badge;
  return res.capped ? <p className="text-xs text-gray-400">{g.xpCapped}</p> : null;
}

export function ResultCard({ g, emoji, title, lines, gradient, onAgain, game, score, total }: {
  g: G; emoji: string; title: string; lines: string[]; gradient: string; onAgain: () => void; game?: string; score?: number; total?: number;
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
      {game && score !== undefined && total !== undefined && <RewardLine g={g} game={game} score={score} total={total} />}
      <button onClick={onAgain} className="w-full rounded-2xl py-3 text-sm font-bold text-white" style={{ background: gradient }}>{g.again}</button>
    </div>
  );
}
