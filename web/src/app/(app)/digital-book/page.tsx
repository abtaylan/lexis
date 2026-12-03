'use client';

// Lexo & Lexa — Dijital Kitap yer tutucu sayfası. Dijital kitap özelliği (ayrı
// sohbette geliştiriliyor) hazır olunca BU DOSYA gerçek sayfayla DEĞİŞTİRİLİR
// (birleştirme çakışmasında o sohbetin sürümü tutulmalı).
import { ComingSoon } from '@/components/ComingSoon';
import type { Locale } from '@/lib/i18n';

const TITLE: Record<Locale, string> = {
  tr: "Dijital Kitap",
  en: "Digital Book",
  ko: "디지털 북",
  zh: "电子书",
  nl: "Digitaal boek",
  ar: "الكتاب الرقمي",
  ru: "Цифровая книга",
  de: "Digitales Buch",
  fr: "Livre numérique",
  es: "Libro digital",
  it: "Libro digitale",
  ja: "デジタルブック",
  pt: "Livro digital",
};

export default function Page() {
  return <ComingSoon title={TITLE} who="lexa" pose="dusunuyor" />;
}
