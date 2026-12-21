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
  // Wear OS saat uygulaması metinleri (saat, arayüz dilini telefondan alır)
  notEnough: string;
  again: string;
  score: string;
  // Android Auto (araçta dinleme)
  autoRoot: string;
}

export const WIDGET_STRINGS: Record<WidgetLocale, WidgetStrings> = {
  tr: {
    title: 'Günün Kelimesi',
    quiz: 'Hızlı Quiz',
    open: "Günün kelimesini görmek için Lexis'i aç",
    soon: 'Yakında',
    streak: (n) => `${n} gün seri`,
    notEnough: 'Quiz için biraz daha kelime gerek',
    again: 'Tekrar',
    score: 'Skor',
    autoRoot: 'Müzikle Öğren',
  },
  en: {
    title: 'Word of the Day',
    quiz: 'Quick Quiz',
    open: "Open Lexis to see today's word",
    soon: 'Coming soon',
    streak: (n) => `${n} day streak`,
    notEnough: 'Need a few more words for a quiz',
    again: 'Again',
    score: 'Score',
    autoRoot: 'Learn with Music',
  },
  ar: {
    title: 'كلمة اليوم',
    quiz: 'اختبار سريع',
    open: 'افتح Lexis لعرض كلمة اليوم',
    soon: 'قريبًا',
    streak: (n) => `${n} أيام متتالية`,
    notEnough: 'نحتاج المزيد من الكلمات للاختبار',
    again: 'مرة أخرى',
    score: 'النتيجة',
    autoRoot: 'تعلّم بالموسيقى',
  },
  ru: {
    title: 'Слово дня',
    quiz: 'Быстрый тест',
    open: 'Откройте Lexis, чтобы увидеть слово дня',
    soon: 'Скоро',
    streak: (n) => `${n} дн. подряд`,
    notEnough: 'Нужно больше слов для теста',
    again: 'Ещё раз',
    score: 'Счёт',
    autoRoot: 'Учись с музыкой',
  },
  de: {
    title: 'Wort des Tages',
    quiz: 'Schnelles Quiz',
    open: 'Öffne Lexis für das heutige Wort',
    soon: 'Demnächst',
    streak: (n) => `${n} Tage in Folge`,
    notEnough: 'Für ein Quiz fehlen noch Wörter',
    again: 'Nochmal',
    score: 'Ergebnis',
    autoRoot: 'Mit Musik lernen',
  },
  fr: {
    title: 'Mot du jour',
    quiz: 'Quiz rapide',
    open: 'Ouvre Lexis pour voir le mot du jour',
    soon: 'Bientôt',
    streak: (n) => `${n} jours d'affilée`,
    notEnough: 'Il faut plus de mots pour un quiz',
    again: 'Encore',
    score: 'Score',
    autoRoot: 'Apprendre en musique',
  },
  es: {
    title: 'Palabra del día',
    quiz: 'Quiz rápido',
    open: 'Abre Lexis para ver la palabra de hoy',
    soon: 'Próximamente',
    streak: (n) => `${n} días seguidos`,
    notEnough: 'Faltan palabras para un quiz',
    again: 'Otra vez',
    score: 'Puntuación',
    autoRoot: 'Aprende con música',
  },
  it: {
    title: 'Parola del giorno',
    quiz: 'Quiz veloce',
    open: 'Apri Lexis per vedere la parola di oggi',
    soon: 'Prossimamente',
    streak: (n) => `${n} giorni di fila`,
    notEnough: 'Servono più parole per un quiz',
    again: 'Ancora',
    score: 'Punteggio',
    autoRoot: 'Impara con la musica',
  },
  ja: {
    title: '今日の単語',
    quiz: 'ミニクイズ',
    open: 'Lexisを開いて今日の単語を見る',
    soon: '近日公開',
    streak: (n) => `${n}日連続`,
    notEnough: 'クイズにはもう少し単語が必要です',
    again: 'もう一度',
    score: 'スコア',
    autoRoot: '音楽で学ぶ',
  },
  pt: {
    title: 'Palavra do dia',
    quiz: 'Quiz rápido',
    open: 'Abre o Lexis para ver a palavra de hoje',
    soon: 'Em breve',
    streak: (n) => `${n} dias seguidos`,
    notEnough: 'Faltam palavras para um quiz',
    again: 'Outra vez',
    score: 'Pontuação',
    autoRoot: 'Aprenda com música',
  },
  nl: {
    title: 'Woord van de dag',
    quiz: 'Snelle quiz',
    open: 'Open Lexis voor het woord van vandaag',
    soon: 'Binnenkort',
    streak: (n) => `${n} dagen op rij`,
    notEnough: 'Nog meer woorden nodig voor een quiz',
    again: 'Opnieuw',
    score: 'Score',
    autoRoot: 'Leer met muziek',
  },
  ko: {
    title: '오늘의 단어',
    quiz: '빠른 퀴즈',
    open: 'Lexis를 열어 오늘의 단어를 확인하세요',
    soon: '곧 제공',
    streak: (n) => `${n}일 연속`,
    notEnough: '퀴즈에는 단어가 더 필요해요',
    again: '다시',
    score: '점수',
    autoRoot: '음악으로 배우기',
  },
  zh: {
    title: '每日一词',
    quiz: '快速测验',
    open: '打开 Lexis 查看今日单词',
    soon: '即将推出',
    streak: (n) => `连续${n}天`,
    notEnough: '还需要更多单词才能测验',
    again: '再来一次',
    score: '得分',
    autoRoot: '用音乐学习',
  },
};

export function widgetStringsFor(code: string | null | undefined): WidgetStrings {
  const key = (code ?? 'tr') as WidgetLocale;
  return WIDGET_STRINGS[key] ?? WIDGET_STRINGS.tr;
}

export function isRtlLocale(code: string | null | undefined): boolean {
  return code === 'ar';
}
