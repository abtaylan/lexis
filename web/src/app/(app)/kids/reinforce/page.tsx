'use client';

// app/(app)/kids/reinforce/page.tsx — Çocuk modu "Pekiştir" merkezi (12 Aralık 2026).
// Yalnızca kelime kartı değil: tekrar (kartlar, mini sınav, Kelime Atölyesi etkinlikleri) ve oyunla pekiştirme
// (eşleştirme, harf dizme, dinle-bul, boşluk doldur vb.) tek yerde, büyük renkli kartlar halinde.
// Sosyal/rekabet içeren etkinlikler (Hayalet Düello, düello, lig) bilerek yok.
import { FOCUS_STRINGS } from '@/lib/focusStrings';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { useLocale } from '@/lib/i18n';
import { kidT } from '@/lib/kidStrings';
import { GAMES, gamesT, lexoGamesApi } from '@/lib/lexoGames';
import { wordLabT } from '@/lib/wordLabStrings';
import { wordSetT } from '@/lib/wordSetStrings';
import { parkT } from '@/lib/kidParkStrings';
import { setKidTint } from '@/lib/kidTint';
import { Mascot } from '@/components/Mascot';

interface Act { href: string; emoji: string; from: string; title: string; sub?: string }

function ActCard({ a }: { a: Act }) {
  return (
    <Link
      href={a.href}
      onClick={() => setKidTint(a.from)}
      className="flex items-center gap-3 rounded-2xl p-3 text-white shadow-sm transition active:translate-y-0.5 hover:brightness-110"
      style={{ background: a.from, borderBottom: '4px solid rgba(0,0,0,0.25)' }}
    >
      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white/20 text-2xl" aria-hidden>{a.emoji}</span>
      <span className="min-w-0">
        <span className="block truncate text-base font-extrabold leading-tight">{a.title}</span>
        {a.sub && <span className="block truncate text-xs text-white/85">{a.sub}</span>}
      </span>
    </Link>
  );
}

export default function KidsReinforcePage() {
  const { locale } = useLocale();
  const t = kidT(locale);
  const g = gamesT(locale);
  const wl = wordLabT(locale);
  const ws = wordSetT(locale);
  const pk = parkT(locale);
  const status = useQuery({ queryKey: ['lexo-game-status'], queryFn: () => lexoGamesApi.status(), staleTime: 30_000 });
  const done = status.data?.daily_done ?? false;

  const review: Act[] = [
    { href: '/word-lab/sets', emoji: '📦', from: '#E8731F', title: ws.kidTitle, sub: ws.sub },
    { href: '/flashcards', emoji: '🗂️', from: '#4C6FFF', title: t.actCards },
    { href: '/quiz', emoji: '📝', from: '#7B5CFA', title: t.actQuiz },
    { href: '/word-lab/teach', emoji: '🎓', from: '#2FB8A8', title: wl.teachTitle },
    { href: '/word-lab/map', emoji: '🗺️', from: '#0EA5E9', title: wl.mapTitle },
    { href: '/word-lab/radio', emoji: '📻', from: '#F59E0B', title: wl.radioTitle },
    { href: '/word-lab/card', emoji: '🩹', from: '#EC4899', title: wl.cardTitle },
    { href: '/focus', emoji: '⏱️', from: '#17996B', title: FOCUS_STRINGS[locale].nav },
  ];
  // Oyunla pekiştir: kelime + hikâye/cümle bölümleri (hız oyunları "Oyunlar" menüsünde).
  const park: Act[] = [
    { href: '/kids/play?mode=picture', emoji: '🖼️', from: '#E0457B', title: pk.picture, sub: pk.pictureSub },
    { href: '/kids/play?mode=listen', emoji: '👂', from: '#9A4CF0', title: pk.listen, sub: pk.listenSub },
    { href: '/kids/play?mode=type', emoji: '⌨️', from: '#0E9FB5', title: pk.type, sub: pk.typeSub },
    { href: '/kids/play?mode=mix', emoji: '🎲', from: '#E8731F', title: pk.mix, sub: pk.mixSub },
  ];
  const play: Act[] = GAMES.filter((x) => (x.section === 'words' || x.section === 'story') && !x.soon).map((x) => ({
    href: x.href,
    emoji: x.emoji,
    from: x.to,
    title: g[x.name],
    sub: g[x.desc],
  }));

  return (
    <div className="mx-auto max-w-3xl space-y-6 pb-8 text-white">
      <div className="flex items-center gap-3">
        <div className="flex -space-x-3">
          <Mascot who="lexo" pose="mutlu" size={56} />
          <Mascot who="lexa" pose="merhaba" size={56} />
        </div>
        <div>
          <h1 className="text-2xl font-extrabold">{t.menuReinforce}</h1>
          <p className="text-sm text-[#AEBBEA]">{t.reinforceSub}</p>
        </div>
      </div>

      <Link
        href="/lexo-games/daily"
        className="block rounded-2xl p-4 text-white shadow-md transition hover:brightness-110"
        style={{ background: 'linear-gradient(120deg,#F59E0B,#EF4444 60%,#BE185D)', borderBottom: '4px solid rgba(0,0,0,0.25)' }}
      >
        <span className="flex items-center gap-3">
          <span className="text-4xl" aria-hidden>🔥</span>
          <span className="min-w-0 flex-1">
            <span className="block text-base font-extrabold">{g.dailyName}</span>
            <span className="block text-xs text-white/90">{done ? g.todayDone : g.dailyDesc}</span>
          </span>
        </span>
      </Link>

      <section aria-labelledby="kid-rev" className="space-y-3">
        <h2 id="kid-rev" className="text-xs font-extrabold uppercase tracking-wider text-[#AEBBEA]">{t.secReview}</h2>
        <div className="grid gap-3 sm:grid-cols-2">{review.map((a) => <ActCard key={a.href} a={a} />)}</div>
      </section>

      <section aria-labelledby="kid-play" className="space-y-3">
        <h2 id="kid-play" className="text-xs font-extrabold uppercase tracking-wider text-[#AEBBEA]">{t.secPlay}</h2>
        <div className="grid gap-3 sm:grid-cols-2">{[...park, ...play].map((a) => <ActCard key={a.href} a={a} />)}</div>
      </section>
    </div>
  );
}
