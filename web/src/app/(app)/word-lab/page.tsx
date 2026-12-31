'use client';

// app/(app)/word-lab/page.tsx — "Kelime Atölyesi" ana başlık sayfası: 5 alt başlığın giriş kartları (9 Aralık 2026).
// Mobilde karşılığı: dashboard'daki "Kelime Atölyesi" yatay kayar menü grubu.
import { collocLabel } from '@/lib/collocLabel';
import Link from 'next/link';
import { useLocale } from '@/lib/i18n';
import { BookMarked, Link2 } from 'lucide-react';
import { wordLabT } from '@/lib/wordLabStrings';
import { wordSetT } from '@/lib/wordSetStrings';
import { WL_CARD } from '@/components/wordlab/WLPage';
import { WLCardIcon, WLGhostIcon, WLGroupIcon, WLMapIcon, WLRadioIcon, WLTeachIcon } from '@/components/wordlab/WLIcons';

export default function WordLabHub() {
  const { locale } = useLocale();
  const s = wordLabT(locale);
  const ws = wordSetT(locale);
  const items = [
    { href: '/word-lab/sets', icon: BookMarked, title: ws.title, sub: ws.sub },
    { href: '/word-lab/collocations', icon: Link2, title: collocLabel(locale), sub: locale === 'tr' ? 'Makalelerden topladığın kalıplar, klasörlü kartlar ve testler.' : 'Phrases collected from your articles.' },
    { href: '/word-lab/teach', icon: WLTeachIcon, title: s.teachTitle, sub: s.teachSub },
    { href: '/word-lab/map', icon: WLMapIcon, title: s.mapTitle, sub: s.mapSub },
    { href: '/word-lab/ghost', icon: WLGhostIcon, title: s.ghostTitle, sub: s.ghostSub },
    { href: '/word-lab/radio', icon: WLRadioIcon, title: s.radioTitle, sub: s.radioSub },
    { href: '/word-lab/card', icon: WLCardIcon, title: s.cardTitle, sub: s.cardSub },
  ];
  return (
    <div className="mx-auto max-w-2xl p-4 sm:p-6">
      <div className="flex items-center gap-3">
        <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-blue-50 text-[#378ADD] dark:bg-blue-500/10"><WLGroupIcon size={26} /></span>
        <h1 className="text-2xl font-extrabold text-gray-900 dark:text-white">{s.group}</h1>
      </div>
      <p className="mb-5 mt-1 text-sm text-gray-500 dark:text-slate-400">{s.groupSub}</p>
      <div className="grid gap-3 sm:grid-cols-2">
        {items.map(({ href, icon: Icon, title, sub }) => (
          <Link key={href} href={href} className={`${WL_CARD} flex items-start gap-3 p-4 transition-colors hover:border-[#378ADD]`}>
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-[#378ADD] dark:bg-blue-500/10"><Icon size={24} /></span>
            <span>
              <span className="block font-extrabold text-gray-900 dark:text-white">{title}</span>
              <span className="block text-xs text-gray-500 dark:text-slate-400">{sub}</span>
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
