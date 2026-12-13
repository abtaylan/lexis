'use client';

// app/(app)/kids/board/page.tsx — Çocuk liderlik tablosu (mobil kids-board.tsx karşılığı): XP, sonra yıldız; ilk 50 + kendi sıran.
import { useQuery } from '@tanstack/react-query';
import { Star } from 'lucide-react';
import { useLocale } from '@/lib/i18n';
import { boardT } from '@/lib/kidBoardStrings';
import { kidTourApi } from '@/lib/kidTourApi';
import { KidBackBar } from '@/components/kids/KidBackBar';

const MEDAL = ['🥇', '🥈', '🥉'];

export default function KidsBoardPage() {
  const { locale } = useLocale();
  const t = boardT(locale);
  const q = useQuery({ queryKey: ['kid-board'], queryFn: kidTourApi.board, staleTime: 30_000 });
  const top = q.data?.top ?? [];
  return (
    <div className="mx-auto max-w-lg px-4 pb-10 pt-6 text-white">
      <h1 className="text-2xl font-extrabold">{t.title}</h1>
      <p className="text-sm text-[#AEBBEA]">{t.sub}</p>
      {!q.isLoading && top.length === 0 && <p className="mt-8 text-center text-lg font-extrabold">{t.empty}</p>}
      {q.data?.me && (
        <div className="mt-4 flex items-center gap-3 rounded-2xl bg-[#FF8A3D] p-3 font-extrabold">
          <span className="flex-1">{t.yourRank}: #{q.data.me.rank ?? '-'}</span>
          <span>{q.data.me.xp} {t.xp}</span>
        </div>
      )}
      <ol className="mt-3 grid gap-2">
        {top.map((r) => (
          <li key={r.rank} className={`flex items-center gap-3 rounded-2xl border-b-4 border-black/25 p-3 ${r.me ? 'bg-[#4C6FFF]' : 'bg-[#1F3A8F]'}`}>
            <span className={`w-9 text-center font-extrabold ${r.rank <= 3 ? 'text-2xl' : 'text-base'}`}>{r.rank <= 3 ? MEDAL[r.rank - 1] : r.rank}</span>
            <span className="min-w-0 flex-1">
              <b className="block truncate text-base">{r.me ? t.you : r.name}</b>
              {r.cefr_level && <small className="text-xs font-bold text-[#AEBBEA]">CEFR {r.cefr_level}</small>}
            </span>
            <span className="flex items-center gap-1 text-sm font-bold">
              <Star size={14} className="text-[#FFC83D]" fill="currentColor" aria-hidden="true" />
              {r.stars}
            </span>
            <span className="min-w-16 text-right font-extrabold text-[#FFC83D]">{r.xp} {t.xp}</span>
          </li>
        ))}
      </ol>
      <KidBackBar href="/kids/me" />
    </div>
  );
}
