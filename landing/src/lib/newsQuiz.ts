// News in Lexis: metinle ilgili şıklı sorular. Haberde hazır soru (level.quiz) varsa o kullanılır;
// yoksa metinden, sözcük listesinden ve diğer haberlerden otomatik 3-5 soru üretilir.
import type { Locale } from '@/lib/i18n';
import type { NewsBody, NewsSummary } from '@/lib/news';

export interface QuizQuestion { prompt: string; context?: string; options: string[]; answer: number }

export const QUIZ_STRINGS: Record<Locale, {
  heading: string; title: string; word: string; number: string; statement: string; score: string; retry: string; right: string; wrong: string;
}> = {
  tr: { heading: 'Anladın mı?', title: 'Bu metne en uygun başlık hangisi?', word: 'Bu anlama gelen sözcük hangisi?', number: 'Boşluğa hangisi gelmeli?', statement: 'Hangi cümle bu haberden?', score: 'Sonuç', retry: 'Tekrar çöz', right: 'Doğru', wrong: 'Yanlış' },
  en: { heading: 'Check your understanding', title: 'Which title fits this text best?', word: 'Which word has this meaning?', number: 'What goes in the gap?', statement: 'Which sentence is from this story?', score: 'Score', retry: 'Try again', right: 'Correct', wrong: 'Wrong' },
  de: { heading: 'Hast du alles verstanden?', title: 'Welche Überschrift passt am besten?', word: 'Welches Wort hat diese Bedeutung?', number: 'Was passt in die Lücke?', statement: 'Welcher Satz stammt aus dieser Nachricht?', score: 'Ergebnis', retry: 'Noch einmal', right: 'Richtig', wrong: 'Falsch' },
  fr: { heading: 'Avez-vous compris ?', title: 'Quel titre convient le mieux ?', word: 'Quel mot a ce sens ?', number: 'Que faut-il mettre dans le vide ?', statement: 'Quelle phrase vient de cet article ?', score: 'Score', retry: 'Recommencer', right: 'Correct', wrong: 'Faux' },
  es: { heading: '¿Lo has entendido?', title: '¿Qué título encaja mejor?', word: '¿Qué palabra tiene este significado?', number: '¿Qué va en el hueco?', statement: '¿Qué frase es de esta noticia?', score: 'Resultado', retry: 'Repetir', right: 'Correcto', wrong: 'Incorrecto' },
  it: { heading: 'Hai capito tutto?', title: 'Quale titolo è il più adatto?', word: 'Quale parola ha questo significato?', number: 'Che cosa va nello spazio?', statement: 'Quale frase è di questa notizia?', score: 'Punteggio', retry: 'Riprova', right: 'Giusto', wrong: 'Sbagliato' },
  pt: { heading: 'Percebeste tudo?', title: 'Que título se adequa melhor?', word: 'Que palavra tem este significado?', number: 'O que falta no espaço?', statement: 'Que frase é desta notícia?', score: 'Pontuação', retry: 'Repetir', right: 'Certo', wrong: 'Errado' },
  nl: { heading: 'Heb je het begrepen?', title: 'Welke titel past het best?', word: 'Welk woord heeft deze betekenis?', number: 'Wat hoort op de open plek?', statement: 'Welke zin komt uit dit bericht?', score: 'Score', retry: 'Opnieuw', right: 'Goed', wrong: 'Fout' },
  ru: { heading: 'Проверьте понимание', title: 'Какой заголовок подходит лучше всего?', word: 'Какое слово имеет это значение?', number: 'Что нужно вставить в пропуск?', statement: 'Какое предложение из этой новости?', score: 'Результат', retry: 'Ещё раз', right: 'Верно', wrong: 'Неверно' },
  ar: { heading: 'هل فهمت النص؟', title: 'ما العنوان الأنسب لهذا النص؟', word: 'أي كلمة لها هذا المعنى؟', number: 'ماذا نضع في الفراغ؟', statement: 'أي جملة من هذا الخبر؟', score: 'النتيجة', retry: 'أعد المحاولة', right: 'صحيح', wrong: 'خطأ' },
  zh: { heading: '你读懂了吗？', title: '哪个标题最适合这篇文章？', word: '哪个词是这个意思？', number: '空格里应该填什么？', statement: '哪句话出自这条新闻？', score: '得分', retry: '再做一次', right: '正确', wrong: '错误' },
  ja: { heading: '理解度チェック', title: 'この文章に最も合う見出しはどれですか。', word: 'この意味の言葉はどれですか。', number: '空欄に入るのはどれですか。', statement: 'このニュースの文はどれですか。', score: '結果', retry: 'もう一度', right: '正解', wrong: '不正解' },
  ko: { heading: '이해했나요?', title: '이 글에 가장 알맞은 제목은?', word: '이 뜻을 가진 낱말은?', number: '빈칸에 알맞은 것은?', statement: '이 뉴스에 나온 문장은?', score: '점수', retry: '다시 풀기', right: '정답', wrong: '오답' },
};

/** Sunucu ve tarayıcıda aynı sırayı veren karıştırma. */
function mix<T>(items: T[], seed: string): T[] {
  const hash = (s: string) => Array.from(s).reduce((h, c) => Math.imul(h ^ c.codePointAt(0)!, 16777619) >>> 0, 2166136261);
  return items.map((v, i) => [hash(`${seed}|${i}`), v] as const).sort((a, b) => a[0] - b[0]).map(([, v]) => v);
}

function question(prompt: string, right: string, others: string[], seed: string, context?: string): QuizQuestion | null {
  const wrong = [...new Set(others)].filter((o) => o && o !== right).slice(0, 3);
  if (wrong.length < 2) return null;
  const options = mix([right, ...wrong], seed);
  return { prompt, context, options, answer: options.indexOf(right) };
}

const sentences = (text: string) => (text.match(/[^.!?。！？؟]+[.!?。！？؟]+/g) ?? [text]).map((x) => x.trim());

export function buildQuiz(
  slug: string, lang: Locale, title: string, body: NewsBody & { quiz?: QuizQuestion[] }, related: NewsSummary[],
): QuizQuestion[] {
  if (body.quiz?.length) return body.quiz.slice(0, 5);
  const s = QUIZ_STRINGS[lang];
  const others = related.filter((r) => r.available && r.title);
  const list: (QuizQuestion | null)[] = [];

  list.push(question(s.title, title, others.map((r) => r.title!), `${slug}t`));

  // Metindeki bir sayıyı boşluk yap.
  const all = body.text.flatMap(sentences);
  const num = /(?<![\d.,:])\d{1,4}(?![\d.,:]*\d)/;
  const withNumber = all.find((x) => num.test(x));
  if (withNumber) {
    const n = Number(withNumber.match(num)![0]);
    const wrong = n > 1900 && n < 2100 ? [n - 1, n + 2, n - 8] : [n * 2, n + 3, n > 3 ? n - 2 : n + 7];
    list.push(question(s.number, String(n), wrong.map(String), `${slug}n`, withNumber.replace(num, '_____')));
  }

  body.words.slice(0, 3).forEach((w, i) => {
    list.push(question(s.word, w.w, body.words.map((x) => x.w), `${slug}w${i}`, w.d));
  });

  let quiz = list.filter((q): q is QuizQuestion => !!q);
  if (quiz.length < 4 && all[0]) {
    const foreign = others.map((r) => r.excerpt && sentences(r.excerpt)[0]).filter((x): x is string => !!x);
    const st = question(s.statement, all[Math.min(1, all.length - 1)], foreign, `${slug}s`);
    if (st) quiz = [st, ...quiz];
  }
  return quiz.slice(0, 5);
}
