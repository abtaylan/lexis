'use client';

// app/(app)/exam-suggest/page.tsx — Sınav Hazırlık: kullanıcı soru önerisi, web.
// mobile/src/app/(app)/exam-suggest.tsx ile aynı form ve aynı backend akışı
// (POST /api/v1/exams/questions/suggest — status=pending, admin onaylayana
// kadar havuzda görünmez). exam-prep/page.tsx'in sınav türü seçim ekranındaki
// "Soru Öner" linkinden açılır.
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { CheckCircle2, ChevronLeft } from 'lucide-react';
import { examsApi } from '@/lib/api';
import { useLocale, type Locale } from '@/lib/i18n';
import type { ExamType } from '@/types';
import { examDisplayName, selectableExamTypes } from '@/lib/examLabels';

const DEFAULT_EXAM_TYPES: ExamType[] = ['yds', 'yokdil', 'ielts', 'toefl'];
const OPTION_LETTERS = ['a', 'b', 'c', 'd'];

type SuggestStrings = {
  title: string;
  subtitle: string;
  examTypeLabel: string;
  examTypeYds: string;
  examTypeYokdil: string;
  examTypeIelts: string;
  examTypeToefl: string;
  questionLabel: string;
  questionPlaceholder: string;
  optionLabelTpl: string;
  optionPlaceholderTpl: string;
  correctOptionLabel: string;
  explanationLabel: string;
  explanationPlaceholder: string;
  topicLabel: string;
  topicPlaceholder: string;
  submitBtn: string;
  backBtn: string;
  validationError: string;
  genericError: string;
  successTitle: string;
  successBody: string;
  xpAwardedTpl: string;
  anotherBtn: string;
};

