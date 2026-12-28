// src/i18n/teachQuestionStrings.ts — soru kutusu metinleri, 13 dil.
import type { Locale } from '@/i18n';

const KEYS = ["qAsk", "qHint", "qSend", "qAnswer", "qWaiting", "qNone", "qMine"] as const;
export type TeachQuestionStrings = Record<(typeof KEYS)[number], string>;

const V: Record<Locale, string[]> = {
  tr: ["Öğretmenine sor", "Sorunu yaz; yalnızca öğretmenin görür.", "Gönder", "Yanıtla", "Yanıt bekliyor", "Henüz soru yok.", "Sorularım"],
  en: ["Ask your teacher", "Write your question; only your teacher sees it.", "Send", "Answer", "Waiting for an answer", "No questions yet.", "My questions"],
  ar: ["اسأل معلمك", "اكتب سؤالك؛ لا يراه إلا معلمك.", "إرسال", "الرد", "بانتظار الرد", "لا توجد أسئلة بعد.", "أسئلتي"],
  ru: ["Спросить учителя", "Напишите вопрос; его увидит только учитель.", "Отправить", "Ответить", "Ожидает ответа", "Вопросов пока нет.", "Мои вопросы"],
  de: ["Lehrkraft fragen", "Schreib deine Frage; nur deine Lehrkraft sieht sie.", "Senden", "Antworten", "Wartet auf Antwort", "Noch keine Fragen.", "Meine Fragen"],
  fr: ["Demander au professeur", "Écris ta question ; seul ton professeur la voit.", "Envoyer", "Répondre", "En attente de réponse", "Aucune question.", "Mes questions"],
  es: ["Pregunta a tu profesor", "Escribe tu pregunta; solo la ve tu profesor.", "Enviar", "Responder", "Esperando respuesta", "Aún no hay preguntas.", "Mis preguntas"],
  it: ["Chiedi all'insegnante", "Scrivi la domanda; la vede solo l'insegnante.", "Invia", "Rispondi", "In attesa di risposta", "Nessuna domanda.", "Le mie domande"],
  ja: ["先生に質問", "質問を書いてください。先生だけが読めます。", "送信", "回答する", "回答待ち", "質問はまだありません。", "自分の質問"],
  pt: ["Pergunte ao professor", "Escreva sua pergunta; só o professor vê.", "Enviar", "Responder", "Aguardando resposta", "Ainda não há perguntas.", "Minhas perguntas"],
  nl: ["Vraag je docent", "Schrijf je vraag; alleen je docent ziet die.", "Versturen", "Antwoorden", "Wacht op antwoord", "Nog geen vragen.", "Mijn vragen"],
  ko: ["선생님께 질문", "질문을 적어 주세요. 선생님만 볼 수 있어요.", "보내기", "답변하기", "답변 대기 중", "아직 질문이 없습니다.", "내 질문"],
  zh: ["向老师提问", "写下你的问题，只有老师能看到。", "发送", "回复", "等待回复", "还没有问题。", "我的问题"],
};

export const teachQuestionT = (locale: Locale): TeachQuestionStrings =>
  Object.fromEntries(KEYS.map((k, i) => [k, (V[locale] ?? V.en)[i]])) as TeachQuestionStrings;
