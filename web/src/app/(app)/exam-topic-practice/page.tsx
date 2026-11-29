'use client';

// app/(app)/exam-topic-practice/page.tsx — Sınav Hazırlık İstatistik & İçerik
// Motoru madde #3b: "aynı konudan ekstra pratik soru önerisi", web.
// mobile/src/app/(app)/exam-topic-practice.tsx ile aynı desen: oturum açmaz,
// XP vermez, exam_attempts'e yazmaz — sadece az önce yanlış yapılan konuyu
// hızlıca pekiştirmek için. topic_tag ?topic_tag= query param'ından gelir
// (bkz. exam-prep/page.tsx'teki "Bu Konudan Pratik Yap" butonu ve
// exam-grammar/[slug]/page.tsx'teki "Bu Konuyu Pratik Et" CTA'sı).
import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, CheckCircle2, Eye, EyeOff, Loader2, XCircle } from 'lucide-react';
import { examsApi, studyProgramApi } from '@/lib/api';
import { useLocale, type Locale } from '@/lib/i18n';
import { safeBack } from '@/lib/navBack';
import type { ExamPracticeQuestionItem, TopicTranslationQuestionItem } from '@/types';
import { ExamTacticCard } from '@/components/ExamTacticCard';

const WEEKLY_QUIZ_TAG = 'weekly-quiz';
const BULK_PRACTICE_TAG = 'weekly-bulk-practice';
// 24 Kasım 2026 -- "Ayın Taktik Sınavı" (backend MONTHLY_TACTIC_EXAM_TAG ile
// AYNI değer) -- WEEKLY_QUIZ_TAG ile AYNI desen, AYRI bir sanal topic_tag.
const MONTHLY_TACTIC_EXAM_TAG = 'monthly-tactic-exam';

const L: Partial<Record<Locale, Record<string, string>>> = {
  tr: {
    back: 'Geri',
    error: 'Bir şeyler ters gitti, tekrar dene.',
    subtitle: 'Bu konudan birkaç soru daha — XP verilmez, sadece pekiştirme içindir.',
    weeklyQuizTitle: 'Hafta Sonu Quizi',
    weeklyQuizSubtitle: 'Bu haftanın odak konularından karışık sorular.',
    bulkPracticeTitle: 'Haftalık Toplu Pratik',
    bulkPracticeSubtitle: 'Odak konularından geniş bir soru seti — istediğin gün çözebilirsin.',
    monthlyTacticExamTitle: 'Ayın Taktik Sınavı',
    monthlyTacticExamSubtitle: 'Bu ay öğrendiğin tüm konuların YDS/YÖKDİL formatında taktik sınavı — ayı tekrar etme zamanı.',
    noQuestionsYet: 'Bu konu için henüz pratik sorusu eklenmedi.',
    explanationLabel: 'Açıklama',
    questionCounterTpl: 'Soru {current} / {total}',
    nextBtn: 'Sonraki Soru',
    finishBtn: 'Bitir',
    doneTitle: 'Bu tur tamamlandı!',
    backToDashboardBtn: 'Panele Dön',
    defaultTitle: 'Konu Pratiği',
    // 23 Ekim 2026, Behçet'in kullanıcı isteği — test sorularına ek olarak
    // çeviri cümlesi kurma pratiği (kutudan tıklama yok, kullanıcı kendi
    // yazar; bkz. backend TopicTranslationQuestionItem).
    translationCounterTpl: 'Çeviri {current} / {total}',
    grammarNoteLabel: 'Gramer Notu',
    wordHintsLabel: 'Yardımcı Kelimeler',
    translationInputPlaceholder: 'Çeviriyi buraya yaz…',
    checkBtn: 'Kontrol Et',
    modelAnswerLabel: 'Model Cevap',
    translationCorrectLabel: 'Doğru!',
    translationWrongLabel: 'Yanlış',
    tacticBadgeLabel: 'Taktik',
    tacticExamplesLabel: 'Örnekler',
    // 24 Kasım 2026 -- pratiğe cevaplanmadan ÖNCE gösterilen gramer ipucu kutusu
    grammarHintLabel: 'Gramer İpucu',
    grammarHintTenseLabel: 'Zaman',
    grammarHintStructureLabel: 'Yapı',
    grammarHintBlankTypeLabel: 'Boşluk Türü',
    grammarHintReasoningLabel: 'Neden',
    importantWarningLabel: 'Önemli Uyarı',
    criticalSummaryLabel: 'Kritik Gramer Özeti',
    answersToggleHideLabel: 'Cevapları Gizle',
    answersToggleShowLabel: 'Cevapları Göster',
  },
  en: {
    back: 'Back',
    error: 'Something went wrong, please try again.',
    subtitle: 'A few more questions on this topic — no XP, just reinforcement.',
    weeklyQuizTitle: 'Weekend Quiz',
    weeklyQuizSubtitle: "Mixed questions from this week's focus topics.",
    bulkPracticeTitle: 'Weekly Bulk Practice',
    bulkPracticeSubtitle: 'A large question set from your focus topics — solve it any day you like.',
    monthlyTacticExamTitle: "This Month's Tactic Exam",
    monthlyTacticExamSubtitle: 'A YDS/YÖKDİL-style tactic exam covering everything you learned this month — time to review the month.',
    noQuestionsYet: 'No practice questions for this topic yet.',
    explanationLabel: 'Explanation',
    questionCounterTpl: 'Question {current} / {total}',
    nextBtn: 'Next Question',
    finishBtn: 'Finish',
    doneTitle: 'Round complete!',
    backToDashboardBtn: 'Back to Dashboard',
    defaultTitle: 'Topic Practice',
    translationCounterTpl: 'Translation {current} / {total}',
    grammarNoteLabel: 'Grammar Note',
    wordHintsLabel: 'Helpful Words',
    translationInputPlaceholder: 'Type your translation here…',
    checkBtn: 'Check',
    modelAnswerLabel: 'Model Answer',
    translationCorrectLabel: 'Correct!',
    translationWrongLabel: 'Wrong',
    tacticBadgeLabel: 'Tactic',
    tacticExamplesLabel: 'Examples',
    grammarHintLabel: 'Grammar Hint',
    grammarHintTenseLabel: 'Tense',
    grammarHintStructureLabel: 'Structure',
    grammarHintBlankTypeLabel: 'Blank Type',
    grammarHintReasoningLabel: 'Why',
    importantWarningLabel: 'Important Warning',
    criticalSummaryLabel: 'Critical Grammar Summary',
    answersToggleHideLabel: 'Hide Answers',
    answersToggleShowLabel: 'Show Answers',
  },
};

