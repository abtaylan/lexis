'use client';

// KidsStories.tsx — /cocuk "Lexo ve Lexa'nın hikâyeleri" bölümü (13 Aralık 2026).
// Seri kartları: yayında olanlar canlı renkte, yakında olanlar "Yakında" şeritli. Durumlar aşağıdaki SERIES listesinde
// tek yerden değiştirilir (status: 'live' | 'soon'). Siyer Yolunda ve İlahi Grubu başka çalışmalardan gelecek (şimdilik "yakında"). Hikâye 1–7 canlı (yalnızca videolar sonra eklenecek).
// Karta imleç/parmak gelince hafifçe eğilir (prefers-reduced-motion'da eğilme yok).
import type { PointerEvent as RPE } from 'react';
import { Castle, Compass, Flower2, Landmark, Library, Moon, Mountain, Music2, PenLine, Route, Sailboat, ScrollText, Tent, Wheat, type LucideIcon } from 'lucide-react';
import { useLocale } from '@/lib/i18n';
import { KIDS_EXTRA, type KidsExtra } from '@/lib/kidsLandingStrings';

type Key = 'journey' | 'andalus' | 'balkan' | 'uzbek' | 'bozkir' | 'hint' | 'deniz' | 'afrika' | 'nil' | 'bagdat' | 'kafkasya' | 'anadolu' | 'seerah' | 'ilahi';
const SERIES: { key: Key; icon: LucideIcon; color: string; ink: string; status: 'live' | 'soon'; type: 'cartoon' | 'song'; brand: boolean }[] = [
  { key: 'journey', icon: Compass, color: '#FF8A3D', ink: '#fff', status: 'live', type: 'cartoon', brand: true },
  { key: 'andalus', icon: Landmark, color: '#2FB8A8', ink: '#fff', status: 'live', type: 'cartoon', brand: true },
  { key: 'balkan', icon: Mountain, color: '#3F62F5', ink: '#fff', status: 'live', type: 'cartoon', brand: true },
  { key: 'uzbek', icon: Castle, color: '#EC4899', ink: '#fff', status: 'live', type: 'cartoon', brand: true },
  { key: 'bozkir', icon: Tent, color: '#D97706', ink: '#fff', status: 'live', type: 'cartoon', brand: true },
  { key: 'hint', icon: Flower2, color: '#E11D48', ink: '#fff', status: 'live', type: 'cartoon', brand: true },
  { key: 'deniz', icon: Sailboat, color: '#0E7490', ink: '#fff', status: 'soon', type: 'cartoon', brand: true },
  { key: 'afrika', icon: Library, color: '#CA8A04', ink: '#fff', status: 'soon', type: 'cartoon', brand: true },
  { key: 'nil', icon: ScrollText, color: '#0369A1', ink: '#fff', status: 'soon', type: 'cartoon', brand: true },
  { key: 'bagdat', icon: PenLine, color: '#1E40AF', ink: '#fff', status: 'soon', type: 'cartoon', brand: true },
  { key: 'kafkasya', icon: Route, color: '#7C2D12', ink: '#fff', status: 'soon', type: 'cartoon', brand: true },
  { key: 'anadolu', icon: Wheat, color: '#B45309', ink: '#fff', status: 'soon', type: 'cartoon', brand: true },
  { key: 'seerah', icon: Moon, color: '#14286E', ink: '#fff', status: 'soon', type: 'cartoon', brand: true },
  { key: 'ilahi', icon: Music2, color: '#FFC83D', ink: '#14286E', status: 'soon', type: 'song', brand: true },
];

export function KidsStories() {
  const { locale } = useLocale();
  const k: KidsExtra = KIDS_EXTRA[locale] ?? KIDS_EXTRA.en;

  const tilt = (e: RPE<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--rx', String(((e.clientX - r.left) / r.width - 0.5) * 10));
    e.currentTarget.style.setProperty('--ry', String(-((e.clientY - r.top) / r.height - 0.5) * 8));
  };
  const untilt = (e: RPE<HTMLElement>) => {
    e.currentTarget.style.setProperty('--rx', '0');
    e.currentTarget.style.setProperty('--ry', '0');
  };

  const card = (s: (typeof SERIES)[number], i: number, dup: boolean) => {
    const Icon = s.icon;
    const live = s.status === 'live';
    return (
      <li key={`${s.key}-${dup ? 'd' : 'o'}`} aria-hidden={dup || undefined} className={dup ? 'lx-dup w-[290px] shrink-0' : 'w-[290px] shrink-0'}>
        <article
          onPointerMove={tilt}
          onPointerLeave={untilt}
          className="kid-tilt relative flex h-full min-h-[220px] flex-col justify-between overflow-hidden rounded-[28px] p-6"
          style={{ background: s.color, color: s.ink, boxShadow: '0 7px 0 rgba(20,40,110,0.25)' }}
        >
          <Icon aria-hidden className="absolute -right-5 -top-5 h-36 w-36 opacity-20" strokeWidth={1.5} />
          <div className="relative flex items-center justify-between gap-2">
            <span className="rounded-full bg-black/15 px-3 py-1 text-xs font-extrabold">{s.type === 'song' ? k.song : k.cartoon}</span>
            <span className="rounded-full px-3 py-1 text-xs font-extrabold" style={live ? { background: '#fff', color: '#14286E' } : { background: 'rgba(0,0,0,0.25)', color: '#fff' }}>
              {live ? k.live : k.soon}
            </span>
          </div>
          <div className="relative mt-10">
            <div className="text-sm font-extrabold opacity-85">Lexo &amp; Lexa</div>
            <h3 className="kid-display text-2xl font-extrabold leading-tight sm:text-3xl">{k[s.key]}</h3>
          </div>
        </article>
      </li>
    );
  };

  return (
    <section id="stories" className="overflow-hidden bg-white py-16">
      <div className="mx-auto max-w-6xl px-5">
        <h2 className="kid-display text-center text-3xl font-extrabold text-[#14286E] sm:text-4xl">{k.storiesTitle}</h2>
        <p className="mx-auto mt-2 max-w-xl text-center text-base font-bold text-[#5B6BB5]">{k.storiesSub}</p>
      </div>
      <ul className="lx-track mt-10 flex w-max gap-5 pb-3 ps-5" style={{ animationDuration: '40s' }}>
        {SERIES.map((s, i) => card(s, i, false))}
        {SERIES.map((s, i) => card(s, i, true))}
      </ul>
    </section>
  );
}
