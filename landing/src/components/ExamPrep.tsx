'use client';

// ExamPrep.tsx — Sınav hazırlık (20 sınav) bölümü, 13 Aralık 2026 yeniden tasarım: sınav adları iki yönde kayan şerit,
// sayılar görününce yukarı sayar, üç destek maddesi ışıklı kart. Metinler eski anahtarlardan; hareket reduced-motion'a uyar.
import { useEffect, useRef, useState } from 'react';
import { ClipboardList, Radio, BarChart3, CalendarCheck, Crown, Layers, ArrowRight } from 'lucide-react';
import { useLocale } from '@/lib/i18n';
import { REGISTER_URL } from '@/lib/config';
import { EXAM_CENTER } from '@/lib/examCenterStrings';
import { EXAMWORDS } from '@/lib/landingPlus';
import { Reveal } from './Reveal';
import { MagneticButton } from './MagneticButton';

// "12.000+", "12,000+", "12 000+" gibi binlik ayraçlı değerleri doğru sayar: tüm rakamlar tek sayı, ayraç korunur.
function parseStat(value: string) {
  const m = /^(\D*?)(\d[\d.,\u00a0\u202f ]*\d|\d)(.*)$/.exec(value.trim());
  if (!m) return null;
  const sepMatch = /[^\d]/.exec(m[2]);
  return { pre: m[1], target: parseInt(m[2].replace(/\D/g, ''), 10), sep: sepMatch ? sepMatch[0] : '', post: m[3] };
}
function fmt(n: number, sep: string) {
  const s = String(n);
  return sep ? s.replace(/\B(?=(\d{3})+(?!\d))/g, sep) : s;
}

function CountUp({ value }: { value: string }) {
  const parsed = parseStat(value);
  const target = parsed ? parsed.target : 0;
  const [n, setN] = useState(target);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!target || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const el = ref.current;
    if (!el) return;
    let raf = 0;
    const io = new IntersectionObserver(([en]) => {
      if (!en.isIntersecting) return;
      io.disconnect();
      const t0 = performance.now();
      const step = (now: number) => {
        const p = Math.min(1, (now - t0) / 1200);
        setN(Math.round(target * (1 - Math.pow(1 - p, 3))));
        if (p < 1) raf = requestAnimationFrame(step);
      };
      setN(0);
      raf = requestAnimationFrame(step);
    });
    io.observe(el);
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
  }, [target]);

  // Sayı olmayan değerler ("Kişiye özel") sayılmaz; daha küçük punto ve satır sonu ile sığar.
  const text = parsed ? `${parsed.pre}${fmt(n, parsed.sep)}${parsed.post}` : value;
  return (
    <div ref={ref} aria-label={value} className={`display font-bold leading-tight text-white tabular-nums ${parsed ? 'text-3xl sm:text-4xl' : 'text-2xl sm:text-3xl break-words'}`}>
      {text}
    </div>
  );
}


