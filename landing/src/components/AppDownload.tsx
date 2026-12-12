'use client';

import { Check, Smartphone } from 'lucide-react';
import { useLocale } from '@/lib/i18n';
import { APP_DOWNLOAD } from '@/lib/appDownloadStrings';
import { APP_STORE_URL, PLAY_STORE_URL } from '@/lib/config';
import { Reveal } from './Reveal';
import { WorldBackdrop } from './WorldBackdrop';

/**
 * "Lexis cebinde" — mobil uygulamaya yönlendirme bölümü. 13 Aralık 2026 yeniden tasarım: iki eğik telefon (kelime kartı +
 * quiz ekranı; ekran içi metinler uygulamanın örnek ekranıdır, çevrilmez), etraflarında yüzen kelimeler, QR kartı,
 * arkada dünya sınırları. Mağaza düğmeleri doğrudan mağazaya gider; QR → lexiswords.com/app (public/app-qr.svg).
 */
const FLOATERS = [
  { w: 'resilient', top: '2%', left: '30%', c: '#4C6FFF', d: 3.4, delay: 0 },
  { w: '你好', top: '4%', left: '86%', c: '#FFC83D', d: 2.9, delay: 0.5 },
  { w: 'こんにちは', top: '56%', left: '-2%', c: '#F27AA6', d: 3.8, delay: 1 },
  { w: 'Привет', top: '78%', left: '78%', c: '#5FD08B', d: 3.1, delay: 0.3 },
  { w: 'مرحبا', top: '92%', left: '34%', c: '#9D8CFF', d: 3.6, delay: 0.8 },
];

const TRANSLATIONS = [
  { c: '#FF8A7A', l: 'TR', w: 'dayanıklı' },
  { c: '#FFC83D', l: 'DE', w: 'widerstandsfähig' },
  { c: '#6D8CFF', l: 'ES', w: 'resiliente' },
  { c: '#5DCAA5', l: 'JA', w: '回復力のある' },
];

export function AppDownload() {
  const { locale } = useLocale();
  const s = APP_DOWNLOAD[locale] ?? APP_DOWNLOAD.en;

  const storeBtn = 'flex min-h-[52px] items-center gap-3 rounded-2xl bg-white px-4 py-2 text-[var(--navy-900)] shadow-lg transition-transform hover:-translate-y-0.5';

  return (
    <section id="download" className="mx-auto max-w-6xl px-5 py-20">
      <Reveal variant="scale">
        <div className="relative overflow-hidden rounded-[32px] bg-[var(--navy-900)] px-6 py-14 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.08)] sm:px-14 sm:py-16">
          <WorldBackdrop className="absolute inset-0" opacity={0.12} />
          <div aria-hidden className="pointer-events-none absolute -right-28 -top-36 h-[520px] w-[520px] rounded-full" style={{ background: 'radial-gradient(circle, rgba(123,92,250,.45), rgba(76,111,255,0) 70%)' }} />
          <div aria-hidden className="pointer-events-none absolute -bottom-40 -left-20 h-[420px] w-[420px] rounded-full" style={{ background: 'radial-gradient(circle, rgba(76,111,255,.28), rgba(76,111,255,0) 70%)' }} />
          <div className="relative grid items-center gap-12 lg:grid-cols-[1.05fr_1fr]">
            <div className="flex flex-col gap-5">
              <h2 className="display text-3xl font-bold leading-tight tracking-tight text-white sm:text-[46px]">{s.title}</h2>
              <p className="max-w-lg text-lg leading-relaxed text-[#c7d0f0]">{s.subtitle}</p>
              <ul className="grid max-w-lg gap-3 sm:grid-cols-2">
                {s.perks.map((p) => (
                  <li key={p} className="flex items-center gap-2.5 rounded-xl border border-white/10 bg-white/[0.05] px-3.5 py-2.5 text-[14px] text-white">
                    <Check className="h-4 w-4 shrink-0 text-[var(--accent-500)]" aria-hidden />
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

            <div className="relative mx-auto h-[470px] w-full max-w-[440px]" aria-hidden>
              {FLOATERS.map((f) => (
                <span
                  key={f.w}
                  className="lx-anim pointer-events-none absolute z-20 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-sm"
                  style={{ top: f.top, left: f.left, animation: `lxBob ${f.d}s ease-in-out ${f.delay}s infinite` }}
                >
                  <i className="mr-1.5 inline-block h-1.5 w-1.5 rounded-full align-middle" style={{ background: f.c }} />
                  {f.w}
                </span>
              ))}

              {/* Telefon 1: kelime kartı */}
              <div className="absolute left-0 top-10 z-10 w-[205px] -rotate-6 rounded-[34px] border-[6px] border-[var(--navy-700)] bg-[var(--navy-800)] p-3.5 pb-5 shadow-[var(--shadow-navy-glow)]">
                <div className="mb-3 flex items-center gap-2">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src="/logo-icon.png" alt="" width={24} height={24} className="h-6 w-6 rounded-[7px]" />
                  <span className="display text-sm font-semibold text-white">Lexis</span>
                </div>
                <div className="rounded-2xl bg-gradient-to-br from-[#4C6FFF] to-[#7B5CFA] p-3.5 text-white">
                  <div className="text-[10px] font-semibold text-white/70">EN · B2</div>
                  <div className="display mt-0.5 text-[24px] font-semibold">resilient</div>
                </div>
                <ul className="mt-2.5 space-y-1.5">
                  {TRANSLATIONS.map((x) => (
                    <li key={x.l} className="flex items-center gap-2 rounded-xl bg-white/[0.06] px-2.5 py-1.5 text-[11px] text-white/90">
                      <i className="h-1.5 w-1.5 rounded-full" style={{ background: x.c }} />
                      <b className="w-5 text-[10px] text-white/50">{x.l}</b>
                      {x.w}
                    </li>
                  ))}
                </ul>
              </div>

              {/* Telefon 2: quiz */}
              <div className="absolute right-0 top-24 z-10 w-[205px] rotate-6 rounded-[34px] border-[6px] border-[var(--navy-700)] bg-[var(--navy-800)] p-3.5 pb-5 shadow-[var(--shadow-navy-glow)]">
                <div className="mb-2.5 flex items-center justify-between text-[10px] font-semibold text-white/60">
                  <span>3 / 10</span>
                  <span className="rounded-full bg-white/10 px-2 py-0.5">0:12</span>
                </div>
                <div className="mb-3 h-1.5 rounded-full bg-white/10"><div className="h-full w-[30%] rounded-full bg-gradient-to-r from-[#4C6FFF] to-[#7B5CFA]" /></div>
                <div className="display text-[20px] font-semibold text-white">resilient</div>
                <ul className="mt-3 space-y-1.5 text-[11px]">
                  <li className="rounded-xl border border-white/10 bg-white/[0.05] px-3 py-2 text-white/80">kırılgan</li>
                  <li className="rounded-xl border border-[#5FD08B] bg-[#5FD08B]/20 px-3 py-2 font-semibold text-white">dayanıklı ✓</li>
                  <li className="rounded-xl border border-white/10 bg-white/[0.05] px-3 py-2 text-white/80">sessiz</li>
                </ul>
              </div>

              {/* QR kartı */}
              <div className="absolute bottom-0 left-1/2 z-20 hidden w-[150px] -translate-x-1/2 flex-col items-center gap-2 rounded-[20px] bg-white p-3 shadow-xl sm:flex">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/app-qr.svg" alt="lexiswords.com/app" width={96} height={96} className="h-24 w-24" />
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
