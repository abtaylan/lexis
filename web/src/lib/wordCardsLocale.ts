// src/lib/wordCardsLocale.ts — "Kelime Kartı Oluştur" sayfası
// (app/(app)/word-cards/page.tsx) için yerel çeviri sözlüğü.
//
// Kapsam (Aralık 2026, ilk sürüm): tr + en tam; diğer diller tasarım
// onaylandıktan sonra eklenecek, o zamana kadar İngilizce'ye düşer.
// Kartın ÜZERİNDEKİ etiketler (Başlangıç/Anlamı/Örnek...) buradan değil,
// backend'in /word-cards/options -> card_labels alanından gelir (öğrencinin
// ana diline göre, PDF ile birebir aynı).
import type { Locale } from '@/lib/i18n';

export interface WordCardsStrings {
  navLabel: string;
  title: string;
  subtitle: string;
  loading: string;
  loadError: string;
  retry: string;
  step1: string;
  sourceSystem: string;
  sourceSystemDesc: string;
  sourceOwn: string;
  sourceOwnDesc: string;
  wordsTpl: string;
  step2System: string;
  step2Own: string;
  /** CEFR seviye açıklamaları (A1..C1) */
  levelNames: Record<'A1' | 'A2' | 'B1' | 'B2' | 'C1', string>;
  levelAll: string;
  statusAll: string;
  statusLearning: string;
  statusLearned: string;
  emptyOwn: string;
  emptyOwnCta: string;
  step3: string;
  rangeAll: string;
  rangeTpl: string;
  sheetsTpl: string;
  rangeHint: string;
  step4: string;
  tplClassic: string;
  tplClassicDesc: string;
  tplVivid: string;
  tplVividDesc: string;
  tplMinimal: string;
  tplMinimalDesc: string;
  front: string;
  back: string;
  selected: string;
  includeGuide: string;
  includeGuideDesc: string;
  downloadBtn: string;
  generating: string;
  downloadError: string;
  summaryTpl: string;
  tipsTitle: string;
  tips: string[];
  partnersTitle: string;
  partnersDesc: string;
  partnersSoon: string;
  partnerVisit: string;
  sampleFallbackWord: string;
  sampleFallbackMeaning: string;
  sampleFallbackExample: string;
}

const tr: WordCardsStrings = {
  navLabel: 'Kelime Kartları',
  title: 'Kelime Kartı Oluştur',
  subtitle: 'Kelimelerini yazdırılabilir kartlara dönüştür. Kes, kutuna koy, internet olmadan da çalış.',
  loading: 'Yükleniyor…',
  loadError: 'Seçenekler yüklenemedi.',
  retry: 'Tekrar dene',
  step1: '1. Kelimeler nereden gelsin?',
  sourceSystem: 'Lexis kelime havuzu',
  sourceSystemDesc: 'Seviyelere ayrılmış, hazır kelime listesi',
  sourceOwn: 'Kendi listem',
  sourceOwnDesc: 'Kelimelerim sayfasına eklediğin kelimeler',
  wordsTpl: '{n} kelime',
  step2System: '2. Seviye seç',
  step2Own: '2. Hangi kelimeler?',
  levelNames: { A1: 'Başlangıç', A2: 'Temel', B1: 'Orta', B2: 'Orta üstü', C1: 'İleri' },
  levelAll: 'Tüm seviyeler',
  statusAll: 'Tümü',
  statusLearning: 'Öğreniyorum',
  statusLearned: 'Öğrendim',
  emptyOwn: 'Bu dilde listende henüz kelime yok.',
  emptyOwnCta: 'Kelime ekle',
  step3: '3. Kart aralığı',
  rangeAll: 'Hepsi',
  rangeTpl: '{a}–{b}. kartlar',
  sheetsTpl: '{n} yaprak',
  rangeHint: 'Büyük desteleri parça parça basmak daha kolay. Her yaprakta 9 kart var.',
  step4: '4. Kart tasarımını seç',
  tplClassic: 'Klasik',
  tplClassicDesc: 'Beyaz zemin, lacivert çerçeve',
  tplVivid: 'Renkli',
  tplVividDesc: 'Seviye rengiyle dolu ön yüz',
  tplMinimal: 'Sade',
  tplMinimalDesc: 'Mürekkep dostu, not alanlı',
  front: 'Ön yüz',
  back: 'Arka yüz',
  selected: 'Seçili',
  includeGuide: 'Baskı ve çalışma kılavuzu ekle',
  includeGuideDesc: 'İlk sayfaya baskı ayarları ve Leitner kutusu yöntemi eklenir.',
  downloadBtn: 'PDF olarak indir',
  generating: 'PDF hazırlanıyor…',
  downloadError: 'PDF oluşturulamadı, lütfen tekrar dene.',
  summaryTpl: '{cards} kart · {sheets} yaprak · çift taraflı A4',
  tipsTitle: 'Evde yazdırma ipuçları',
  tips: [
    'Yazdırırken ölçeği %100 / "Gerçek boyut" seç, "Sayfaya sığdır" kapalı olsun.',
    'Çift taraflı baskıda "Uzun kenardan çevir" seçeneğini kullan; ön ve arka yüz üst üste gelir.',
    'En iyi sonuç için 250–300 g/m² mat kart (bristol) kâğıdı kullan.',
    'Kesim işaretlerini takip ederek makas ya da maket bıçağıyla kes.',
  ],
  partnersTitle: 'Profesyonel baskı yaptır',
  partnersDesc: 'Kartlarını kalın kartona, köşeleri yuvarlatılmış ve kutulu olarak bastırmak istersen anlaşmalı baskı noktalarımıza PDF dosyanı gönderebilirsin.',
  partnersSoon: 'Anlaşmalı baskı noktaları çok yakında burada olacak.',
  partnerVisit: 'Siteye git',
  sampleFallbackWord: 'resilience',
  sampleFallbackMeaning: 'dayanıklılık, esneklik',
  sampleFallbackExample: 'Her resilience helped her recover quickly.',
};

