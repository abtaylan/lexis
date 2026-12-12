// Hakkımızda — 13 Aralık 2026: ana sayfayla aynı koyu tema; rakamlar uygulamadaki gerçek kapsamdan
// (13 arayüz dili, 14 oyun modu, 20 sınav türü, 950+ gramer konusu, 12.000+ sınav sorusu).
import type { Metadata } from 'next';
import Link from 'next/link';
import { BookOpenCheck, Gamepad2, GraduationCap, Mail, MapPin, Phone, Repeat2, Sparkles, Trophy, Baby } from 'lucide-react';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { SpotlightLayer } from '@/components/SpotlightLayer';
import { WorldBackdrop } from '@/components/WorldBackdrop';
import { APP_STORE_URL, COMPANY_INFO, PLAY_STORE_URL, REGISTER_URL } from '@/lib/config';

export const metadata: Metadata = {
  title: 'Hakkımızda — Lexis',
  description:
    'Lexis; 13 dilde arayüz, 14 oyun modu, 20 sınav türü ve çocuklar için Lexo & Lexa dünyasıyla kelime öğrenmeyi alışkanlığa dönüştüren bir dil öğrenme uygulamasıdır.',
};

const STATS = [
  { value: '13', label: 'arayüz dili' },
  { value: '14', label: 'oyun modu' },
  { value: '20', label: 'sınav türü' },
  { value: '950+', label: 'gramer konusu' },
];

const LANGS = ['Türkçe', 'English', 'العربية', 'Русский', 'Deutsch', 'Français', 'Español', 'Italiano', '日本語', 'Português', 'Nederlands', '한국어', '中文'];

const FEATURES = [
  { icon: BookOpenCheck, title: 'Kişisel kelime listesi', desc: 'Kelimelerini kendin ekle, kartlarla çalış; öğrendiklerin listende ilerler.' },
  { icon: Repeat2, title: 'Tekrar programı', desc: 'Günlük çalışma programı, unutmaya yaklaşan kelimeleri doğru zamanda önüne getirir.' },
  { icon: Gamepad2, title: '14 oyun modu', desc: 'Yazma, eşleştirme, dinleme, sprint ve daha fazlası: aynı kelimeler farklı oyunlarla pekişir.' },
  { icon: Sparkles, title: 'Pekiştir', desc: 'Yanlış yaptığın kelimeler ayrı bir çalışma alanına toplanır ve oyunlarla yeniden önüne gelir.' },
  { icon: GraduationCap, title: 'Sınav hazırlık', desc: 'YDS, YÖKDİL, TOEFL, IELTS, DELF, JLPT, HSK ve diğer toplam 20 sınav için 12.000+ soru.' },
  { icon: Trophy, title: 'Rozet, seviye ve liderlik', desc: 'Rozetler, seviye (XP) ve liderlik tablosu çalışmayı alışkanlığa dönüştürür.' },
];

