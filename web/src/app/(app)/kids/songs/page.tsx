'use client';

// app/(app)/kids/songs/page.tsx — Çocuk modu "Şarkılar" (mobil kids-songs.tsx karşılığı). Seçilen dilin Lexis Clip şarkıları seviyeye göre
// renkli kartlar halinde; dokununca Clip oynatıcısı o şarkıyla açılır (/clip?song=<id>), Geri bu sayfaya döner. Dilde şarkı yoksa "yakında".
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { Music2 } from 'lucide-react';
import { useLocale } from '@/lib/i18n';
import { useAuth } from '@/store/auth';
import { clipsApi, type ClipSong } from '@/lib/clipsApi';
import { kidTourT } from '@/lib/kidTourStrings';
import { parkT } from '@/lib/kidParkStrings';
import { setKidTint } from '@/lib/kidTint';
import { playKid } from '@/lib/kidSounds';
import { Mascot } from '@/components/Mascot';

const COL = ['#4C6FFF', '#9A4CF0', '#E0457B', '#E8731F', '#17996B', '#0E9FB5'];
const LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'] as const;

function SongCard({ s, color }: { s: ClipSong; color: string }) {
  const mins = s.duration_sec ? `${Math.floor(s.duration_sec / 60)}:${String(Math.round(s.duration_sec % 60)).padStart(2, '0')}` : '';
  return (
    <Link
      href={`/clip?song=${s.id}`}
      onClick={() => { playKid('pop'); setKidTint(color); }}
      className="flex items-center gap-3 rounded-2xl border-b-[5px] border-black/25 p-3 text-white transition hover:brightness-110 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#FFC83D] active:translate-y-0.5"
      style={{ background: color }}
    >
      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white/25"><Music2 size={26} aria-hidden="true" /></span>
      <span className="min-w-0 flex-1">
        <b className="line-clamp-2 block text-base font-extrabold">{s.title}</b>
        <small className="text-xs font-bold opacity-90">{s.level}{mins ? ` · ${mins}` : ''}</small>
      </span>
      <span className="text-2xl" aria-hidden="true">▶️</span>
    </Link>
  );
}

export default function KidsSongsPage() {
  const { locale } = useLocale();
  const t = kidTourT(locale);
  const p = parkT(locale);
  const { user } = useAuth();
  const lang = user?.learning_lang ?? 'en';
  const songsQ = useQuery({ queryKey: ['kid-clip-songs', lang], queryFn: () => clipsApi.songs(lang), staleTime: 60_000 });
  const songs = songsQ.data ?? [];
  return (
    <div className="mx-auto max-w-lg px-4 pb-10 pt-6 text-white">
      <div className="flex items-center gap-3">
        <div className="flex -space-x-3" aria-hidden="true">
          <Mascot who="lexo" pose="mutlu" size={56} />
          <Mascot who="lexa" pose="mutlu" size={56} />
        </div>
        <div>
          <h1 className="text-2xl font-extrabold">{t.songsTitle}</h1>
          <p className="text-sm text-[#AEBBEA]">{p.songsHint}</p>
        </div>
      </div>
      {!songsQ.isLoading && songs.length === 0 && (
        <div className="mt-6 flex flex-col items-center rounded-3xl bg-[#1F3A8F] px-6 py-10 text-center">
          <div className="flex gap-2" aria-hidden="true">
            <Mascot who="lexo" pose="uykulu" size={72} />
            <Mascot who="lexa" pose="uykulu" size={72} />
          </div>
          <p className="mt-4 text-lg font-extrabold">{p.songsNone}</p>
        </div>
      )}
      {LEVELS.map((lv, li) => {
        const list = songs.filter((x) => x.level === lv);
        if (list.length === 0) return null;
        return (
          <section key={lv} className="mt-5 grid gap-2" aria-label={`${p.songsLevel} ${lv}`}>
            <h2 className="text-sm font-black text-[#FFC83D]">{p.songsLevel} {lv}</h2>
            {list.map((sg, i) => <SongCard key={sg.id} s={sg} color={COL[(li + i) % COL.length]} />)}
          </section>
        );
      })}
    </div>
  );
}