const SUGGEST_STRINGS: Partial<Record<Locale, SuggestStrings>> = {
  tr: {
    title: 'Soru Öner',
    subtitle: 'Kendi hazırladığın soruyu gönder — ekibimiz onayladıktan sonra havuza eklenir ve diğer kullanıcılarla paylaşılır.',
    examTypeLabel: 'Sınav Türü',
    examTypeYds: 'YDS',
    examTypeYokdil: 'YÖKDİL',
    examTypeIelts: 'IELTS',
    examTypeToefl: 'TOEFL',
    questionLabel: 'Soru Metni',
    questionPlaceholder: 'Soruyu buraya yaz — boşluk için ------- kullanabilirsin.',
    optionLabelTpl: 'Şık {letter}',
    optionPlaceholderTpl: 'Şık {letter} metni',
    correctOptionLabel: 'Doğru Şık',
    explanationLabel: 'Açıklama (opsiyonel)',
    explanationPlaceholder: 'Doğru cevabın neden doğru olduğunu kısaca açıkla',
    topicLabel: 'Konu Etiketi (opsiyonel)',
    topicPlaceholder: 'örn. zaman kipleri, phrasal verb, okuma anlama',
    submitBtn: 'Gönder',
    backBtn: 'Geri',
    validationError: 'Lütfen soruyu, dört şıkkı da ve doğru şıkkı doldur.',
    genericError: 'Bir şeyler ters gitti, tekrar dene.',
    successTitle: 'Teşekkürler!',
    successBody: 'Sorun onay kuyruğuna eklendi. Onaylandığında havuza eklenip diğer kullanıcılarla paylaşılacak.',
    xpAwardedTpl: '+{xp} XP kazandın — onaylanınca ek XP de eklenecek.',
    anotherBtn: 'Başka Soru Öner',
  },
  en: {
    title: 'Suggest a Question',
    subtitle: 'Submit a question you wrote — once our team approves it, it will be added to the pool and shared with other users.',
    examTypeLabel: 'Exam Type',
    examTypeYds: 'YDS',
    examTypeYokdil: 'YÖKDİL',
    examTypeIelts: 'IELTS',
    examTypeToefl: 'TOEFL',
    questionLabel: 'Question Text',
    questionPlaceholder: 'Write the question here — use ------- for the blank.',
    optionLabelTpl: 'Option {letter}',
    optionPlaceholderTpl: 'Option {letter} text',
    correctOptionLabel: 'Correct Option',
    explanationLabel: 'Explanation (optional)',
    explanationPlaceholder: 'Briefly explain why the correct answer is correct',
    topicLabel: 'Topic Tag (optional)',
    topicPlaceholder: 'e.g. verb tenses, phrasal verbs, reading comprehension',
    submitBtn: 'Submit',
    backBtn: 'Back',
    validationError: 'Please fill in the question, all four options, and the correct option.',
    genericError: 'Something went wrong, please try again.',
    successTitle: 'Thank you!',
    successBody: 'Your question was added to the review queue. Once approved, it will join the pool and be shared with other users.',
    xpAwardedTpl: '+{xp} XP earned — you\'ll get bonus XP once it\'s approved.',
    anotherBtn: 'Suggest Another',
  },
  nl: {
    title: 'Een vraag voorstellen',
    subtitle: 'Dien een zelfgeschreven vraag in — zodra ons team die goedkeurt, wordt hij aan de vragenpool toegevoegd en gedeeld met andere gebruikers.',
    examTypeLabel: 'Examentype',
    examTypeYds: 'YDS',
    examTypeYokdil: 'YÖKDİL',
    examTypeIelts: 'IELTS',
    examTypeToefl: 'TOEFL',
    questionLabel: 'Vraagtekst',
    questionPlaceholder: 'Schrijf de vraag hier — gebruik ------- voor de lege plek.',
    optionLabelTpl: 'Optie {letter}',
    optionPlaceholderTpl: 'Tekst van optie {letter}',
    correctOptionLabel: 'Juiste optie',
    explanationLabel: 'Uitleg (optioneel)',
    explanationPlaceholder: 'Leg kort uit waarom het juiste antwoord juist is',
    topicLabel: 'Onderwerplabel (optioneel)',
    topicPlaceholder: 'bijv. werkwoordstijden, phrasal verbs, begrijpend lezen',
    submitBtn: 'Indienen',
    backBtn: 'Terug',
    validationError: 'Vul de vraag, alle vier de opties en de juiste optie in.',
    genericError: 'Er is iets misgegaan, probeer het opnieuw.',
    successTitle: 'Bedankt!',
    successBody: 'Je vraag is aan de beoordelingswachtrij toegevoegd. Na goedkeuring komt hij in de pool en wordt hij gedeeld met andere gebruikers.',
    xpAwardedTpl: '+{xp} XP verdiend — je krijgt bonus-XP zodra de vraag is goedgekeurd.',
    anotherBtn: 'Nog een voorstellen',
  },
  ko: {
    title: '문제 제안하기',
    subtitle: '직접 만든 문제를 제출하세요 — 팀이 승인하면 문제 풀에 추가되어 다른 사용자와 공유됩니다.',
    examTypeLabel: '시험 유형',
    examTypeYds: 'YDS',
    examTypeYokdil: 'YÖKDİL',
    examTypeIelts: 'IELTS',
    examTypeToefl: 'TOEFL',
    questionLabel: '문제 본문',
    questionPlaceholder: '여기에 문제를 쓰세요 — 빈칸은 -------로 표시하세요.',
    optionLabelTpl: '보기 {letter}',
    optionPlaceholderTpl: '보기 {letter} 내용',
    correctOptionLabel: '정답 보기',
    explanationLabel: '해설(선택)',
    explanationPlaceholder: '정답이 왜 맞는지 간단히 설명하세요',
    topicLabel: '주제 태그(선택)',
    topicPlaceholder: '예: 동사 시제, 구동사, 독해',
    submitBtn: '제출',
    backBtn: '뒤로',
    validationError: '문제, 네 개의 보기, 정답 보기를 모두 입력하세요.',
    genericError: '문제가 발생했습니다. 다시 시도해 주세요.',
    successTitle: '감사합니다!',
    successBody: '문제가 검토 대기열에 추가되었습니다. 승인되면 문제 풀에 포함되어 다른 사용자와 공유됩니다.',
    xpAwardedTpl: '+{xp} XP 획득 — 승인되면 보너스 XP를 받게 됩니다.',
    anotherBtn: '하나 더 제안하기',
  },
  zh: {
    title: '推荐题目',
    subtitle: '提交你自己写的题目——我们的团队审核通过后，它会被加入题库并与其他用户共享。',
    examTypeLabel: '考试类型',
    examTypeYds: 'YDS',
    examTypeYokdil: 'YÖKDİL',
    examTypeIelts: 'IELTS',
    examTypeToefl: 'TOEFL',
    questionLabel: '题目内容',
    questionPlaceholder: '在此写下题目——空白处用 ------- 表示。',
    optionLabelTpl: '选项 {letter}',
    optionPlaceholderTpl: '选项 {letter} 内容',
    correctOptionLabel: '正确选项',
    explanationLabel: '解析（可选）',
    explanationPlaceholder: '简要说明为什么这个答案是正确的',
    topicLabel: '主题标签（可选）',
    topicPlaceholder: '例如：动词时态、短语动词、阅读理解',
    submitBtn: '提交',
    backBtn: '返回',
    validationError: '请填写题目、全部四个选项以及正确选项。',
    genericError: '出了点问题，请重试。',
    successTitle: '谢谢！',
    successBody: '你的题目已加入审核队列。审核通过后将加入题库并与其他用户共享。',
    xpAwardedTpl: '已获得 +{xp} XP——审核通过后你还会获得额外 XP。',
    anotherBtn: '再推荐一道',
  },
};