export default function AboutPage() {
  return (
    <div className="dark-page">
      <SpotlightLayer />
      <Header alwaysDark />
      <main className="relative overflow-hidden">
        <WorldBackdrop opacity={0.12} />

        <section className="relative mx-auto max-w-5xl px-5 pb-10 pt-20 sm:pt-28">
          <h1 className="display max-w-3xl text-4xl font-bold tracking-tight text-white sm:text-6xl">
            Kelimeleri ezberlemek yerine, oynayarak öğren.
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-white/70">
            Lexis; kişisel kelime listeni, günlük çalışma programını ve arkadaşlarınla yarışabildiğin oyunları tek bir yerde
            birleştiren bir dil öğrenme uygulamasıdır. iOS, Android ve web&apos;de aynı hesapla kullanılır.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href={REGISTER_URL} className="rounded-full bg-white px-6 py-3 text-sm font-semibold text-[var(--navy-900)] transition hover:bg-white/90">Ücretsiz başla</a>
            <a href={APP_STORE_URL} target="_blank" rel="noopener noreferrer" className="rounded-full border border-white/20 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/10">App Store</a>
            <a href={PLAY_STORE_URL} target="_blank" rel="noopener noreferrer" className="rounded-full border border-white/20 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/10">Google Play</a>
          </div>
        </section>

        <section className="relative mx-auto max-w-5xl px-5 py-8">
          <dl className="grid grid-cols-2 gap-6 border-y border-white/10 py-8 sm:grid-cols-4">
            {STATS.map((s) => (
              <div key={s.label}>
                <dt className="display text-4xl font-bold tabular-nums text-white">{s.value}</dt>
                <dd className="mt-1 text-sm text-white/60">{s.label}</dd>
              </div>
            ))}
          </dl>
          <ul aria-label="Arayüz dilleri" className="mt-6 flex flex-wrap gap-2">
            {LANGS.map((l) => (
              <li key={l} className="rounded-full border border-white/15 bg-white/[0.06] px-4 py-1.5 text-sm font-medium text-white/85">{l}</li>
            ))}
          </ul>
        </section>

        <section className="relative mx-auto max-w-5xl px-5 py-12">
          <h2 className="display text-2xl font-bold text-white sm:text-3xl">Lexis neler sunar?</h2>
          <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map(({ icon: Icon, title, desc }) => (
              <li key={title} className="spot rounded-3xl border border-white/10 bg-white/[0.04] p-6">
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#4C6FFF]/20 text-[#9BB0FF]"><Icon className="h-5 w-5" aria-hidden /></span>
                <h3 className="display mt-4 text-lg font-semibold text-white">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-white/65">{desc}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className="relative mx-auto max-w-5xl px-5 py-6">
          <div className="flex flex-col gap-5 rounded-[28px] bg-[#FFC83D] p-8 text-[#14286E] sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-4">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/50"><Baby className="h-6 w-6" aria-hidden /></span>
              <div>
                <h2 className="display text-2xl font-bold">Lexis Çocuk</h2>
                <p className="mt-1 max-w-xl text-[15px] font-semibold leading-relaxed">
                  Lexo &amp; Lexa ile hikâyeler, oyunlar ve rozetlerden oluşan, çocuklara özel ayrı bir alan.
                </p>
              </div>
            </div>
            <Link href="/cocuk" className="shrink-0 rounded-full bg-[#14286E] px-6 py-3 text-center text-sm font-bold text-white">Lexis Çocuk&apos;a git</Link>
          </div>
        </section>

        <section className="relative mx-auto grid max-w-5xl gap-4 px-5 py-12 md:grid-cols-2">
          <div className="rounded-3xl border border-white/10 bg-white/[0.04] p-6">
            <h2 className="display text-xl font-semibold text-white">Kim işletiyor?</h2>
            <p className="mt-3 text-[15px] leading-relaxed text-white/70">
              Lexis&apos;in geliştirilmesi, ürün yönetimi ve ticari/yasal işletmeciliği (vergi mükellefi) {COMPANY_INFO.legalName} tarafından
              yürütülmektedir.
            </p>
          </div>
          <div id="contact" className="rounded-3xl border border-white/10 bg-white/[0.04] p-6">
            <h2 className="display text-xl font-semibold text-white">İletişim</h2>
            <ul className="mt-3 space-y-2.5 text-[15px] text-white/75">
              <li className="flex items-start gap-3"><Mail className="mt-0.5 h-4 w-4 shrink-0 text-[#9BB0FF]" aria-hidden /><a href={`mailto:${COMPANY_INFO.email}`} className="hover:text-white">{COMPANY_INFO.email}</a></li>
              <li className="flex items-start gap-3"><Phone className="mt-0.5 h-4 w-4 shrink-0 text-[#9BB0FF]" aria-hidden /><a href={`tel:${COMPANY_INFO.phone.replace(/\s/g, '')}`} className="hover:text-white">{COMPANY_INFO.phone}</a></li>
              <li className="flex items-start gap-3"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#9BB0FF]" aria-hidden /><span>{COMPANY_INFO.address}</span></li>
            </ul>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
