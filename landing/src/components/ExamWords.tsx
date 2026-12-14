'use client';

// ExamWords.tsx — "Sınav kelime listeleri" bölümü (15 Aralık 2026): 3100+ sınav kelimesi, 4 sınav listesi,
// oyunlarda "Sınav Listesi" + Harf Çemberi + basılabilir kart. Metinler landingPlus.ts (13 dil).
import { useLocale } from '@/lib/i18n';
import { EXAMWORDS } from '@/lib/landingPlus';
import { Reveal } from './Reveal';

const STATS = ['50.000+', '4.000+', '20'];
const EXAMS = ['YDS', 'YÖKDİL', 'IELTS', 'TOEFL'];

export function ExamWords() {
  const { locale } = useLocale();
  const x = EXAMWORDS[locale] ?? EXAMWORDS.en;
  return (
    <section id="exam-words" className="mx-auto max-w-6xl px-5 py-16">
      <Reveal className="text-white">
        <div className="rounded-3xl p-8 sm:p-12" style={{ background: 'var(--navy-900, #0B1330)' }}>
          <h2 className="display text-3xl font-bold tracking-tight sm:text-4xl">{x.t}</h2>
          <p className="mt-3 max-w-2xl text-lg text-white/70">{x.d}</p>
          <ul className="mt-6 flex flex-wrap gap-2" aria-label={EXAMS.join(', ')}>
            {EXAMS.map((e) => (
              <li key={e} className="rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-sm font-semibold">{e}</li>
            ))}
          </ul>
          <dl className="mt-8 grid gap-4 sm:grid-cols-3">
            {STATS.map((s, i) => (
              <div key={s} className="rounded-2xl border border-white/15 bg-white/5 p-5">
                <dt className="display text-4xl font-bold tabular-nums">{s}</dt>
                <dd className="mt-1 text-sm text-white/70">{x.l[i]}</dd>
              </div>
            ))}
          </dl>
        </div>
      </Reveal>
    </section>
  );
}
