// src/widgets/widgetStrings.ts — Android ana ekran widget'ı metinleri (13 dil).
// Widget, React bağlamının dışında (headless JS) çalıştığı için useLocale()
// kullanılamaz; bu yüzden metinler burada düz bir sözlük olarak tutulur.

export type WidgetLocale =
  | 'tr' | 'en' | 'ar' | 'ru' | 'de' | 'fr' | 'es' | 'it' | 'ja' | 'pt' | 'nl' | 'ko' | 'zh';

export interface WidgetStrings {
  title: string;
  quiz: string;
  /** Giriş yok / veri henüz alınamadı. */
  open: string;
  /** Bu dil çifti için günün kelimesi henüz hazır değil. */
  soon: string;
  streak: (n: number) => string;
}

export const WIDGET_STRINGS: Record<WidgetLocale, WidgetStrings> = {
  tr: {
    title: 'Günün Kelimesi',
    quiz: 'Hızlı Quiz',
    open: "Günün kelimesini görmek için Lexis'i aç",
    soon: 'Yakında',
    streak: (n) => `${n} gün seri`,
  },
  en: {
    title: 'Word of the Day',
    quiz: 'Quick Quiz',
    open: "Open Lexis to see today's word",
    soon: 'Coming soon',
    streak: (n) => `${n} day streak`,
  },
  ar: {
    title: 'كلمة اليوم',
    quiz: 'اختبار سريع',
    open: 'افتح Lexis لعرض كلمة اليوم',
    soon: 'قريبًا',
    streak: (n) => `${n} أيام متتالية`,
  },
  ru: {
    title: 'Слово дня',
    quiz: 'Быстрый тест',
    open: 'Откройте Lexis, чтобы увидеть слово дня',
    soon: 'Скоро',
    streak: (n) => `${n} дн. подряд`,
  },
  de: {
    title: 'Wort des Tages',
    quiz: 'Schnelles Quiz',
    open: 'Öffne Lexis für das heutige Wort',
    soon: 'Demnächst',
    streak: (n) => `${n} Tage in Folge`,
  },
  fr: {
    title: 'Mot du jour',
    quiz: 'Quiz rapide',
    open: 'Ouvre Lexis pour voir le mot du jour',
    soon: 'Bientôt',
    streak: (n) => `${n} jours d'affilée`,
  },
  es: {
    title: 'Palabra del día',
    quiz: 'Quiz rápido',
    open: 'Abre Lexis para ver la palabra de hoy',
    soon: 'Próximamente',
    streak: (n) => `${n} días seguidos`,
  },
  it: {
    title: 'Parola del giorno',
    quiz: 'Quiz veloce',
    open: 'Apri Lexis per vedere la parola di oggi',
    soon: 'Prossimamente',
    streak: (n) => `${n} giorni di fila`,
  },
  ja: {
    title: '今日の単語',
    quiz: 'ミニクイズ',
    open: 'Lexisを開いて今日の単語を見る',
    soon: '近日公開',
    streak: (n) => `${n}日連続`,
  },
  pt: {
    title: 'Palavra do dia',
    quiz: 'Quiz rápido',
    open: 'Abre o Lexis para ver a palavra de hoje',
    soon: 'Em breve',
    streak: (n) => `${n} dias seguidos`,
  },
  nl: {
    title: 'Woord van de dag',
    quiz: 'Snelle quiz',
    open: 'Open Lexis voor het woord van vandaag',
    soon: 'Binnenkort',
    streak: (n) => `${n} dagen op rij`,
  },
  ko: {
    title: '오늘의 단어',
    quiz: '빠른 퀴즈',
    open: 'Lexis를 열어 오늘의 단어를 확인하세요',
    soon: '곧 제공',
    streak: (n) => `${n}일 연속`,
  },
  zh: {
    title: '每日一词',
    quiz: '快速测验',
    open: '打开 Lexis 查看今日单词',
    soon: '即将推出',
    streak: (n) => `连续${n}天`,
  },
};

export function widgetStringsFor(code: string | null | undefined): WidgetStrings {
  const key = (code ?? 'tr') as WidgetLocale;
  return WIDGET_STRINGS[key] ?? WIDGET_STRINGS.tr;
}

export function isRtlLocale(code: string | null | undefined): boolean {
  return code === 'ar';
}
