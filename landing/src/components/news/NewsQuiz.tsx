'use client';

import { useState } from 'react';
import { Check, X } from 'lucide-react';
import type { Locale } from '@/lib/i18n';
import { QUIZ_STRINGS, type QuizQuestion } from '@/lib/newsQuiz';

/** Sorular haberin dilinde, sonuç/düğme yazıları arayüz dilinde. */
export function NewsQuiz({ questions, lang, locale }: { questions: QuizQuestion[]; lang: Locale; locale: Locale }) {
  const [picked, setPicked] = useState<Record<number, number>>({});
  const ui = QUIZ_STRINGS[locale];
  const rtl = lang === 'ar';
  const done = Object.keys(picked).length === questions.length;
  const score = questions.filter((q, i) => picked[i] === q.answer).length;

  if (!questions.length) return null;

  return (
    <section className="mt-6 rounded-2xl border border-white/10 bg-white/[0.04] p-5">
      <h2 className="text-base font-bold text-white">{ui.heading}</h2>
      <ol className="mt-4 space-y-6">
        {questions.map((q, i) => {
          const chosen = picked[i];
          const answered = chosen !== undefined;
          return (
            <li key={i}>
              <div dir={rtl ? 'rtl' : 'ltr'} lang={lang}>
                <p className="font-semibold text-white">{i + 1}. {q.prompt}</p>
                {q.context && <p className="mt-1 text-white/70">{q.context}</p>}
                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                  {q.options.map((option, j) => {
                    const right = answered && j === q.answer;
                    const wrong = answered && j === chosen && j !== q.answer;
                    return (
                      <button
                        key={j}
                        type="button"
                        disabled={answered}
                        aria-pressed={j === chosen}
                        onClick={() => setPicked((p) => ({ ...p, [i]: j }))}
                        className={`flex items-center justify-between gap-2 rounded-xl border px-4 py-2.5 text-start text-sm font-semibold transition-colors ${
                          right ? 'border-emerald-400 bg-emerald-400/20 text-emerald-100'
                            : wrong ? 'border-rose-400 bg-rose-400/20 text-rose-100'
                              : 'border-white/15 text-white/85 enabled:hover:bg-white/10 disabled:opacity-60'
                        }`}
                      >
                        <span>{option}</span>
                        {right && <Check className="h-4 w-4 shrink-0" />}
                        {wrong && <X className="h-4 w-4 shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              </div>
              <p role="status" className={`mt-2 text-xs font-bold ${chosen === q.answer ? 'text-emerald-300' : 'text-rose-300'}`}>
                {answered ? (chosen === q.answer ? ui.right : ui.wrong) : ''}
              </p>
            </li>
          );
        })}
      </ol>
      {done && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#FFC83D] px-4 py-3 text-sm font-bold text-[#14286E]">
          <span>{ui.score}: {score} / {questions.length}</span>
          <button type="button" onClick={() => setPicked({})} className="rounded-full bg-[#14286E] px-4 py-1.5 text-white">{ui.retry}</button>
        </div>
      )}
    </section>
  );
}
