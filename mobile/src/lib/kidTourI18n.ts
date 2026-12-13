// mobile/src/lib/kidTourI18n.ts — Dünya Turu ders metinlerini 13 arayüz diline çevirir (13 Aralık 2026).
// tr ve en kaynak veride (kidTourData.ts) var; diğer 11 dil kidTourI18nA/B.ts içinde. Eksik metin İngilizceye düşer.
// Ders, cid ile kavrama bağlanır: 'e:<kavram>' (İngilizce MEB) veya 'c:<sıra>' (CEFR). MEB konu başlığı İngilizce yapı adıdır.
import { T_AR, T_RU, T_DE, T_FR, T_ES, type TourI18n } from '@/lib/kidTourI18nA';
import { T_IT, T_JA, T_PT, T_NL, T_KO, T_ZH } from '@/lib/kidTourI18nB';
import { HI_AR, HI_RU, HI_DE, HI_FR, HI_ES, type TourI18nHi } from '@/lib/kidTourI18nHiA';
import { HI_IT, HI_JA, HI_PT, HI_NL, HI_KO, HI_ZH } from '@/lib/kidTourI18nHiB';
import type { TourLesson } from '@/lib/kidTourData';
import { exGloss } from '@/lib/kidExGloss';

// EN_CONCEPTS (kidTourData.ts) ile aynı sıra.
export const RULE_KEYS = [
  'artic', 'demo', 'who', 'where', 'name', 'imper', 'tobe', 'howmany', 'quant', 'poss', 'canper', 'havegot', 'there', 'likes', 'wh', 'sp',
  'pprog', 'will', 'goingto', 'must', 'should', 'past', 'usedto', 'pastprog', 'pperf', 'comp', 'sup', 'tags', 'cond', 'gerund', 'describe',
];

export const TOUR_I18N: Record<string, TourI18n> = {
  ar: T_AR, ru: T_RU, de: T_DE, fr: T_FR, es: T_ES, it: T_IT, ja: T_JA, pt: T_PT, nl: T_NL, ko: T_KO, zh: T_ZH,
};

const HI_I18N: Record<string, TourI18nHi> = {
  ar: HI_AR, ru: HI_RU, de: HI_DE, fr: HI_FR, es: HI_ES, it: HI_IT, ja: HI_JA, pt: HI_PT, nl: HI_NL, ko: HI_KO, zh: HI_ZH,
};

export interface LessonText {
  title: string;
  rule?: string;
  gloss?: string;
}

/** Dersin başlık, kural ve cümle anlamını arayüz diline göre verir. */
export function lessonText(lesson: TourLesson, locale: string): LessonText {
  const conceptId = lesson.cid?.startsWith('e:') ? lesson.cid.slice(2) : undefined; // MEB/İngilizce: örnek cümle çevirisi kidExGloss.ts'te
  if (locale === 'tr') return { title: lesson.title, rule: lesson.rule, gloss: lesson.gloss ?? (conceptId ? exGloss(conceptId, 'tr') : undefined) };
  const base: LessonText = { title: lesson.titleEn, rule: lesson.ruleEn, gloss: lesson.glossEn ?? (conceptId ? exGloss(conceptId, locale) : undefined) };
  const pack = TOUR_I18N[locale];
  if (!pack || !lesson.cid) return base;
  const [kind, id] = lesson.cid.split(':');
  if (kind === 'e') {
    const i = RULE_KEYS.indexOf(id);
    return { ...base, rule: (i >= 0 ? pack.rule[i] : undefined) ?? base.rule };
  }
  const i = Number(id);
  // 0–35: A1–B1 (pack), 36–71: B2–C2 (HI_I18N)
  if (i >= 36) {
    const hi = HI_I18N[locale];
    return { title: hi?.title[i - 36] ?? base.title, rule: base.rule, gloss: hi?.gloss[i - 36] ?? base.gloss };
  }
  return { title: pack.title[i] ?? base.title, rule: base.rule, gloss: pack.gloss[i] ?? base.gloss };
}