const en: WordCardsStrings = {
  navLabel: 'Word Cards',
  title: 'Create Word Cards',
  subtitle: 'Turn your words into printable cards. Cut them out, put them in a box and study even without internet.',
  loading: 'Loading…',
  loadError: 'Could not load options.',
  retry: 'Try again',
  step1: '1. Where should the words come from?',
  sourceSystem: 'Lexis word pool',
  sourceSystemDesc: 'Ready-made word list sorted by level',
  sourceOwn: 'My own list',
  sourceOwnDesc: 'Words you added on the Words page',
  wordsTpl: '{n} words',
  step2System: '2. Choose a level',
  step2Own: '2. Which words?',
  levelNames: { A1: 'Beginner', A2: 'Elementary', B1: 'Intermediate', B2: 'Upper-intermediate', C1: 'Advanced' },
  levelAll: 'All levels',
  statusAll: 'All',
  statusLearning: 'Learning',
  statusLearned: 'Learned',
  emptyOwn: 'You have no words in this language yet.',
  emptyOwnCta: 'Add words',
  step3: '3. Card range',
  rangeAll: 'All',
  rangeTpl: 'Cards {a}–{b}',
  sheetsTpl: '{n} sheets',
  rangeHint: 'Printing big decks in parts is easier. Each sheet holds 9 cards.',
  step4: '4. Choose a card design',
  tplClassic: 'Classic',
  tplClassicDesc: 'White card, navy frame',
  tplVivid: 'Vivid',
  tplVividDesc: 'Front filled with the level colour',
  tplMinimal: 'Minimal',
  tplMinimalDesc: 'Ink-friendly, with note lines',
  front: 'Front',
  back: 'Back',
  selected: 'Selected',
  includeGuide: 'Add printing & study guide',
  includeGuideDesc: 'The first page explains print settings and the Leitner box method.',
  downloadBtn: 'Download PDF',
  generating: 'Preparing PDF…',
  downloadError: 'Could not create the PDF, please try again.',
  summaryTpl: '{cards} cards · {sheets} sheets · double-sided A4',
  tipsTitle: 'Printing at home',
  tips: [
    'Set scale to 100% / "Actual size" and turn off "Fit to page".',
    'For double-sided printing choose "Flip on long edge" so fronts and backs line up.',
    'For best results use 250–300 gsm matte card stock.',
    'Cut along the crop marks with scissors or a craft knife.',
  ],
  partnersTitle: 'Get them printed professionally',
  partnersDesc: 'If you want thick, rounded-corner cards in a box, send your PDF to one of our partner print shops.',
  partnersSoon: 'Partner print shops will be listed here very soon.',
  partnerVisit: 'Visit site',
  sampleFallbackWord: 'resilience',
  sampleFallbackMeaning: 'the ability to recover quickly',
  sampleFallbackExample: 'Her resilience helped her recover quickly.',
};

const WORD_CARDS_L: Partial<Record<Locale, WordCardsStrings>> = { tr, en };

export function wordCardsStrings(locale: Locale): WordCardsStrings {
  return WORD_CARDS_L[locale] ?? en;
}

// Kenar çubuğu etiketi — menü her dilde görüneceği için 13 dilin hepsi var.
export const WORD_CARDS_NAV_LABEL: Record<Locale, string> = {
  tr: 'Kelime Kartları',
  en: 'Word Cards',
  de: 'Wortkarten',
  fr: 'Cartes de mots',
  es: 'Tarjetas de palabras',
  it: 'Schede di parole',
  pt: 'Cartões de palavras',
  ru: 'Карточки слов',
  nl: 'Woordkaarten',
  ar: 'بطاقات الكلمات',
  ja: '単語カード',
  ko: '단어 카드',
  zh: '单词卡片',
};
