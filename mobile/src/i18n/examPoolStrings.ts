// examPoolStrings.ts — oyunlardaki "Sınav Listesi" havuzu metinleri (15 Aralık 2026). 13 dil.
export interface ExamPoolStr { label: string; desc: string; soon: string; words: string }
export const EXAM_POOL_STR: Record<string, ExamPoolStr> = {
  tr: { label: 'Sınav Listesi', desc: 'YDS, YÖKDİL, IELTS ve TOEFL kelimeleriyle çalış', soon: 'Bu dil için yakında', words: 'kelime' },
  en: { label: 'Exam List', desc: 'Practise with YDS, YÖKDİL, IELTS and TOEFL words', soon: 'Coming soon for this language', words: 'words' },
  ar: { label: 'قائمة الامتحانات', desc: 'تدرّب على كلمات YDS وYÖKDİL وIELTS وTOEFL', soon: 'قريبًا لهذه اللغة', words: 'كلمة' },
  ru: { label: 'Список для экзамена', desc: 'Тренируйся со словами YDS, YÖKDİL, IELTS и TOEFL', soon: 'Скоро для этого языка', words: 'слов' },
  de: { label: 'Prüfungsliste', desc: 'Übe mit Wörtern für YDS, YÖKDİL, IELTS und TOEFL', soon: 'Für diese Sprache bald verfügbar', words: 'Wörter' },
  fr: { label: "Liste d'examen", desc: 'Entraîne-toi avec les mots du YDS, YÖKDİL, IELTS et TOEFL', soon: 'Bientôt disponible pour cette langue', words: 'mots' },
  es: { label: 'Lista de examen', desc: 'Practica con palabras de YDS, YÖKDİL, IELTS y TOEFL', soon: 'Próximamente para este idioma', words: 'palabras' },
  it: { label: "Lista d'esame", desc: 'Esercitati con le parole di YDS, YÖKDİL, IELTS e TOEFL', soon: 'Presto disponibile per questa lingua', words: 'parole' },
  ja: { label: '試験リスト', desc: 'YDS・YÖKDİL・IELTS・TOEFLの単語で練習', soon: 'この言語は近日対応', words: '語' },
  pt: { label: 'Lista de exames', desc: 'Pratique com palavras de YDS, YÖKDİL, IELTS e TOEFL', soon: 'Em breve para este idioma', words: 'palavras' },
  nl: { label: 'Examenlijst', desc: 'Oefen met woorden voor YDS, YÖKDİL, IELTS en TOEFL', soon: 'Binnenkort beschikbaar voor deze taal', words: 'woorden' },
  ko: { label: '시험 단어장', desc: 'YDS, YÖKDİL, IELTS, TOEFL 단어로 연습하세요', soon: '이 언어는 곧 지원됩니다', words: '단어' },
  zh: { label: '考试词表', desc: '用 YDS、YÖKDİL、IELTS、TOEFL 词汇练习', soon: '该语言即将推出', words: '词' },
};
export const EXAM_POOL_CODES = ['yds', 'yokdil', 'ielts', 'toefl'] as const;
export const EXAM_POOL_NAMES: Record<string, string> = { yds: 'YDS', yokdil: 'YÖKDİL', ielts: 'IELTS', toefl: 'TOEFL' };
export const EXAM_UNSUPPORTED_MODES = ['sentence_building', 'fill_blank', 'word_chain'];