/** Örnek sınav sorusu (etkileşimli): seçince doğru/yanlış gösterir, 2,2 sn sonra sıfırlanır. İçerik uygulamanın örnek ekranıdır, çevrilmez. */
function ExamMock() {
  const OPTIONS = ['postpone', 'postponed', 'postponing', 'to postpone'];
  const CORRECT = 1;
  const [picked, setPicked] = useState<number | null>(null);

  useEffect(() => {
    if (picked === null) return;
    const id = window.setTimeout(() => setPicked(null), 2200);
    return () => window.clearTimeout(id);
  }, [picked]);

  return (
    <div className="relative rounded-[28px] border border-white/10 bg-[#0d1638] p-6 shadow-[0_30px_80px_-30px_rgba(76,111,255,0.55)]">
      <div className="flex items-center justify-between text-xs font-semibold text-white/60">
        <span className="rounded-full bg-white/10 px-3 py-1 text-white/85">YDS · Grammar</span>
        <span>7 / 20</span>
        <span className="rounded-full bg-white/10 px-3 py-1">12:40</span>
      </div>
      <div className="mt-4 h-1.5 rounded-full bg-white/10"><div className="h-full w-[35%] rounded-full bg-gradient-to-r from-[#4C6FFF] to-[#7B5CFA]" /></div>
      <p className="display mt-6 text-xl font-semibold leading-snug text-white">
        Despite the heavy rain, the match was not <span className="mx-1 inline-block min-w-[92px] border-b-2 border-dashed border-white/40 text-center text-[#9BB0FF]">{picked !== null ? OPTIONS[picked] : '\u00a0'}</span>.
      </p>
      <ul className="mt-5 grid gap-2.5 sm:grid-cols-2">
        {OPTIONS.map((o, i) => {
          const done = picked !== null;
          const right = done && i === CORRECT;
          const wrong = done && picked === i && i !== CORRECT;
          return (
            <li key={o}>
              <button
                type="button"
                disabled={done}
                onClick={() => setPicked(i)}
                className={`flex w-full items-center justify-between rounded-2xl border px-4 py-3 text-start text-sm font-medium transition ${right ? 'border-[#5FD08B] bg-[#5FD08B]/20 text-white' : wrong ? 'border-[#F27B7B] bg-[#F27B7B]/20 text-white' : 'border-white/10 bg-white/[0.04] text-white/85 hover:border-white/30 hover:bg-white/[0.09]'}`}
              >
                <span><b className="mr-2 text-white/40">{String.fromCharCode(65 + i)}</b>{o}</span>
                {right && <span aria-hidden>✓</span>}
                {wrong && <span aria-hidden>✕</span>}
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export function ExamPrep() {
  const { t, locale } = useLocale();
  const c = EXAM_CENTER[locale] ?? EXAM_CENTER.en;
  const w = EXAMWORDS[locale] ?? EXAMWORDS.en;

  const stats = [
    { value: t('examStat1Value'), label: t('examStat1Label') },
    { value: t('examStat2Value'), label: t('examStat2Label') },
    { value: t('examStat3Value'), label: t('examStat3Label') },
    { value: t('examStat4Value'), label: t('examStat4Label') },
  ];
  const exams = [
    'YDS', 'YÖKDİL', 'TOEFL', 'IELTS', 'DELF', 'TCF', 'DELE', 'SIELE', 'Goethe', 'TestDaF',
    'CELI', 'CILS', 'CAPLE', 'Celpe-Bras', 'JLPT', 'TOPIK', 'TORFL', 'HSK', 'NT2', t('examArabicName'),
  ];
  const cards = [
    { icon: ClipboardList, t: c.c1t, d: c.c1d, grad: 'from-[#4C6FFF] to-[#7B5CFA]' },
    { icon: Radio, t: c.c2t, d: c.c2d, grad: 'from-[#EF4444] to-[#F97316]' },
    { icon: BarChart3, t: c.c3t, d: c.c3d, grad: 'from-[#10B981] to-[#06B6D4]' },
    { icon: CalendarCheck, t: c.c4t, d: c.c4d, grad: 'from-[#F59E0B] to-[#EC4899]' },
  ];
  const plans = [
    { n: c.bronze, q: 40, col: '#CD7F32' },
    { n: c.silver, q: 60, col: '#B8C0CC' },
    { n: c.gold, q: 80, col: '#F5C542' },
  ];
  const wordStats = ['50.000+', '4.000+', '20'];
  const rowA = exams.slice(0, 10);
  const rowB = exams.slice(10);
  const chip = (name: string, k: string) => (
    <span key={k} className="whitespace-nowrap rounded-full border border-white/15 bg-white/[0.06] px-5 py-2.5 text-sm font-semibold text-white/85 transition hover:border-[#9BB0FF] hover:text-white">{name}</span>
  );

  return (
    <section id="exam-prep" className="relative overflow-hidden py-24" style={{ background: 'linear-gradient(180deg, transparent, rgba(76,111,255,0.08) 40%, transparent)' }}>
      <div className="mx-auto max-w-6xl px-5">
        <div className="grid items-center gap-12 lg:grid-cols-[1.05fr_1fr]">
          <div>
            <Reveal>
              <span className="inline-flex rounded-full border border-white/15 bg-white/[0.06] px-3.5 py-1.5 text-xs font-semibold text-white/80">{t('examBadge')}</span>
              <h2 className="display mt-5 text-3xl font-bold tracking-tight text-white sm:text-5xl">{t('examTitle')}</h2>
              <p className="mt-4 max-w-xl text-lg text-white/70">{t('examSubtitle')}</p>
            </Reveal>
            <div className="mt-8 grid grid-cols-2 gap-6 border-y border-white/10 py-7">
              {stats.map((s) => (
                <div key={s.label}>
                  <CountUp value={s.value} />
                  <div className="mt-1 text-xs leading-snug text-white/55">{s.label}</div>
                </div>
              ))}
            </div>
          </div>
          <Reveal variant="scale"><ExamMock /></Reveal>
        </div>
      </div>

      <div className="mt-10 grid gap-3 overflow-hidden" aria-label={t('examListTitle')}>
        <div className="lx-track flex w-max gap-3">{[...rowA, ...rowA].map((n, k) => chip(n, `a${k}`))}</div>
        <div className="lx-track lx-rev flex w-max gap-3">{[...rowB, ...rowB, ...rowB].map((n, k) => chip(n, `b${k}`))}</div>
      </div>

      <div className="mx-auto mt-14 max-w-6xl px-5">
        <Reveal>
          <span className="inline-flex rounded-full border border-white/15 bg-white/[0.06] px-3.5 py-1.5 text-xs font-semibold text-white/80">{c.badge}</span>
          <h3 className="display mt-4 max-w-3xl text-2xl font-bold tracking-tight text-white sm:text-3xl">{c.title}</h3>
          <p className="mt-2 max-w-2xl text-base text-white/65">{c.sub}</p>
        </Reveal>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {cards.map((k, i) => (
            <Reveal key={k.t} delay={i * 70}>
              <div className="spot h-full rounded-3xl p-5">
                <div className={`flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br ${k.grad} text-white`}><k.icon className="h-5 w-5" /></div>
                <h4 className="mt-4 text-base font-semibold text-white">{k.t}</h4>
                <p className="mt-2 text-sm leading-relaxed text-white/60">{k.d}</p>
                {i === 0 && (
                  <div className="mt-3 border-t border-white/10 pt-3">
                    <p className="text-xs leading-relaxed text-white/50">{t('examPoint1Desc')}</p>
                    <p className="mt-2 text-[11px] font-semibold text-white/70">{t('examListTitle')}</p>
                    <div className="mt-1.5 flex flex-wrap gap-1">
                      {exams.slice(2, 12).map((n) => (<span key={n} className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-semibold text-white/75">{n}</span>))}
                      <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-semibold text-white/75">+{exams.length - 12}</span>
                    </div>
                  </div>
                )}
              </div>
            </Reveal>
          ))}
        </div>

        <div className="mt-5 grid gap-4 lg:grid-cols-2">
          <Reveal>
            <div className="h-full rounded-3xl border border-white/10 bg-white/[0.04] p-6">
              <p className="flex items-center gap-2 text-sm font-semibold text-white"><Crown className="h-4 w-4 text-[#F5C542]" />{c.plansTitle}</p>
              <div className="mt-4 grid grid-cols-3 gap-3">
                {plans.map((p) => (
                  <div key={p.n} className="rounded-2xl border border-white/10 bg-white/[0.04] p-3 text-center">
                    <p className="text-xs font-bold" style={{ color: p.col }}>{p.n}</p>
                    <p className="display text-3xl font-bold text-white">{p.q}</p>
                    <p className="text-[11px] text-white/50">{c.questions}</p>
                  </div>
                ))}
              </div>
              <p className="mt-4 text-xs text-white/45">{c.soon}</p>
            </div>
          </Reveal>
          <Reveal delay={80}>
            <div className="h-full rounded-3xl border border-white/10 bg-white/[0.04] p-6">
              <p className="flex items-center gap-2 text-sm font-semibold text-white"><Layers className="h-4 w-4 text-[#9BB0FF]" />{w.t}</p>
              <div className="mt-4 grid grid-cols-3 gap-3">
                {wordStats.map((v, i) => (
                  <div key={v} className="rounded-2xl border border-white/10 bg-white/[0.04] p-3 text-center">
                    <p className="display text-2xl font-bold tabular-nums text-white">{v}</p>
                    <p className="mt-0.5 text-[11px] leading-tight text-white/55">{w.l[i]}</p>
                  </div>
                ))}
              </div>
              <p className="mt-4 text-xs leading-relaxed text-white/50">{w.d}</p>
            </div>
          </Reveal>
        </div>

        <MagneticButton href={REGISTER_URL} className="mt-10 items-center gap-2 rounded-full bg-white px-7 py-3.5 font-semibold text-[var(--navy-900)] shadow-lg">
          {t('examCta')}
          <ArrowRight className="h-4 w-4 rtl:rotate-180" />
        </MagneticButton>
      </div>
    </section>
  );
}
