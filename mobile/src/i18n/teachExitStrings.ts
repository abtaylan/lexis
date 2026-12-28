// src/i18n/teachExitStrings.ts — çıkış bileti metinleri, 13 dil.
import type { Locale } from '@/i18n';

const KEYS = ["etTitle", "etQuestion", "etStart", "etClose", "etClosed", "etNone", "etAnswers", "etYour", "etSend"] as const;
export type TeachExitStrings = Record<(typeof KEYS)[number], string>;

const V: Record<Locale, string[]> = {
  tr: ["Çıkış bileti", "Ders sonu sorusu", "Soruyu aç", "Kapat", "Kapandı", "Henüz çıkış bileti yok.", "Cevaplar", "Cevabın", "Cevabı gönder"],
  en: ["Exit ticket", "End-of-lesson question", "Open question", "Close", "Closed", "No exit tickets yet.", "Answers", "Your answer", "Send answer"],
  ar: ["بطاقة الخروج", "سؤال نهاية الدرس", "فتح السؤال", "إغلاق", "مغلق", "لا توجد بطاقات خروج بعد.", "الإجابات", "إجابتك", "إرسال الإجابة"],
  ru: ["Выходной билет", "Вопрос в конце урока", "Открыть вопрос", "Закрыть", "Закрыт", "Выходных билетов пока нет.", "Ответы", "Ваш ответ", "Отправить ответ"],
  de: ["Exit-Ticket", "Frage zum Stundenende", "Frage öffnen", "Schließen", "Geschlossen", "Noch keine Exit-Tickets.", "Antworten", "Deine Antwort", "Antwort senden"],
  fr: ["Ticket de sortie", "Question de fin de cours", "Ouvrir la question", "Fermer", "Fermé", "Aucun ticket de sortie.", "Réponses", "Ta réponse", "Envoyer la réponse"],
  es: ["Ticket de salida", "Pregunta de fin de clase", "Abrir pregunta", "Cerrar", "Cerrado", "Aún no hay tickets de salida.", "Respuestas", "Tu respuesta", "Enviar respuesta"],
  it: ["Biglietto d'uscita", "Domanda di fine lezione", "Apri domanda", "Chiudi", "Chiuso", "Nessun biglietto d'uscita.", "Risposte", "La tua risposta", "Invia risposta"],
  ja: ["振り返りカード", "授業終わりの質問", "質問を公開", "締め切る", "締切済み", "振り返りカードはまだありません。", "回答", "あなたの答え", "回答を送信"],
  pt: ["Bilhete de saída", "Pergunta de fim de aula", "Abrir pergunta", "Fechar", "Fechado", "Ainda não há bilhetes de saída.", "Respostas", "Sua resposta", "Enviar resposta"],
  nl: ["Exit-ticket", "Vraag aan het einde van de les", "Vraag openen", "Sluiten", "Gesloten", "Nog geen exit-tickets.", "Antwoorden", "Jouw antwoord", "Antwoord versturen"],
  ko: ["출구 티켓", "수업 마무리 질문", "질문 열기", "마감", "마감됨", "아직 출구 티켓이 없습니다.", "답변", "내 답", "답 보내기"],
  zh: ["离堂小测", "课末问题", "发布问题", "关闭", "已关闭", "还没有离堂小测。", "回答", "你的回答", "提交回答"],
};

export const teachExitT = (locale: Locale): TeachExitStrings =>
  Object.fromEntries(KEYS.map((k, i) => [k, (V[locale] ?? V.en)[i]])) as TeachExitStrings;
