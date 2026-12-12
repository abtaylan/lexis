// globeStrings.ts — Hero "kelime küresi" arayüz metinleri (13 dil). 12 Aralık 2026.
import type { Locale } from './i18n';

export interface GlobeStrings { hint: string; sameWord: string; learn: string; close: string; globeLabel: string }

export const GLOBE_STRINGS: Record<Locale, GlobeStrings> = {
  tr: { hint: 'Dünyayı çevir, bir kelimeye dokun', sameWord: 'Aynı kelime, 13 dilde', learn: 'Lexis\'te öğren', close: 'Kapat', globeLabel: 'Kelimelerin dolaştığı dünya' },
  en: { hint: 'Spin the world, tap a word', sameWord: 'The same word in 13 languages', learn: 'Learn it on Lexis', close: 'Close', globeLabel: 'A world with words in orbit' },
  ar: { hint: 'أدر العالم واضغط على كلمة', sameWord: 'الكلمة نفسها بـ 13 لغة', learn: 'تعلّمها على Lexis', close: 'إغلاق', globeLabel: 'عالم تدور فيه الكلمات' },
  ru: { hint: 'Крути мир и нажми на слово', sameWord: 'Одно слово на 13 языках', learn: 'Выучить в Lexis', close: 'Закрыть', globeLabel: 'Мир со словами на орбите' },
  de: { hint: 'Dreh die Welt, tippe ein Wort an', sameWord: 'Dasselbe Wort in 13 Sprachen', learn: 'In Lexis lernen', close: 'Schließen', globeLabel: 'Eine Welt mit kreisenden Wörtern' },
  fr: { hint: 'Fais tourner le monde, touche un mot', sameWord: 'Le même mot en 13 langues', learn: 'Apprendre sur Lexis', close: 'Fermer', globeLabel: 'Un monde où les mots gravitent' },
  es: { hint: 'Gira el mundo y toca una palabra', sameWord: 'La misma palabra en 13 idiomas', learn: 'Aprender en Lexis', close: 'Cerrar', globeLabel: 'Un mundo con palabras en órbita' },
  it: { hint: 'Fai girare il mondo, tocca una parola', sameWord: 'La stessa parola in 13 lingue', learn: 'Impara su Lexis', close: 'Chiudi', globeLabel: 'Un mondo con parole in orbita' },
  ja: { hint: '世界を回して、言葉をタップ', sameWord: '同じ言葉を13言語で', learn: 'Lexisで学ぶ', close: '閉じる', globeLabel: '言葉が巡る世界' },
  pt: { hint: 'Gire o mundo e toque numa palavra', sameWord: 'A mesma palavra em 13 idiomas', learn: 'Aprender no Lexis', close: 'Fechar', globeLabel: 'Um mundo com palavras em órbita' },
  nl: { hint: 'Draai de wereld en tik op een woord', sameWord: 'Hetzelfde woord in 13 talen', learn: 'Leer het met Lexis', close: 'Sluiten', globeLabel: 'Een wereld met woorden in een baan' },
  ko: { hint: '세계를 돌려 단어를 눌러 보세요', sameWord: '같은 단어, 13개 언어', learn: 'Lexis에서 배우기', close: '닫기', globeLabel: '단어가 도는 세계' },
  zh: { hint: '转动世界，点一个词', sameWord: '同一个词，13种语言', learn: '在 Lexis 学习', close: '关闭', globeLabel: '词语环绕的世界' },
};

// Dünyadaki mor "özellik" çiplerinin adları (13 dil) ve gidecekleri bölüm. 13 Aralık 2026.
export const FEATURE_CHIPS: Record<Locale, string[]> = {
  "tr": [
    "Aralıklı tekrar",
    "Kelime Atölyesi",
    "Hikâyeler",
    "Sınav hazırlık",
    "Seviye testi",
    "Günlük hedef",
    "Kelime kartları",
    "Rozetler"
  ],
  "en": [
    "Spaced repetition",
    "Word Lab",
    "Stories",
    "Exam prep",
    "Level test",
    "Daily goal",
    "Flashcards",
    "Badges"
  ],
  "ar": [
    "التكرار المتباعد",
    "ورشة الكلمات",
    "القصص",
    "التحضير للاختبار",
    "اختبار المستوى",
    "الهدف اليومي",
    "بطاقات الكلمات",
    "الشارات"
  ],
  "ru": [
    "Повторение",
    "Мастерская слов",
    "Истории",
    "К экзаменам",
    "Тест уровня",
    "Цель дня",
    "Карточки",
    "Значки"
  ],
  "de": [
    "Wiederholung",
    "Wort-Werkstatt",
    "Geschichten",
    "Prüfungsvorbereitung",
    "Einstufungstest",
    "Tagesziel",
    "Lernkarten",
    "Abzeichen"
  ],
  "fr": [
    "Répétition espacée",
    "Atelier de mots",
    "Histoires",
    "Préparation aux examens",
    "Test de niveau",
    "Objectif du jour",
    "Cartes mémoire",
    "Badges"
  ],
  "es": [
    "Repetición espaciada",
    "Taller de palabras",
    "Historias",
    "Preparar exámenes",
    "Prueba de nivel",
    "Meta diaria",
    "Tarjetas",
    "Insignias"
  ],
  "it": [
    "Ripetizione dilazionata",
    "Laboratorio parole",
    "Storie",
    "Preparazione esami",
    "Test di livello",
    "Obiettivo giornaliero",
    "Flashcard",
    "Badge"
  ],
  "ja": [
    "間隔反復",
    "単語ラボ",
    "ストーリー",
    "試験対策",
    "レベルテスト",
    "毎日の目標",
    "フラッシュカード",
    "バッジ"
  ],
  "pt": [
    "Repetição espaçada",
    "Oficina de palavras",
    "Histórias",
    "Preparação para exames",
    "Teste de nível",
    "Meta diária",
    "Cartões",
    "Distintivos"
  ],
  "nl": [
    "Gespreid herhalen",
    "Woordenlab",
    "Verhalen",
    "Examentraining",
    "Niveautest",
    "Dagdoel",
    "Flashcards",
    "Badges"
  ],
  "ko": [
    "간격 반복",
    "단어 연구소",
    "이야기",
    "시험 준비",
    "레벨 테스트",
    "오늘의 목표",
    "플래시카드",
    "배지"
  ],
  "zh": [
    "间隔重复",
    "单词实验室",
    "故事",
    "考试准备",
    "水平测试",
    "每日目标",
    "单词卡",
    "徽章"
  ]
};
export const FEATURE_ANCHORS = ['#features', '#word-lab', '#lexo-lexa', '#exam-prep', '#how', '#features', '#games', '#features'];
