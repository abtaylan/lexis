'use client';

// app/(app)/kids/me/page.tsx — Çocuk modu "Ben" sekmesi (mobil kids-me.tsx karşılığı): giydirilmiş karakterler, XP / yıldız / konu / seri / seviye / sıra,
// üyelik satırı (premium ANA HESABA bağlı; yükseltme ebeveyn PIN'i ister), Gardırop ve Liderlik kısayolları. Çocuk modunda reklam yoktur.
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { statsApi } from '@/lib/api';
import { useLocale } from '@/lib/i18n';
import { useAuth } from '@/store/auth';
import { useKidMode } from '@/store/kidMode';
import { useKidTourProgress } from '@/lib/kidTourProgress';
import { kidTourApi } from '@/lib/kidTourApi';
import { useWardrobe } from '@/lib/kidWardrobe';
import { kidMeT } from '@/lib/kidMeStrings';
import { kidPremT } from '@/lib/kidPremiumStrings';
import { setKidTint } from '@/lib/kidTint';
import { KidAvatar } from '@/components/kids/KidAvatar';
import { KidPinDialog } from '@/components/kids/KidPinDialog';
import { replayKidTour } from '@/components/kids/KidTour';
import { kidOnboardT } from '@/lib/kidOnboardStrings';
import { KidBackBar } from '@/components/kids/KidBackBar';

function Tile({ emoji, value, label, color }: { emoji: string; value: string; label: string; color: string }) {
  return (
    <div className="rounded-2xl border-b-[5px] border-black/25 p-3.5 text-white" style={{ background: color }}>
      <span className="text-2xl" aria-hidden="true">{emoji}</span>
      <b className="block text-2xl font-extrabold">{value}</b>
      <span className="block truncate text-[13px] font-bold opacity-90">{label}</span>
    </div>
  );
}

export default function KidsMePage() {
  const { locale } = useLocale();
  const t = kidMeT(locale);
  const kp = kidPremT(locale);
  const router = useRouter();
  const { user } = useAuth();
  const { leaveKidMode } = useKidMode();
  const prog = useKidTourProgress();
  const { outfits } = useWardrobe();
  const [pinOpen, setPinOpen] = useState(false);
  const stats = useQuery({ queryKey: ['kids-stats'], queryFn: statsApi.getSummary });
  const remote = useQuery({ queryKey: ['kid-tour-remote'], queryFn: kidTourApi.get, staleTime: 30_000 });
  const board = useQuery({ queryKey: ['kid-board'], queryFn: kidTourApi.board, staleTime: 30_000 });

  const starTotal = Object.values(prog.stars).reduce((a, b) => a + b, 0);
  const rank = board.data?.me?.rank;
  const expired = !!user?.premium_until && new Date(user.premium_until).getTime() < Date.now();
  const tier = user?.is_premium && !expired ? (user.premium_tier ?? 'gold') : null;

  return (
    <div className="mx-auto max-w-lg px-4 pb-10 pt-6 text-white">
      <h1 className="text-2xl font-extrabold">{user?.display_name ?? t.title}</h1>

      <div className="mt-4 flex justify-center gap-8 rounded-3xl border-b-[6px] border-[#2E4FD0] bg-[#4C6FFF] px-4 pb-4 pt-5">
        <KidAvatar who="lexo" height={190} outfit={outfits.lexo} />
        <KidAvatar who="lexa" height={190} outfit={outfits.lexa} />
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2.5">
        <Tile emoji="⭐" value={String(prog.xp)} label={t.xp} color="#E8731F" />
        <Tile emoji="🌟" value={String(starTotal)} label={t.stars} color="#C28A00" />
        <Tile emoji="✅" value={String(prog.done.size)} label={t.topics} color="#17996B" />
        <Tile emoji="🔥" value={String(stats.data?.current_streak ?? 0)} label={t.streak} color="#E0457B" />
        <Tile emoji="🎓" value={remote.data?.cefr_level ?? '-'} label={t.level} color="#9A4CF0" />
        <Tile emoji="🏆" value={rank ? `#${rank}` : '-'} label={t.rank} color="#0E9FB5" />
      </div>

      <button
        type="button"
        disabled={tier === 'gold'}
        onClick={() => setPinOpen(true)}
        className={`mt-4 flex w-full items-center gap-3 rounded-2xl border-b-[5px] border-black/25 p-3.5 text-left text-white focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#FFC83D] ${tier ? 'bg-[#17996B]' : 'bg-[#3B4A8F]'}`}
      >
        <span className="text-3xl" aria-hidden="true">👑</span>
        <span className="flex-1">
          <b className="block text-[17px] font-extrabold">{kp.member}: {tier ? kp[tier] : kp.free}</b>
          <small className="text-xs opacity-90">{tier ? kp.noAds : kp.parentHint}</small>
        </span>
        {tier !== 'gold' && <span aria-hidden="true">🔒</span>}
      </button>

      <Link href="/kids/wardrobe" onClick={() => setKidTint('#E0457B')} className="mt-3 flex items-center gap-3 rounded-2xl border-b-[5px] border-black/25 bg-[#E0457B] p-3.5 text-white focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#FFC83D]">
        <span className="text-3xl" aria-hidden="true">👗</span>
        <span className="flex-1">
          <b className="block text-[17px] font-extrabold">{t.dress}</b>
          <small className="text-xs opacity-90">{t.hint}</small>
        </span>
      </Link>
      <Link href="/kids/board" onClick={() => setKidTint('#E8731F')} className="mt-3 flex items-center gap-3 rounded-2xl border-b-[5px] border-black/25 bg-[#E8731F] p-3.5 text-white focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#FFC83D]">
        <span className="text-3xl" aria-hidden="true">🏆</span>
        <b className="flex-1 text-[17px] font-extrabold">{t.board}</b>
      </Link>

      <button type="button" onClick={replayKidTour} className="mt-3 flex w-full items-center gap-3 rounded-2xl border-b-[5px] border-black/25 bg-[#3B4A8F] p-3.5 text-left text-white focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#FFC83D]">
        <span className="text-3xl" aria-hidden="true">🎬</span>
        <b className="flex-1 text-[17px] font-extrabold">{kidOnboardT(locale).wt}</b>
      </button>

      <KidBackBar href="/kids" />

      {pinOpen && (
        <KidPinDialog
          mode="verify"
          onCancel={() => setPinOpen(false)}
          onDone={() => {
            leaveKidMode();
            setPinOpen(false);
            router.replace('/premium');
          }}
        />
      )}
    </div>
  );
}
