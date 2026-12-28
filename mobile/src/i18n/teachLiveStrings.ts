// src/i18n/teachLiveStrings.ts — öğrenci tarafı: canlı quiz ve dosyalar, 13 dil.
import type { Locale } from '@/i18n';

const KEYS = ["fTitle", "lqTitle", "lqWaiting", "lqCorrect", "lqWrong"] as const;
export type TeachLiveStrings = Record<(typeof KEYS)[number], string>;

const V: Record<Locale, string[]> = {
  tr: ["Dosyalar", "Canlı quiz", "Cevabın alındı, bekle…", "Doğru!", "Yanlış"],
  en: ["Files", "Live quiz", "Answer received, wait…", "Correct!", "Wrong"],
  ar: ["الملفات", "اختبار مباشر", "وصلت إجابتك، انتظر…", "صحيح!", "خطأ"],
  ru: ["Файлы", "Живой квиз", "Ответ принят, подождите…", "Верно!", "Неверно"],
  de: ["Dateien", "Live-Quiz", "Antwort erhalten, bitte warten…", "Richtig!", "Falsch"],
  fr: ["Fichiers", "Quiz en direct", "Réponse reçue, patiente…", "Correct !", "Faux"],
  es: ["Archivos", "Quiz en vivo", "Respuesta recibida, espera…", "¡Correcto!", "Incorrecto"],
  it: ["File", "Quiz dal vivo", "Risposta ricevuta, attendi…", "Corretto!", "Sbagliato"],
  ja: ["ファイル", "ライブクイズ", "回答を受け付けました。お待ちください…", "正解！", "不正解"],
  pt: ["Arquivos", "Quiz ao vivo", "Resposta recebida, aguarde…", "Correto!", "Errado"],
  nl: ["Bestanden", "Live quiz", "Antwoord ontvangen, even wachten…", "Goed!", "Fout"],
  ko: ["파일", "라이브 퀴즈", "답이 접수되었습니다. 기다려 주세요…", "정답!", "오답"],
  zh: ["文件", "实时测验", "已收到答案，请稍候…", "答对了！", "答错了"],
};

export const teachLiveT = (locale: Locale): TeachLiveStrings =>
  Object.fromEntries(KEYS.map((k, i) => [k, (V[locale] ?? V.en)[i]])) as TeachLiveStrings;
