// src/i18n/teachLinkStrings.ts — Kişisel tekrar metinleri (13 dil). Web: web/src/lib/teachLinkStrings.ts.
import type { Locale } from '@/i18n';

const KEYS = ['focusTitle', 'focusWords', 'focusSections'] as const;
export type TeachLinkStrings = Record<(typeof KEYS)[number], string>;

// Sıra KEYS ile aynı.
const VALUES: Record<Locale, string[]> = {
  tr: ["Sana özel tekrar", "Zorlandığın kelimeler", "Zayıf olduğun bölümler"],
  en: ["Your personal review", "Words you struggled with", "Your weaker sections"],
  ar: ["مراجعتك الخاصة", "كلمات وجدت صعوبة فيها", "الأقسام الأضعف لديك"],
  ru: ["Личное повторение", "Слова, вызвавшие трудности", "Слабые разделы"],
  de: ["Deine persönliche Wiederholung", "Schwierige Wörter", "Deine schwächeren Bereiche"],
  fr: ["Ta révision personnelle", "Mots difficiles pour toi", "Tes parties les plus faibles"],
  es: ["Tu repaso personal", "Palabras que te costaron", "Tus partes más flojas"],
  it: ["Il tuo ripasso personale", "Parole difficili per te", "Le tue parti più deboli"],
  ja: ["あなた向けの復習", "苦手な単語", "弱い分野"],
  pt: ["Sua revisão pessoal", "Palavras difíceis para você", "Suas partes mais fracas"],
  nl: ["Jouw persoonlijke herhaling", "Woorden die je lastig vond", "Je zwakkere onderdelen"],
  ko: ["맞춤 복습", "어려웠던 단어", "약한 영역"],
  zh: ["你的专属复习", "你觉得难的单词", "你的薄弱部分"],
};

export function teachLinkT(locale: Locale): TeachLinkStrings {
  const values = VALUES[locale] ?? VALUES.en;
  return Object.fromEntries(KEYS.map((k, i) => [k, values[i]])) as TeachLinkStrings;
}