export default function ExamTopicPracticePage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const topicTag = searchParams.get('topic_tag') ?? '';
  const excludeQuestionId = searchParams.get('exclude_question_id') ?? undefined;
  // 15 Ekim 2026 — Program Haritası roadmap_* maddeleri ?limit= ile gelir
  // (Pekiştirme=6, Kısa Pratik=5, Uzun Pratik=10): başlıkta yazılan soru
  // sayısıyla gerçekten eşleşsin diye artık sabit 5 değil, URL'den okunuyor.
  const limitParam = searchParams.get('limit');
  const limit = limitParam ? Math.max(1, Math.min(10, parseInt(limitParam, 10) || 5)) : 5;
  const { locale } = useLocale();
  const t = L[locale] ?? L.tr!;

  // 24 Eylül 2026 — Adaptif Öğrenme Motoru Madde 2: topic_tag=weekly-quiz ise
  // haftalık programın odak konularından karışık hafta sonu quizi açılır.
  const isWeeklyQuiz = topicTag === WEEKLY_QUIZ_TAG;
  // 23 Kasım 2026 -- "Haftalık Toplu Pratik": hafta sonu quizinden bağımsız,
  // her gün kullanılabilen ayrı bir sanal topic_tag (bkz. backend
  // study_program.py::BULK_PRACTICE_TAG).
  const isBulkPractice = topicTag === BULK_PRACTICE_TAG;
  const isMonthlyTacticExam = topicTag === MONTHLY_TACTIC_EXAM_TAG;
  const { data, isLoading, isError } = useQuery({
    queryKey: ['exam-topic-practice', topicTag, excludeQuestionId, limit],
    queryFn: () =>
      isWeeklyQuiz
        ? studyProgramApi.weeklyQuiz()
        : isBulkPractice
          ? studyProgramApi.weeklyBulkPractice()
          : isMonthlyTacticExam
            ? studyProgramApi.monthlyTacticExam()
            : examsApi.practiceQuestionsByTopic(topicTag, { excludeQuestionId, limit }),
    enabled: !!topicTag,
  });

  const [index, setIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [revealed, setRevealed] = useState(false);
  // 23 Ekim 2026, Behçet'in kullanıcı isteği — test sorularından sonra EK
  // olarak çeviri cümlesi pratiği fazı; ayrı index/duruma sahip, kutudan
  // tıklama yok, kullanıcı cümleyi kendi yazar.
  const [translationIndex, setTranslationIndex] = useState(0);
  const [userAnswer, setUserAnswer] = useState('');
  const [translationRevealed, setTranslationRevealed] = useState(false);
  const [translationCorrect, setTranslationCorrect] = useState(false);
  // 24 Kasım 2026 (4. tur) -- kullanıcının mockup'ındaki "Cevapları
  // Gizle/Göster" butonu: taktik kartlarındaki örneklerin boşluk
  // cevaplarını gösterir/gizler (kendi kendini test etme).
  const [answersVisible, setAnswersVisible] = useState(true);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- yeni soru seti geldiğinde ilerlemeyi sıfırlama (fetch-on-effect) deseni; dashboard/page.tsx'teki aynı yaklaşım
    setIndex(0);
    setSelectedOption(null);
    setRevealed(false);
    setTranslationIndex(0);
    setUserAnswer('');
    setTranslationRevealed(false);
    setTranslationCorrect(false);
  }, [data]);

  const questions: ExamPracticeQuestionItem[] = data?.questions ?? [];
  const translationQuestions: TopicTranslationQuestionItem[] = data?.translation_questions ?? [];
  const current = questions[index];
  const currentTranslation = translationQuestions[translationIndex];
  const hasAnyQuestions = questions.length > 0 || translationQuestions.length > 0;
  const mcqPhaseActive = questions.length > 0 && index < questions.length;
  const translationPhaseActive =
    !mcqPhaseActive && translationQuestions.length > 0 && translationIndex < translationQuestions.length;
  const done = hasAnyQuestions && !mcqPhaseActive && !translationPhaseActive;

  // Cümle karşılaştırması: büyük/küçük harf, noktalama ve fazladan boşluk
  // farkları yüzünden doğru cevabı yanlış saymasın (kutudan seçim değil,
  // serbest metin girişi olduğu için gerekli — 23 Ekim 2026 kullanıcı isteği).
  function normalizeSentence(s: string): string {
    return s
      .trim()
      .toLocaleLowerCase()
      .replace(/[-–—]/g, ' ')
      // 23 Kasım 2026 -- sadece nokta/virgül değil, tırnak, parantez,
      // köşeli/süslü parantez, üç nokta ve eğik çizgi gibi diğer noktalama
      // farkları da doğru cevabı yanlış saymasın.
      .replace(/[.,!?;:"'’‘“”()[\]{}…/\\]/g, '')
      .replace(/\s+/g, ' ')
      .trim();
  }

  // 23 Kasım 2026 -- word_hints içinde kopya/tekrar ifadeleri filtreler.
  function dedupeWordHints<T extends { phrase: string }>(hints: T[]): T[] {
    const seen = new Set<string>();
    const result: T[] = [];
    for (const hint of hints) {
      const key = hint.phrase.trim().toLocaleLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      result.push(hint);
    }
    return result;
  }

  function handleCheckTranslation() {
    if (!currentTranslation || translationRevealed) return;
    const normalizedUser = normalizeSentence(userAnswer);
    const candidates = [currentTranslation.correct_sentence, ...(currentTranslation.acceptable_answers ?? [])];
    const isCorrect = candidates.some((c) => normalizeSentence(c) === normalizedUser);
    setTranslationCorrect(isCorrect);
    setTranslationRevealed(true);
    examsApi.logTopicTranslationAttempt(
      currentTranslation.topic_tag ?? topicTag,
      currentTranslation.id,
      userAnswer,
      isCorrect
    );
  }

  function handleNextTranslation() {
    setUserAnswer('');
    setTranslationRevealed(false);
    setTranslationCorrect(false);
    setTranslationIndex((i) => i + 1);
  }

  function handleSelect(optionId: string) {
    if (revealed) return;
    setSelectedOption(optionId);
    setRevealed(true);
    if (current) {
      // Hafta sonu quizinde her soru kendi konusuyla loglanır.
      examsApi.logTopicPracticeAttempt(current.topic_tag ?? topicTag, current.id, optionId === current.correct_option);
    }
  }

  function handleNext() {
    setSelectedOption(null);
    setRevealed(false);
    setIndex((i) => i + 1);
  }

  return (
    <div className="p-6 max-w-xl mx-auto">
      <button
        // Kullanıcı raporu (25 Ekim 2026, bkz. lib/navBack.ts): sayfa
        // doğrudan bir linkten/yeni sekmede açıldığında düz router.back()
        // hiçbir şey yapmıyordu — artık geri gidilecek uygulama-içi sayfa
        // yoksa Sınav Hazırlık ana sayfasına (buraya her zaman oradan veya
        // bir gramer konusundan girilir) düşüyor.
        onClick={() => safeBack(router, '/exam-prep')}
        className="flex items-center gap-1.5 text-sm font-semibold text-gray-500 dark:text-slate-400 hover:text-gray-700 dark:hover:text-slate-200 mb-4"
      >
        <ArrowLeft className="w-4 h-4" />
        {t.back}
      </button>

      <h1 className="text-xl font-bold text-gray-900 dark:text-slate-100">
        {isWeeklyQuiz
          ? t.weeklyQuizTitle
          : isBulkPractice
            ? t.bulkPracticeTitle
            : isMonthlyTacticExam
              ? t.monthlyTacticExamTitle
              : data?.related_grammar_topic?.title_tr ?? t.defaultTitle}
      </h1>
      <div className="flex items-start justify-between gap-3 mt-1">
        <p className="text-sm text-gray-500 dark:text-slate-400">
          {isWeeklyQuiz
            ? t.weeklyQuizSubtitle
            : isBulkPractice
              ? t.bulkPracticeSubtitle
              : isMonthlyTacticExam
                ? t.monthlyTacticExamSubtitle
                : t.subtitle}
        </p>
        {!isLoading && !isError && (!!data?.tactic || !!data?.tactics?.length) && (
          <button
            type="button"
            onClick={() => setAnswersVisible((v) => !v)}
            className="shrink-0 flex items-center gap-1.5 text-xs font-bold border border-gray-200 dark:border-slate-700 rounded-full px-3 py-1.5 text-gray-700 dark:text-slate-300 hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors"
          >
            {answersVisible ? (
              <Eye className="w-3.5 h-3.5" style={{ color: '#D97706' }} />
            ) : (
              <EyeOff className="w-3.5 h-3.5 text-gray-400 dark:text-slate-500" />
            )}
            {answersVisible ? t.answersToggleHideLabel : t.answersToggleShowLabel}
          </button>
        )}
      </div>

      {/* 23 Kasım 2026 -- "Sınav Taktikleri": bu konu için exam_tactics'te
          bir satır varsa, soru havuzunun ÜSTÜNDE banner olarak gösterilir
          (bkz. backend ExamPracticeQuestionsResult.tactic, mobile aynı deseni
          mobile/src/app/(app)/exam-topic-practice.tsx'te kullanıyor). */}
      {!isLoading && !isError && data?.tactic && (
        <div className="mt-5">
          <ExamTacticCard
            collapsible={false}
            title={data.tactic.title_tr}
            tactic={data.tactic.tactic_tr}
            examples={data.tactic.examples_tr}
            breakdown={data.tactic.breakdown}
            badgeLabel={t.tacticBadgeLabel}
            examplesLabel={t.tacticExamplesLabel}
            importantWarningLabel={t.importantWarningLabel}
            criticalSummaryLabel={t.criticalSummaryLabel}
            answersVisible={answersVisible}
          />
        </div>
      )}

      {/* 24 Kasım 2026 -- haftalık quiz/toplu pratik/aylık taktik sınavında
          birden fazla konunun taktiği birlikte, daraltılmış halde listelenir
          (bkz. backend ExamPracticeQuestionsResult.tactics). */}
      {!isLoading && !isError && (isWeeklyQuiz || isBulkPractice || isMonthlyTacticExam) && !!data?.tactics?.length && (
        <div className="mt-5 flex flex-col gap-3">
          {data.tactics.map((tac) => (
            <ExamTacticCard
              key={tac.id}
              title={tac.title_tr}
              tactic={tac.tactic_tr}
              examples={tac.examples_tr}
              breakdown={tac.breakdown}
              badgeLabel={t.tacticBadgeLabel}
              examplesLabel={t.tacticExamplesLabel}
              importantWarningLabel={t.importantWarningLabel}
              criticalSummaryLabel={t.criticalSummaryLabel}
              answersVisible={answersVisible}
            />
          ))}
        </div>
      )}

      {isLoading ? (
        <div className="flex items-center justify-center py-20 text-gray-400 dark:text-slate-500">
          <Loader2 className="w-6 h-6 animate-spin" />
        </div>
      ) : isError ? (
        <p className="text-sm text-red-600 dark:text-red-400 mt-6">{t.error}</p>
      ) : !hasAnyQuestions ? (
        <p className="text-sm text-gray-400 dark:text-slate-500 mt-6">{t.noQuestionsYet}</p>
      ) : done ? (
        <div className="mt-8 flex flex-col items-center bg-white dark:bg-slate-900 rounded-2xl border border-gray-100 dark:border-slate-800 shadow-sm py-10">
          <CheckCircle2 className="w-9 h-9" style={{ color: '#3B6D11' }} />
          <p className="text-lg font-bold text-gray-900 dark:text-slate-100 mt-3">{t.doneTitle}</p>
          <button
            // "Panele Dön" etiketiyle tutarlı olsun diye fallback doğrudan
            // /dashboard (bkz. yukarıdaki üst "Geri" butonundaki not).
            onClick={() => safeBack(router, '/dashboard')}
            className="mt-6 bg-[#378ADD] hover:bg-[#2d73c4] text-white rounded-xl py-2.5 px-6 text-sm font-medium transition-colors"
          >
            {t.backToDashboardBtn}
          </button>
        </div>
      ) : translationPhaseActive && currentTranslation ? (
        <>
          <p className="text-sm font-semibold text-gray-500 dark:text-slate-400 mt-6">
            {t.translationCounterTpl
              .replace('{current}', String(translationIndex + 1))
              .replace('{total}', String(translationQuestions.length))}
          </p>

          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-gray-100 dark:border-slate-800 shadow-sm p-5 mt-2">
            {currentTranslation.grammar_note && (
              <div className="mb-3 rounded-xl bg-[#FFF8E8] dark:bg-amber-500/10 border border-[#FDE9B8] dark:border-amber-500/20 px-3.5 py-2.5">
                <p className="text-xs font-semibold text-[#8A6416] dark:text-amber-300">{t.grammarNoteLabel}</p>
                <p className="text-xs text-[#8A6416] dark:text-amber-300 mt-1 leading-relaxed">{currentTranslation.grammar_note}</p>
              </div>
            )}
            <p className="text-base font-semibold text-gray-800 dark:text-slate-200 leading-relaxed">
              {currentTranslation.prompt_sentence}
            </p>
            {dedupeWordHints(currentTranslation.word_hints).length > 0 && (
              <div className="mt-3 flex flex-wrap gap-1.5">
                {dedupeWordHints(currentTranslation.word_hints).map((hint, i) => (
                  <span
                    key={i}
                    className="text-xs bg-gray-50 dark:bg-slate-800 text-gray-500 dark:text-slate-400 rounded-lg px-2 py-1"
                    title={hint.translation}
                  >
                    {hint.phrase} <span className="text-gray-400 dark:text-slate-500">— {hint.translation}</span>
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="mt-4 flex flex-col gap-3">
            <textarea
              value={userAnswer}
              onChange={(e) => setUserAnswer(e.target.value)}
              disabled={translationRevealed}
              autoFocus
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              placeholder={t.translationInputPlaceholder}
              rows={2}
              className={`w-full border-2 rounded-xl px-4 py-3 text-sm leading-relaxed transition-all outline-none resize-none ${
                translationRevealed
                  ? translationCorrect
                    ? 'border-[#3B6D11] bg-[#EAF3DE] text-[#3B6D11]'
                    : 'border-red-400 dark:border-red-500/40 bg-red-50 dark:bg-red-500/10 text-red-600 dark:text-red-400'
                  : 'border-gray-200 dark:border-slate-700 focus:border-[#378ADD] bg-white dark:bg-slate-900 text-gray-800 dark:text-slate-200'
              }`}
            />
            {!translationRevealed && (
              <button
                onClick={handleCheckTranslation}
                disabled={!userAnswer.trim()}
                className="w-full bg-[#378ADD] hover:bg-[#2d73c4] disabled:opacity-40 disabled:cursor-not-allowed text-white rounded-xl py-3 text-sm font-medium transition-colors"
              >
                {t.checkBtn}
              </button>
            )}
          </div>

          {translationRevealed && (
            <div className="mt-5 flex flex-col gap-4">
              <div
                className="rounded-2xl p-4"
                style={{ backgroundColor: translationCorrect ? '#EAF3DE' : '#FEE2E2' }}
              >
                <p className="text-sm font-semibold" style={{ color: translationCorrect ? '#3B6D11' : '#991B1B' }}>
                  {translationCorrect ? t.translationCorrectLabel : t.translationWrongLabel}
                </p>
                <p className="text-xs font-semibold text-gray-500 dark:text-slate-400 mt-3">{t.modelAnswerLabel}</p>
                <p className="text-sm text-gray-700 dark:text-slate-300 mt-1 leading-relaxed">
                  {currentTranslation.correct_sentence}
                </p>
              </div>
              <button
                onClick={handleNextTranslation}
                className="w-full bg-[#378ADD] hover:bg-[#2d73c4] text-white rounded-xl py-3 text-sm font-medium transition-colors"
              >
                {translationIndex + 1 >= translationQuestions.length ? t.finishBtn : t.nextBtn}
              </button>
            </div>
          )}
        </>
      ) : (
        <>
          <p className="text-sm font-semibold text-gray-500 dark:text-slate-400 mt-6">
            {t.questionCounterTpl.replace('{current}', String(index + 1)).replace('{total}', String(questions.length))}
          </p>

          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-gray-100 dark:border-slate-800 shadow-sm p-5 mt-2">
            {current.grammar_hint && (
              <div className="mb-3 rounded-xl p-3 flex flex-col gap-2" style={{ backgroundColor: '#FEF3C7' }}>
                <span
                  className="inline-block self-start text-[10px] font-extrabold uppercase tracking-wide text-white px-2 py-0.5 rounded-full"
                  style={{ backgroundColor: '#D97706' }}
                >
                  {t.grammarHintLabel}
                </span>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { label: t.grammarHintTenseLabel, value: current.grammar_hint.tense_tr },
                    { label: t.grammarHintBlankTypeLabel, value: current.grammar_hint.blank_type_tr },
                    { label: t.grammarHintStructureLabel, value: current.grammar_hint.structure_tr },
                    { label: t.grammarHintReasoningLabel, value: current.grammar_hint.reasoning_tr },
                  ].map((field, i) => (
                    <div key={i} className="bg-white dark:bg-slate-900 rounded-lg p-2">
                      <p className="text-[10px] font-bold uppercase tracking-wide text-[#8A6416] mb-0.5">{field.label}</p>
                      <p className="text-xs leading-relaxed text-gray-800 dark:text-slate-200">{field.value}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
            <p className="text-sm text-gray-800 dark:text-slate-200 leading-relaxed">{current.question_text}</p>
          </div>

          <div className="mt-4 flex flex-col gap-2.5">
            {current.options.map((opt) => {
              const isSelected = selectedOption === opt.id;
              const isCorrectOpt = revealed && opt.id === current.correct_option;
              const isWrongSelected = revealed && isSelected && opt.id !== current.correct_option;
              let borderColor = '#e5e7eb';
              if (isCorrectOpt) borderColor = '#3B6D11';
              else if (isWrongSelected) borderColor = '#dc2626';
              else if (isSelected) borderColor = '#378ADD';
              return (
                <button
                  key={opt.id}
                  disabled={revealed}
                  onClick={() => handleSelect(opt.id)}
                  className="w-full flex items-center justify-between gap-3 rounded-xl py-3 px-4 text-left text-sm bg-white dark:bg-slate-900 transition-colors"
                  style={{ borderWidth: 1.5, borderStyle: 'solid', borderColor }}
                >
                  <span className="text-gray-800 dark:text-slate-200">{opt.text}</span>
                  {isCorrectOpt && <CheckCircle2 className="w-5 h-5 shrink-0" style={{ color: '#3B6D11' }} />}
                  {isWrongSelected && <XCircle className="w-5 h-5 shrink-0 text-red-500" />}
                </button>
              );
            })}
          </div>

          {revealed && (
            <div className="mt-5 flex flex-col gap-4">
              <div
                className="rounded-2xl p-4"
                style={{ backgroundColor: selectedOption === current.correct_option ? '#EAF3DE' : '#FEE2E2' }}
              >
                <p className="text-xs font-semibold text-gray-500 dark:text-slate-400">{t.explanationLabel}</p>
                <p className="text-sm text-gray-700 dark:text-slate-300 mt-1 leading-relaxed">{current.explanation}</p>
              </div>
              <button
                onClick={handleNext}
                className="w-full bg-[#378ADD] hover:bg-[#2d73c4] text-white rounded-xl py-3 text-sm font-medium transition-colors"
              >
                {index + 1 >= questions.length ? t.finishBtn : t.nextBtn}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}