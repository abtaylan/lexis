'use client';

// app/(app)/kids/wardrobe/page.tsx — Gardırop (mobil kids-wardrobe.tsx karşılığı): parçalar kazanılan XP HARCANARAK alınır
// (bakiye = toplam XP − harcanan). Üstteki başlık + karakterler sabit, yalnız parça listesi kayar.
import { useState } from 'react';
import { useLocale } from '@/lib/i18n';
import { useKidTourProgress } from '@/lib/kidTourProgress';
import { ITEMS, SLOTS, ownedSet, spentXp, useWardrobe, type Item } from '@/lib/kidWardrobe';
import { fmtN, shopT } from '@/lib/kidWardrobeShopStrings';
import { wardT } from '@/lib/kidWardrobeStrings';
import { playKid } from '@/lib/kidSounds';
import { KidAvatar } from '@/components/kids/KidAvatar';
import { KidBackBar } from '@/components/kids/KidBackBar';

export default function KidsWardrobePage() {
  const { locale } = useLocale();
  const t = wardT(locale);
  const sh = shopT(locale);
  const prog = useKidTourProgress();
  const { outfits, toggle, buy } = useWardrobe();
  const [who, setWho] = useState<'lexo' | 'lexa'>('lexo');
  const [msg, setMsg] = useState('');
  const owned = ownedSet(outfits);
  const balance = Math.max(0, prog.xp - spentXp(outfits));
  const cur = outfits[who] ?? {};

  const onItem = (it: Item) => {
    setMsg('');
    if (owned.has(it.id)) {
      playKid('pop');
      toggle(who, it);
      return;
    }
    if (balance < it.xp) {
      playKid('locked');
      setMsg(`${it.emoji} ${fmtN(sh.need, it.xp - balance)}`);
      return;
    }
    if (window.confirm(`${it.emoji} ${fmtN(sh.buyQ, it.xp)}`)) {
      if (buy(it, prog.xp)) {
        playKid('star');
        toggle(who, it);
      }
    }
  };

  return (
    <div className="mx-auto flex h-[calc(100vh-6rem)] max-w-lg flex-col px-4 pt-4 text-white md:h-screen">
      <header className="shrink-0 border-b-2 border-white/10 pb-3">
        <h1 className="text-2xl font-extrabold">{t.title}</h1>
        <span className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-[#FFC83D] px-3.5 py-1.5 text-sm font-extrabold text-[#3B2A00]">🪙 {sh.bal}: {balance} XP</span>
        <div className="mt-3 flex justify-center gap-3">
          {(['lexo', 'lexa'] as const).map((w) => (
            <button
              key={w}
              type="button"
              aria-pressed={who === w}
              aria-label={w}
              onClick={() => setWho(w)}
              className={`rounded-2xl border-[3px] p-2 transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#FFC83D] ${who === w ? 'border-[#FFC83D] bg-[#4C6FFF]' : 'border-transparent bg-[#1F3A8F]'}`}
            >
              <KidAvatar who={w} height={who === w ? 150 : 105} outfit={outfits[w]} />
            </button>
          ))}
        </div>
      </header>

      <div className="min-h-0 flex-1 overflow-y-auto pb-6 pt-3">
        <p className="text-xs text-[#AEBBEA]">{sh.note}</p>
        <p role="status" aria-live="polite" className="min-h-5 text-sm font-extrabold text-[#FFC83D]">{msg}</p>
        {SLOTS.map((slot) => (
          <section key={slot} className="mt-3">
            <h2 className="text-sm font-extrabold text-[#FFC83D]">{t[slot]}</h2>
            <div className="mt-1.5 flex flex-wrap gap-2">
              {ITEMS.filter((i) => i.slot === slot).map((it) => {
                const has = owned.has(it.id);
                const afford = balance >= it.xp;
                const on = cur[slot] === it.id;
                return (
                  <button
                    key={it.id}
                    type="button"
                    aria-pressed={on}
                    aria-label={`${it.emoji} ${has ? '' : `${it.xp} XP`}`}
                    onClick={() => onItem(it)}
                    className={`flex w-[84px] flex-col items-center rounded-2xl border-b-4 border-black/25 py-2.5 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#FFC83D] ${on ? 'bg-[#17996B]' : 'bg-[#1F3A8F]'} ${has || afford ? '' : 'opacity-55'}`}
                  >
                    <span className="text-3xl">{it.emoji}</span>
                    {!has && <span className={`mt-0.5 text-[11px] font-extrabold ${afford ? 'text-[#FFC83D]' : 'text-white'}`}>🪙 {it.xp}</span>}
                  </button>
                );
              })}
            </div>
          </section>
        ))}
        <KidBackBar href="/kids/me" />
      </div>
    </div>
  );
}