export default function ExamSuggestPage() {
  const router = useRouter();
  const { locale } = useLocale();
  const st = SUGGEST_STRINGS[locale] ?? SUGGEST_STRINGS.tr!;

  const [examType, setExamType] = useState<ExamType>('yds');
  // Kullanicinin ogrendigi dilin sinavlari backend'den gelir (Gorev 4); hata olursa varsayilan liste kalir.
  const [examTypeOptions, setExamTypeOptions] = useState<ExamType[]>(DEFAULT_EXAM_TYPES);
  useEffect(() => {
    examsApi
      .listExamTypes()
      .then((res) => {
        const types = selectableExamTypes(res);
        if (types.length > 0) {
          setExamTypeOptions(types);
          setExamType((prev) => (types.includes(prev) ? prev : types[0]));
        }
      })
      .catch(() => {});
  }, []);
  const [questionText, setQuestionText] = useState('');
  const [optionTexts, setOptionTexts] = useState<Record<string, string>>({ a: '', b: '', c: '', d: '' });
  const [correctOption, setCorrectOption] = useState<string | null>(null);
  const [explanation, setExplanation] = useState('');
  const [topicTag, setTopicTag] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [xpAwarded, setXpAwarded] = useState(0);

  function resetForm() {
    setQuestionText('');
    setOptionTexts({ a: '', b: '', c: '', d: '' });
    setCorrectOption(null);
    setExplanation('');
    setTopicTag('');
    setError(null);
    setDone(false);
  }

  async function handleSubmit() {
    const options = OPTION_LETTERS.map((letter) => ({ id: letter, text: optionTexts[letter].trim() }));
    const allFilled = questionText.trim().length > 0 && options.every((o) => o.text.length > 0) && !!correctOption;
    if (!allFilled) {
      setError(st.validationError);
      return;
    }
    setError(null);
    setBusy(true);
    try {
      const res = await examsApi.suggestQuestion({
        exam_type: examType,
        question_text: questionText.trim(),
        options,
        correct_option: correctOption!,
        explanation: explanation.trim() || undefined,
        topic_tag: topicTag.trim() || undefined,
      });
      setXpAwarded(res.xp_awarded);
      setDone(true);
    } catch {
      setError(st.genericError);
    } finally {
      setBusy(false);
    }
  }

  const examTypeLabel = (type: ExamType) => examDisplayName(type);

  if (done) {
    return (
      <div className="p-6 max-w-xl mx-auto">
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-gray-100 dark:border-slate-800 shadow-sm p-8 flex flex-col items-center text-center">
          <CheckCircle2 className="w-10 h-10 text-emerald-500" />
          <h1 className="text-lg font-bold text-gray-900 dark:text-slate-100 mt-4">{st.successTitle}</h1>
          <p className="text-sm text-gray-500 dark:text-slate-400 mt-2 leading-relaxed">{st.successBody}</p>
          {xpAwarded > 0 && (
            <p className="text-sm font-semibold text-amber-600 dark:text-amber-400 mt-2">
              {st.xpAwardedTpl.replace('{xp}', String(xpAwarded))}
            </p>
          )}
          <div className="mt-6 w-full flex flex-col gap-3">
            <button
              onClick={resetForm}
              className="w-full py-3 rounded-xl bg-gray-900 dark:bg-slate-100 text-white dark:text-slate-900 font-semibold text-sm"
            >
              {st.anotherBtn}
            </button>
            <button
              onClick={() => router.push('/exam-prep')}
              className="w-full py-3 rounded-xl border border-gray-200 dark:border-slate-700 text-gray-700 dark:text-slate-200 font-semibold text-sm"
            >
              {st.backBtn}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-xl mx-auto">
      <button
        onClick={() => router.push('/exam-prep')}
        className="flex items-center gap-1 text-sm text-gray-400 dark:text-slate-500 hover:text-gray-600 dark:hover:text-slate-300 mb-3"
      >
        <ChevronLeft className="w-4 h-4" />
        {st.backBtn}
      </button>

      <h1 className="text-lg font-bold text-gray-900 dark:text-slate-100">{st.title}</h1>
      <p className="text-sm text-gray-500 dark:text-slate-400 mt-2 leading-relaxed">{st.subtitle}</p>

      <div className="mt-6">
        <label className="text-xs font-semibold text-gray-500 dark:text-slate-400">{st.examTypeLabel}</label>
        <div className="mt-2 flex flex-wrap gap-2">
          {examTypeOptions.map((type) => (
            <button
              key={type}
              onClick={() => setExamType(type)}
              className={`px-4 py-2 rounded-full text-sm font-semibold border transition-colors ${
                examType === type
                  ? 'bg-[#FAEEDA] border-transparent text-[#854F0B]'
                  : 'bg-white dark:bg-slate-900 border-gray-200 dark:border-slate-700 text-gray-600 dark:text-slate-300'
              }`}
            >
              {examTypeLabel(type)}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4">
        <label className="text-xs font-semibold text-gray-500 dark:text-slate-400">{st.questionLabel}</label>
        <textarea
          value={questionText}
          onChange={(e) => setQuestionText(e.target.value)}
          placeholder={st.questionPlaceholder}
          rows={3}
          className="mt-2 w-full rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-gray-900 dark:text-slate-100 p-3 text-sm resize-none"
        />
      </div>

      <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
        {OPTION_LETTERS.map((letter) => (
          <div key={letter}>
            <label className="text-xs font-semibold text-gray-500 dark:text-slate-400">
              {st.optionLabelTpl.replace('{letter}', letter.toUpperCase())}
            </label>
            <input
              value={optionTexts[letter]}
              onChange={(e) => setOptionTexts((prev) => ({ ...prev, [letter]: e.target.value }))}
              placeholder={st.optionPlaceholderTpl.replace('{letter}', letter.toUpperCase())}
              className="mt-2 w-full rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-gray-900 dark:text-slate-100 p-3 text-sm"
            />
          </div>
        ))}
      </div>

      <div className="mt-4">
        <label className="text-xs font-semibold text-gray-500 dark:text-slate-400">{st.correctOptionLabel}</label>
        <div className="mt-2 flex flex-wrap gap-2">
          {OPTION_LETTERS.map((letter) => (
            <button
              key={letter}
              onClick={() => setCorrectOption(letter)}
              className={`w-10 h-10 rounded-full text-sm font-bold border transition-colors ${
                correctOption === letter
                  ? 'bg-[#FAEEDA] border-transparent text-[#854F0B]'
                  : 'bg-white dark:bg-slate-900 border-gray-200 dark:border-slate-700 text-gray-600 dark:text-slate-300'
              }`}
            >
              {letter.toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4">
        <label className="text-xs font-semibold text-gray-500 dark:text-slate-400">{st.explanationLabel}</label>
        <textarea
          value={explanation}
          onChange={(e) => setExplanation(e.target.value)}
          placeholder={st.explanationPlaceholder}
          rows={2}
          className="mt-2 w-full rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-gray-900 dark:text-slate-100 p-3 text-sm resize-none"
        />
      </div>

      <div className="mt-4">
        <label className="text-xs font-semibold text-gray-500 dark:text-slate-400">{st.topicLabel}</label>
        <input
          value={topicTag}
          onChange={(e) => setTopicTag(e.target.value)}
          placeholder={st.topicPlaceholder}
          className="mt-2 w-full rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-gray-900 dark:text-slate-100 p-3 text-sm"
        />
      </div>

      {error ? <p className="mt-4 text-sm text-red-500">{error}</p> : null}

      <button
        onClick={handleSubmit}
        disabled={busy}
        className="mt-6 w-full py-3 rounded-xl bg-gray-900 dark:bg-slate-100 text-white dark:text-slate-900 font-semibold text-sm disabled:opacity-60"
      >
        {st.submitBtn}
      </button>
    </div>
  );
}
