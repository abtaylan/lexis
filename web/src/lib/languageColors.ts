// Lexis dil renkleri — 13 dilin her biri için ayırt edici bir etiket/rozet rengi.
// 29 Kasım 2026: Felemenkçe (nl) 13. dil olarak eklendi, turuncu (#FB8C00) atandı;
// diğer 12 dilin hiçbiriyle çakışmıyor. Web / mobil / landing'de AYNI değerler
// kasıtlı olarak ayrı dosyalarda tutuluyor (projenin "küçük sabitler duplike
// edilir" kuralı) — birini değiştirirsen üçünü de güncelle.
export const LANGUAGE_COLORS: Record<string, string> = {
  tr: '#E53935',
  en: '#1E88E5',
  de: '#546E7A',
  fr: '#5C6BC0',
  es: '#D81B60',
  it: '#43A047',
  pt: '#00897B',
  ru: '#283593',
  ar: '#6D4C41',
  ja: '#C0CA33',
  ko: '#00ACC1',
  zh: '#8E24AA',
  nl: '#FB8C00',
};

export function getLanguageColor(code: string | null | undefined): string {
  return (code && LANGUAGE_COLORS[code]) || '#78909C';
}
