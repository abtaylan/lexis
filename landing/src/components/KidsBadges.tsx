'use client';

// KidsBadges.tsx — /cocuk "Topla, kazan, ilerle" bölümü (13 Aralık 2026): dört rozet başta gri/kilitli;
// dokununca renklenir ve zıplar ("kazan" hissi). Sadece vitrin amaçlıdır, hiçbir veri kaydetmez.
import { useState } from 'react';
import { Flame, Gamepad2, Compass, Search, type LucideIcon } from 'lucide-react';
import { useLocale } from '@/lib/i18n';
import { KIDS_EXTRA } from '@/lib/kidsLandingStrings';

const BADGES: { key: 'b1' | 'b2' | 'b3' | 'b4'; icon: LucideIcon; color: string }[] = [
  { key: 'b1', icon: Search, color: '#3F62F5' },
  { key: 'b2', icon: Flame, color: '#FF8A3D' },
  { key: 'b3', icon: Compass, color: '#2FB8A8' },
  { key: 'b4', icon: Gamepad2, color: '#EC4899' },
];

export function KidsBadges() {
  const { locale } = useLocale();
  const k = KIDS_EXTRA[locale] ?? KIDS_EXTRA.en;
  const [got, setGot] = useState<boolean[]>([false, false, false, false]);

  return (
    <section id="badges" className="bg-[#FFF6DB] px-5 py-16">
      <div className="mx-auto max-w-4xl text-center">
        <h2 className="kid-display text-3xl font-extrabold text-[#14286E] sm:text-4xl">{k.badgesTitle}</h2>
        <p className="mx-auto mt-2 max-w-lg text-base font-bold text-[#8A6A10]">{k.badgesSub}</p>
        <ul className="mt-10 grid grid-cols-2 gap-6 sm:grid-cols-4">
          {BADGES.map((b, i) => {
            const Icon = b.icon;
            const on = got[i];
            return (
              <li key={b.key}>
                <button
                  type="button"
                  aria-pressed={on}
                  onClick={() => setGot((g) => g.map((v, j) => (j === i ? !v : v)))}
                  className="group flex w-full flex-col items-center gap-3"
                >
                  <span
                    key={String(on)}
                    className={`flex h-28 w-28 items-center justify-center rounded-full transition-colors duration-300 ${on ? 'kid-badge-pop' : ''}`}
                    style={{ background: on ? b.color : '#fff', color: on ? '#fff' : b.color, border: `4px solid ${b.color}`, boxShadow: on ? '0 7px 0 rgba(20,40,110,0.28)' : `0 5px 0 ${b.color}55` }}
                  >
                    <Icon aria-hidden className="h-12 w-12" />
                  </span>
                  <span className="kid-display text-lg font-extrabold" style={{ color: b.color }}>{k[b.key]}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
