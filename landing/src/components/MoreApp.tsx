'use client';

import { BookMarked, Gamepad2, Printer, MessagesSquare, ScanText, Trophy } from 'lucide-react';
import { useLocale } from '@/lib/i18n';
import { MORE_APP } from '@/lib/moreAppStrings';
import { Reveal } from './Reveal';

/**
 * "Uygulamada daha neler var" (17 Aralık 2026): Dijital Kitap, Lexo Oyunları, Sticker & Atölye, Diyalog Pratiği,
 * Görsel Tara, Ligler. MoreFeatures ile aynı kartsız ızgara dili. Metinler lib/moreAppStrings.ts (13 dil).
 * Yeni özellik: moreAppStrings.ts'te 13 dile birer satır + aşağıdaki ICONS'a bir ikon.
 */
const ICONS = [BookMarked, Gamepad2, Printer, MessagesSquare, ScanText, Trophy];

export function MoreApp() {
  const { locale } = useLocale();
  const s = MORE_APP[locale] ?? MORE_APP.en;

  return (
    <section className="mx-auto max-w-6xl px-5 py-20">
      <Reveal className="mb-14 max-w-2xl">
        <span className="inline-block rounded-full bg-[var(--brand-50)] px-3 py-1 text-[11px] font-bold tracking-wider text-[var(--brand-600)]">{s.kicker}</span>
        <h2 className="display mt-4 text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">{s.title}</h2>
        <p className="mt-3 text-lg text-gray-500">{s.subtitle}</p>
      </Reveal>

      <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-3 lg:items-stretch">
        {s.items.map((item, i) => {
          const Icon = ICONS[i];
          return (
            <Reveal key={item.t} delay={i * 80} variant={i % 2 === 0 ? 'left' : 'right'} className="h-full">
              <div className="spot flex h-full flex-col gap-3 rounded-2xl p-5">
                <span className="feature-dot" />
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--brand-50)] text-[var(--brand-600)]">
                  <Icon className="h-6 w-6" />
                </div>
                <h3 className="text-base font-semibold text-gray-900">{item.t}</h3>
                <p className="text-sm leading-relaxed text-gray-500">{item.d}</p>
              </div>
            </Reveal>
          );
        })}
      </div>
    </section>
  );
}
