'use client';

import { Check, Smartphone } from 'lucide-react';
import { useLocale } from '@/lib/i18n';
import { APP_DOWNLOAD } from '@/lib/appDownloadStrings';
import { APP_STORE_URL, PLAY_STORE_URL } from '@/lib/config';
import { Reveal } from './Reveal';

/**
 * "Lexis cebinde" — mobil uygulamaya yönlendirme bölümü (4 Aralık 2026).
 * Mağaza düğmeleri doğrudan mağazaya gider (UTM'li akıllı bağlantı /app QR ve
 * sosyal medya içindir); QR kodu public/app-qr.svg → lexiswords.com/app.
 */
export function AppDownload() {
  const { locale } = useLocale();
  const s = APP_DOWNLOAD[locale] ?? APP_DOWNLOAD.en;

  const storeBtn = 'flex min-h-[52px] items-center gap-3 rounded-2xl bg-white px-4 py-2 text-[var(--navy-900)] shadow-lg transition-transform hover:-translate-y-0.5';

  return (
    <section id="download" className="mx-auto max-w-6xl px-5 py-20">
      <Reveal variant="scale">
        <div className="relative overflow-hidden rounded-[32px] bg-[var(--navy-900)] px-6 py-14 sm:px-14 sm:py-16">
          <div aria-hidden className="pointer-events-none absolute -right-28 -top-36 h-[520px] w-[520px] rounded-full" style={{ background: 'radial-gradient(circle, rgba(123,92,250,.45), rgba(76,111,255,0) 70%)' }} />
          <div className="relative grid items-center gap-12 lg:grid-cols-[1.2fr_1fr]">
            <div className="flex flex-col gap-5">
              <span className="self-start rounded-full border border-[rgba(185,196,255,.35)] px-3.5 py-1.5 text-xs font-semibold tracking-[0.12em] text-[#b9c4ff]">{s.kicker}</span>
              <h2 className="display text-3xl font-bold leading-tight tracking-tight text-white sm:text-[44px]">{s.title}</h2>
              <p className="max-w-lg text-lg leading-relaxed text-[#c7d0f0]">{s.subtitle}</p>
              <ul className="grid max-w-lg gap-3 sm:grid-cols-2">
                {s.perks.map((p) => (
                  <li key={p} className="flex items-center gap-2.5 text-[15px] text-white">
                    <Check className="h-5 w-5 shrink-0 text-[var(--accent-500)]" aria-hidden />
                    {p}
                  </li>
                ))}
              </ul>
              <div className="mt-2 flex flex-wrap gap-3">
                <a href={APP_STORE_URL} target="_blank" rel="noopener noreferrer" className={storeBtn}>
                  <Smartphone className="h-6 w-6" aria-hidden />
                  <span className="flex flex-col leading-tight">
                    <span className="text-[11px] text-slate-600">{s.storeSmall}</span>
                    <span className="text-base font-semibold">{s.appStore}</span>
                  </span>
                </a>
                <a href={PLAY_STORE_URL} target="_blank" rel="noopener noreferrer" className={storeBtn}>
                  <Smartphone className="h-6 w-6" aria-hidden />
                  <span className="flex flex-col leading-tight">
                    <span className="text-[11px] text-slate-600">{s.storeSmall}</span>
                    <span className="text-base font-semibold">{s.googlePlay}</span>
                  </span>
                </a>
              </div>
              <p className="text-[13px] text-[#9aa6d0]">{s.hint}</p>
            </div>

            <div className="flex items-end justify-center gap-5">
              <div className="w-[230px] rounded-[36px] border-[6px] border-[var(--navy-700)] bg-[var(--navy-800)] p-3.5 pb-5 shadow-[var(--shadow-navy-glow)]">
                <div className="mb-3 flex items-center gap-2">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src="/logo-icon.png" alt="" width={26} height={26} className="h-[26px] w-[26px] rounded-[7px]" />
                  <span className="display text-[15px] font-semibold text-white">Lexis</span>
                </div>
                <div className="flex items-center gap-2.5 rounded-[18px] bg-white p-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src="/mascots/lexo-merhaba.png" alt="Lexo" width={52} height={56} loading="lazy" className="h-auto w-[52px]" />
                  <span className="text-xs leading-snug text-slate-700">Lexo &amp; Lexa</span>
                </div>
                <div className="mt-2.5 rounded-[18px] bg-[var(--navy-700)] p-3.5 text-white">
                  <div className="text-[11px] text-[#b9c4ff]">Lexis</div>
                  <div className="display mt-0.5 text-[22px] font-semibold">resilient</div>
                </div>
                <div className="mt-2.5 flex gap-2">
                  <div className="flex-1 rounded-[14px] bg-[var(--brand-500)] py-2.5 text-center text-xs font-semibold text-white">A1</div>
                  <div className="flex-1 rounded-[14px] bg-[var(--accent-600)] py-2.5 text-center text-xs font-semibold text-white">B2</div>
                </div>
              </div>
              <div className="mb-3 hidden w-[150px] flex-col items-center gap-2 rounded-[20px] bg-white p-3 sm:flex">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/app-qr.svg" alt="lexiswords.com/app" width={120} height={120} className="h-[120px] w-[120px]" />
                <span className="text-center text-xs font-semibold leading-tight text-[var(--navy-900)]">{s.scan}</span>
                <span className="text-[11px] text-slate-600">lexiswords.com/app</span>
              </div>
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
