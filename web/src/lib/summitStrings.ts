// summitStrings.ts — C3 "Zirve Yarışı" metinleri (13 dil). Mobil ve web kopyası birebir aynıdır.
export type SummitStr = Record<'intro' | 'question' | 'reverse' | 'reached' | 'next' | 'top' | 'restart', string>;
const S: Record<string, SummitStr> = {
  tr: {"intro": "Doğru cevap 1 basamak çıkarır, yanlış 2 basamak düşürür. Ulaştığın zirvenin altına inmezsin.", "question": "Anlamı hangisi?", "reverse": "Hangi kelime?", "reached": "{level} zirvesine ulaştın!", "next": "Tırmanmaya devam", "top": "C2 zirvesindesin!", "restart": "Baştan tırman"},
  en: {"intro": "A right answer climbs 1 step, a wrong one drops 2. You never fall below a summit you reached.", "question": "What does it mean?", "reverse": "Which word is it?", "reached": "You reached the {level} summit!", "next": "Keep climbing", "top": "You are on the C2 summit!", "restart": "Climb again"},
  ar: {"intro": "الإجابة الصحيحة تصعد درجة والخاطئة تنزل درجتين. لا تنزل تحت قمة وصلت إليها.", "question": "ما معناها؟", "reverse": "أي كلمة هي؟", "reached": "وصلت إلى قمة {level}!", "next": "واصل الصعود", "top": "أنت على قمة C2!", "restart": "اصعد من جديد"},
  ru: {"intro": "Верный ответ — шаг вверх, ошибка — два вниз. Ниже покорённой вершины не упадёшь.", "question": "Что это значит?", "reverse": "Какое это слово?", "reached": "Вершина {level} покорена!", "next": "Лезть дальше", "top": "Ты на вершине C2!", "restart": "Начать заново"},
  de: {"intro": "Richtig: 1 Stufe hoch, falsch: 2 Stufen runter. Unter einen erreichten Gipfel fällst du nicht.", "question": "Was bedeutet das?", "reverse": "Welches Wort ist es?", "reached": "Gipfel {level} erreicht!", "next": "Weiterklettern", "top": "Du stehst auf dem C2-Gipfel!", "restart": "Neu klettern"},
  fr: {"intro": "Une bonne réponse monte d’1 marche, une erreur en fait perdre 2. Tu ne descends jamais sous un sommet atteint.", "question": "Que veut dire ce mot ?", "reverse": "Quel est ce mot ?", "reached": "Sommet {level} atteint !", "next": "Continuer", "top": "Tu es au sommet C2 !", "restart": "Recommencer"},
  es: {"intro": "Acertar sube 1 escalón, fallar baja 2. Nunca caes por debajo de una cima alcanzada.", "question": "¿Qué significa?", "reverse": "¿Qué palabra es?", "reached": "¡Llegaste a la cima {level}!", "next": "Seguir subiendo", "top": "¡Estás en la cima C2!", "restart": "Subir de nuevo"},
  it: {"intro": "Risposta giusta: 1 gradino su; sbagliata: 2 giù. Non scendi mai sotto una vetta raggiunta.", "question": "Cosa significa?", "reverse": "Quale parola è?", "reached": "Hai raggiunto la vetta {level}!", "next": "Continua a salire", "top": "Sei sulla vetta C2!", "restart": "Ricomincia"},
  ja: {"intro": "正解で1段上がり、間違うと2段下がります。到達した山頂より下には落ちません。", "question": "意味は？", "reverse": "どの単語？", "reached": "{level}の山頂に到達！", "next": "登り続ける", "top": "C2の山頂です！", "restart": "もう一度登る"},
  pt: {"intro": "Acertar sobe 1 degrau, errar desce 2. Você nunca cai abaixo de um cume alcançado.", "question": "O que significa?", "reverse": "Qual é a palavra?", "reached": "Você chegou ao cume {level}!", "next": "Continuar subindo", "top": "Você está no cume C2!", "restart": "Subir de novo"},
  nl: {"intro": "Goed: 1 trede omhoog, fout: 2 omlaag. Onder een bereikte top val je niet.", "question": "Wat betekent het?", "reverse": "Welk woord is het?", "reached": "Je hebt top {level} bereikt!", "next": "Verder klimmen", "top": "Je staat op top C2!", "restart": "Opnieuw klimmen"},
  ko: {"intro": "맞히면 1칸 오르고 틀리면 2칸 내려갑니다. 도달한 정상 아래로는 떨어지지 않아요.", "question": "무슨 뜻일까요?", "reverse": "어떤 단어일까요?", "reached": "{level} 정상에 도착!", "next": "계속 오르기", "top": "C2 정상이에요!", "restart": "다시 오르기"},
  zh: {"intro": "答对上1级，答错下2级。不会掉到已登顶的山峰以下。", "question": "这是什么意思？", "reverse": "是哪个单词？", "reached": "你登上了{level}峰！", "next": "继续攀登", "top": "你站在C2峰顶！", "restart": "重新攀登"},
};
export function summitT(locale: string): SummitStr {
  return S[locale] ?? S.en;
}
