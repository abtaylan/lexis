// Kalıplar (Collocations) bölümünün menü/başlık adı — her dilde kendi karşılığı (31 Aralık 2026).
const L: Record<string, string> = {
  tr: 'Kalıplar', en: 'Collocations', ar: 'التعابير المتلازمة', ru: 'Устойчивые сочетания', de: 'Kollokationen',
  fr: 'Collocations', es: 'Colocaciones', it: 'Collocazioni', ja: '連語（コロケーション）', pt: 'Colocações',
  nl: 'Collocaties', ko: '연어 표현', zh: '固定搭配',
};
export const collocLabel = (locale: string) => L[locale] ?? L.en;
