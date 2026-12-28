'use client';

// components/exams/ExamFlow.tsx — sınav çalışma akışı. variant='resources': Sınav Hazırlık (3 alt başlık);
// variant='exams': Diğer Sınavlar (sınav türü seçimi + pratik/deneme). Eski exam-prep/page.tsx'ten taşındı (15 Aralık 2026).
// V2 Yol Haritası §1.1 — mobile/src/app/(app)/exam-prep.tsx ile aynı stage-machine
// deseni ve aynı backend akışı (session/next-question/attempt/finish, bkz.
// backend/app/api/routes/exams.py). Bu alan şimdilik sadece native_lang=tr +
// learning_lang=en kullanıcılarına gösteriliyor (backend _exam_area_enabled),
// bu yüzden EXAM_STRINGS de mobildeki examStrings.ts gibi sadece tr/en dolu —
// merkezi lib/i18n.tsx sözlüğüne dokunmadan yerel çeviri (Sidebar.tsx'teki
// GAME_LABEL / dashboard'daki MSG_LABELS ile aynı yaklaşım).
import { NextExamStrip } from '@/components/schedule/NextExamStrip';
import { useEffect, useState } from 'react';
import { useBackHandler } from '@/lib/navBack';
import { useRouter, useSearchParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import {
  PenLine,
  BookOpen, CheckCircle2, XCircle, Clock, Plus, Loader2, GraduationCap, Map, Lightbulb, ChevronRight, Sparkles,
} from 'lucide-react';
import { examsApi } from '@/lib/api';
import { essayT } from '@/lib/essayStrings';
import { useLocale, type Locale } from '@/lib/i18n';
import type {
  ExamAttemptResult,
  ExamFinishResult,
  ExamSession,
  ExamSessionMode,
  ExamType,
  NextQuestionResult,
} from '@/types';
import { EXAM_LANG_NAMES, examDisplayName } from '@/lib/examLabels';

type Stage = 'loading' | 'disabled' | 'select-type' | 'select-mode' | 'playing' | 'result' | 'error';


type ExamStrings = {
  pageTitle: string;
  pageSubtitle: string;
  disabledMessage: string;
  examTypeYds: string;
  examTypeYokdil: string;
  examTypeIelts: string;
  examTypeToefl: string;
  comingSoonLabel: string;
  questionCountTpl: string;
  chooseModeTitle: string;
  modePracticeLabel: string;
  modePracticeDesc: string;
  modeMockLabel: string;
  modeMockDesc: string;
  startBtn: string;
  backBtn: string;
  exitConfirmMsg: string;
  loadingLabel: string;
  genericError: string;
  timeLeftTpl: string;
  questionCounterTpl: string;
  submitBtn: string;
  nextBtn: string;
  correctLabel: string;
  wrongLabel: string;
  explanationLabel: string;
  addWordBtn: string;
  finishBtn: string;
  doneTitle: string;
  doneScoreTpl: string;
  doneXpTpl: string;
  mockBonusTpl: string;
  levelUpTpl: string;
  playAgainBtn: string;
  backToDashboardBtn: string;
  suggestEntryLabel: string;
  suggestEntryDesc: string;
  grammarEntryLabel: string;
  grammarEntryDesc: string;
  tacticsEntryLabel: string;
  tacticsEntryDesc: string;
  reviewGrammarTopicTpl: string;
  practiceThisTopicBtn: string;
  moreResourcesLabel: string;
  // 18 Eylul 2026 -- seviye tespit sinavi (placement), tum kullanicilara
  // uygulama girisinde zorunlu yonlendirme (bkz. dashboard/page.tsx).
  placementDoneTitle: string;
  placementLevelResultTpl: string;
};

// mobile/src/i18n/examStrings.ts ile birebir aynı tr/en metinler.
const EXAM_STRINGS: Partial<Record<Locale, ExamStrings>> = {
  tr: {
    pageTitle: 'Sınav Hazırlık Alanı',
    pageSubtitle: 'YDS, YÖKDİL, IELTS ve TOEFL için örnek sorularla pratik yap, doğru cevap analizini oku, kelimeleri hazinene ekle.',
    disabledMessage: 'Sınav Hazırlık Alanı şu an sadece İngilizce öğrenen, ana dili Türkçe olan kullanıcılar için kullanılabilir.',
    examTypeYds: 'YDS',
    examTypeYokdil: 'YÖKDİL',
    examTypeIelts: 'IELTS',
    examTypeToefl: 'TOEFL',
    comingSoonLabel: 'Yakında',
    questionCountTpl: '{count} soru',
    chooseModeTitle: 'Nasıl çalışmak istersin?',
    modePracticeLabel: 'Pratik',
    modePracticeDesc: 'Süre sınırı yok, kendi hızında sorularını çöz',
    modeMockLabel: 'Deneme Sınavı',
    modeMockDesc: 'Süreli tam deneme — gerçek sınav temposunu hisset',
    startBtn: 'Başla',
    backBtn: 'Geri',
    exitConfirmMsg: 'Sınavdan çıkmak istediğine emin misin? İlerlemen kaybolabilir.',
    loadingLabel: 'Yükleniyor…',
    genericError: 'Bir şeyler ters gitti, tekrar dene.',
    timeLeftTpl: 'Kalan süre: {time}',
    questionCounterTpl: 'Soru {current} / {total}',
    submitBtn: 'Cevapla',
    nextBtn: 'Sonraki Soru',
    correctLabel: 'Doğru!',
    wrongLabel: 'Yanlış',
    explanationLabel: 'Açıklama',
    addWordBtn: 'Kelime Hazineme Ekle',
    finishBtn: 'Bitir',
    doneTitle: 'Tamamlandı!',
    doneScoreTpl: 'Skor: {score} / {total}',
    doneXpTpl: 'Kazanılan XP: {xp}',
    mockBonusTpl: 'Deneme tamamlama bonusu: +{xp} XP',
    levelUpTpl: 'Seviye atladın! Yeni seviye: {level}',
    playAgainBtn: 'Tekrar Dene',
    backToDashboardBtn: 'Panele Dön',
    suggestEntryLabel: 'Soru Öner',
    suggestEntryDesc: 'Aklına takılan bir soruyu bize gönder',
    grammarEntryLabel: 'Gramer Rehberi',
    grammarEntryDesc: 'Konuları haritada keşfet',
    tacticsEntryLabel: 'Sınav Taktikleri',
    tacticsEntryDesc: 'Konu bazlı ve genel çözüm stratejileri',
    reviewGrammarTopicTpl: '"{topic}" Konusunu İncele',
    practiceThisTopicBtn: 'Bu Konudan Pratik Yap',
    moreResourcesLabel: 'Diğer Kaynaklar',
    placementDoneTitle: 'Seviye Tespit Sınavı Tamamlandı!',
    placementLevelResultTpl: 'Tahmini seviyen: {level}',
  },
  en: {
    pageTitle: 'Exam Prep Area',
    pageSubtitle: 'Practice with sample questions for YDS, YÖKDİL, IELTS and TOEFL, read the answer analysis, and add words to your vocabulary.',
    disabledMessage: 'The Exam Prep Area is currently available only for Turkish-speaking users learning English.',
    examTypeYds: 'YDS',
    examTypeYokdil: 'YÖKDİL',
    examTypeIelts: 'IELTS',
    examTypeToefl: 'TOEFL',
    comingSoonLabel: 'Coming soon',
    questionCountTpl: '{count} questions',
    chooseModeTitle: 'How would you like to study?',
    modePracticeLabel: 'Practice',
    modePracticeDesc: 'No time limit, go at your own pace',
    modeMockLabel: 'Timed Mock Exam',
    modeMockDesc: 'A timed full mock — feel the real exam pace',
    startBtn: 'Start',
    backBtn: 'Back',
    exitConfirmMsg: 'Are you sure you want to exit the exam? Your progress may be lost.',
    loadingLabel: 'Loading…',
    genericError: 'Something went wrong, please try again.',
    timeLeftTpl: 'Time left: {time}',
    questionCounterTpl: 'Question {current} / {total}',
    submitBtn: 'Submit',
    nextBtn: 'Next Question',
    correctLabel: 'Correct!',
    wrongLabel: 'Wrong',
    explanationLabel: 'Explanation',
    addWordBtn: 'Add to My Vocabulary',
    finishBtn: 'Finish',
    doneTitle: 'Completed!',
    doneScoreTpl: 'Score: {score} / {total}',
    doneXpTpl: 'XP earned: {xp}',
    mockBonusTpl: 'Mock completion bonus: +{xp} XP',
    levelUpTpl: 'You leveled up! New level: {level}',
    playAgainBtn: 'Try Again',
    backToDashboardBtn: 'Back to Dashboard',
    suggestEntryLabel: 'Suggest a Question',
    suggestEntryDesc: 'Send us a question that comes to mind',
    grammarEntryLabel: 'Grammar Guide',
    grammarEntryDesc: 'Explore topics on the map',
    tacticsEntryLabel: 'Exam Tactics',
    tacticsEntryDesc: 'Topic-based and general solving strategies',
    reviewGrammarTopicTpl: 'Review "{topic}"',
    practiceThisTopicBtn: 'Practice This Topic',
    moreResourcesLabel: 'More Resources',
    placementDoneTitle: 'Placement Exam Completed!',
    placementLevelResultTpl: 'Your estimated level: {level}',
  },
  nl: {
    pageTitle: 'Examenvoorbereiding',
    pageSubtitle: 'Oefen met voorbeeldvragen voor YDS, YÖKDİL, IELTS en TOEFL, lees de antwoordanalyse en voeg woorden toe aan je woordenschat.',
    disabledMessage: 'Het examenvoorbereidingsgebied is momenteel alleen beschikbaar voor Turkssprekende gebruikers die Engels leren.',
    examTypeYds: 'YDS',
    examTypeYokdil: 'YÖKDİL',
    examTypeIelts: 'IELTS',
    examTypeToefl: 'TOEFL',
    comingSoonLabel: 'Binnenkort',
    questionCountTpl: '{count} vragen',
    chooseModeTitle: 'Hoe wil je studeren?',
    modePracticeLabel: 'Oefenen',
    modePracticeDesc: 'Geen tijdslimiet, ga in je eigen tempo',
    modeMockLabel: 'Proefexamen met tijdslimiet',
    modeMockDesc: 'Een volledig proefexamen op tijd — voel het echte examentempo',
    startBtn: 'Starten',
    backBtn: 'Terug',
    exitConfirmMsg: 'Weet je zeker dat je het examen wilt verlaten? Je voortgang kan verloren gaan.',
    loadingLabel: 'Laden…',
    genericError: 'Er is iets misgegaan, probeer het opnieuw.',
    timeLeftTpl: 'Resterende tijd: {time}',
    questionCounterTpl: 'Vraag {current} / {total}',
    submitBtn: 'Indienen',
    nextBtn: 'Volgende vraag',
    correctLabel: 'Goed!',
    wrongLabel: 'Fout',
    explanationLabel: 'Uitleg',
    addWordBtn: 'Toevoegen aan mijn woordenschat',
    finishBtn: 'Afronden',
    doneTitle: 'Voltooid!',
    doneScoreTpl: 'Score: {score} / {total}',
    doneXpTpl: 'Verdiende XP: {xp}',
    mockBonusTpl: 'Bonus voor voltooid proefexamen: +{xp} XP',
    levelUpTpl: 'Je bent een niveau gestegen! Nieuw niveau: {level}',
    playAgainBtn: 'Opnieuw proberen',
    backToDashboardBtn: 'Terug naar dashboard',
    suggestEntryLabel: 'Een vraag voorstellen',
    suggestEntryDesc: 'Stuur ons een vraag die bij je opkomt',
    grammarEntryLabel: 'Grammaticagids',
    grammarEntryDesc: 'Verken onderwerpen op de kaart',
    tacticsEntryLabel: 'Examentactieken',
    tacticsEntryDesc: 'Onderwerpgebonden en algemene oplossingsstrategieën',
    reviewGrammarTopicTpl: '"{topic}" herhalen',
    practiceThisTopicBtn: 'Dit onderwerp oefenen',
    moreResourcesLabel: 'Meer bronnen',
    placementDoneTitle: 'Niveaubepaling voltooid!',
    placementLevelResultTpl: 'Je geschatte niveau: {level}',
  },
  ko: {
    pageTitle: '시험 준비 영역',
    pageSubtitle: 'YDS, YÖKDİL, IELTS, TOEFL 예제 문제로 연습하고, 정답 해설을 읽고, 단어를 어휘에 추가하세요.',
    disabledMessage: '시험 준비 영역은 현재 영어를 배우는 터키어 사용자만 이용할 수 있습니다.',
    examTypeYds: 'YDS',
    examTypeYokdil: 'YÖKDİL',
    examTypeIelts: 'IELTS',
    examTypeToefl: 'TOEFL',
    comingSoonLabel: '곧 공개',
    questionCountTpl: '{count}문제',
    chooseModeTitle: '어떻게 공부하시겠어요?',
    modePracticeLabel: '연습',
    modePracticeDesc: '시간 제한 없이 내 속도로',
    modeMockLabel: '시간제 모의고사',
    modeMockDesc: '시간이 정해진 전체 모의고사 — 실제 시험 속도를 느껴 보세요',
    startBtn: '시작',
    backBtn: '뒤로',
    exitConfirmMsg: '시험을 종료할까요? 진행 상황이 사라질 수 있습니다.',
    loadingLabel: '불러오는 중…',
    genericError: '문제가 발생했습니다. 다시 시도해 주세요.',
    timeLeftTpl: '남은 시간: {time}',
    questionCounterTpl: '문제 {current} / {total}',
    submitBtn: '제출',
    nextBtn: '다음 문제',
    correctLabel: '정답!',
    wrongLabel: '오답',
    explanationLabel: '해설',
    addWordBtn: '내 어휘에 추가',
    finishBtn: '완료',
    doneTitle: '완료!',
    doneScoreTpl: '점수: {score} / {total}',
    doneXpTpl: '획득 XP: {xp}',
    mockBonusTpl: '모의고사 완료 보너스: +{xp} XP',
    levelUpTpl: '레벨업! 새 레벨: {level}',
    playAgainBtn: '다시 시도',
    backToDashboardBtn: '대시보드로 돌아가기',
    suggestEntryLabel: '문제 제안하기',
    suggestEntryDesc: '떠오르는 문제를 보내 주세요',
    grammarEntryLabel: '문법 가이드',
    grammarEntryDesc: '지도에서 주제 탐색',
    tacticsEntryLabel: '시험 전략',
    tacticsEntryDesc: '주제별 및 일반 풀이 전략',
    reviewGrammarTopicTpl: '"{topic}" 복습',
    practiceThisTopicBtn: '이 주제 연습하기',
    moreResourcesLabel: '더 많은 자료',
    placementDoneTitle: '배치 시험 완료!',
    placementLevelResultTpl: '예상 수준: {level}',
  },
  zh: {
    pageTitle: '考试备考区',
    pageSubtitle: '用 YDS、YÖKDİL、IELTS 和 TOEFL 的样题练习，阅读答案解析，并把单词加入你的词汇。',
    disabledMessage: '考试备考区目前仅面向学习英语的土耳其语用户开放。',
    examTypeYds: 'YDS',
    examTypeYokdil: 'YÖKDİL',
    examTypeIelts: 'IELTS',
    examTypeToefl: 'TOEFL',
    comingSoonLabel: '即将推出',
    questionCountTpl: '{count} 道题',
    chooseModeTitle: '你想怎么学习？',
    modePracticeLabel: '练习',
    modePracticeDesc: '不限时，按自己的节奏来',
    modeMockLabel: '限时模拟考试',
    modeMockDesc: '限时完整模拟——感受真实考试的节奏',
    startBtn: '开始',
    backBtn: '返回',
    exitConfirmMsg: '确定要退出考试吗？你的进度可能会丢失。',
    loadingLabel: '加载中…',
    genericError: '出了点问题，请重试。',
    timeLeftTpl: '剩余时间：{time}',
    questionCounterTpl: '第 {current} / {total} 题',
    submitBtn: '提交',
    nextBtn: '下一题',
    correctLabel: '答对了！',
    wrongLabel: '答错了',
    explanationLabel: '解析',
    addWordBtn: '加入我的词汇',
    finishBtn: '完成',
    doneTitle: '完成！',
    doneScoreTpl: '得分：{score} / {total}',
    doneXpTpl: '获得 XP：{xp}',
    mockBonusTpl: '模拟考试完成奖励：+{xp} XP',
    levelUpTpl: '你升级了！新等级：{level}',
    playAgainBtn: '重试',
    backToDashboardBtn: '返回仪表盘',
    suggestEntryLabel: '推荐题目',
    suggestEntryDesc: '把你想到的题目发给我们',
    grammarEntryLabel: '语法指南',
    grammarEntryDesc: '在地图上探索主题',
    tacticsEntryLabel: '考试技巧',
    tacticsEntryDesc: '按主题和通用的解题策略',
    reviewGrammarTopicTpl: '复习“{topic}”',
    practiceThisTopicBtn: '练习这个主题',
    moreResourcesLabel: '更多资源',
    placementDoneTitle: '分级考试完成！',
    placementLevelResultTpl: '你的预估水平：{level}',
  },
};

const OTHER_EXAMS: Record<string, string> = {
  tr: 'Diğer Sınavlar', en: 'Other Exams', ko: '기타 시험', zh: '其他考试', nl: 'Andere examens', ar: 'امتحانات أخرى',
  ru: 'Другие экзамены', de: 'Weitere Prüfungen', fr: 'Autres examens', es: 'Otros exámenes', it: 'Altri esami',
  ja: 'その他の試験', pt: 'Outros exames',
};
function otherExamsLabel(l: string): string { return OTHER_EXAMS[l] ?? OTHER_EXAMS.en; }

function formatTime(totalSeconds: number): string {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export default function ExamFlow({ variant }: { variant: 'resources' | 'exams' }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { locale, uiLocale } = useLocale();
  const et = EXAM_STRINGS[locale] ?? EXAM_STRINGS.tr!;

  const [stage, setStage] = useState<Stage>('loading');
  const [examLang, setExamLang] = useState<string | null>(null);
  const [examType, setExamType] = useState<ExamType | null>(null);
  const [sessionMode, setSessionMode] = useState<ExamSessionMode>('practice');
  const [session, setSession] = useState<ExamSession | null>(null);
  const [question, setQuestion] = useState<NextQuestionResult | null>(null);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [attemptResult, setAttemptResult] = useState<ExamAttemptResult | null>(null);
  const [finishResult, setFinishResult] = useState<ExamFinishResult | null>(null);
  const [timeLeft, setTimeLeft] = useState<number | null>(null);
  const [addedWords, setAddedWords] = useState<Record<string, boolean>>({});
  const [busy, setBusy] = useState(false);

  const { data: catalog } = useQuery({ queryKey: ['exam-catalog'], queryFn: examsApi.catalog, enabled: variant === 'exams' });
  const { data: examTypes, isLoading: typesLoading } = useQuery({
    queryKey: ['exam-types'],
    queryFn: examsApi.listExamTypes,
  });

  useEffect(() => {
    if (typesLoading) return;
    if (!examTypes || examTypes.length === 0) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- mount/parametre değişiminde veri çekme (fetch-on-effect) deseni; senkron setState çağrısı kasıtlı, davranış değiştirilmedi
      setStage('disabled');
    } else {
      setStage('select-type');
    }
  }, [examTypes, typesLoading]);

  // Görev Haritası v2 (10 Eylül 2026) — ?examType=&sessionMode= ile derin
  // bağlantı: content_type='quiz'/'question_practice' düğümüne dokununca
  // tür/mod seçimi atlanır, oturum doğrudan başlar (bkz. game/page.tsx'teki
  // ?mode= deseninin aynısı).
  useEffect(() => {
    if (typesLoading || !examTypes || examTypes.length === 0) return;
    const qpType = searchParams.get('examType') as ExamType | null;
    if (!qpType) return;
    const valid = examTypes.some((t) => t.exam_type === qpType);
    if (!valid) return;
    const qpMode = searchParams.get('sessionMode');
    const mode: ExamSessionMode = qpMode === 'timed_mock' ? 'timed_mock' : 'practice';
    // eslint-disable-next-line react-hooks/set-state-in-effect -- mount/parametre değişiminde derin bağlantı state'ini kurma (fetch-on-effect) deseni; senkron setState çağrısı kasıtlı
    setExamType(qpType);
    setSessionMode(mode);
    handleStart(qpType, mode);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [examTypes, typesLoading]);

  // Deneme sınavı (timed_mock) geri sayımı.
  useEffect(() => {
    if (stage !== 'playing' || timeLeft === null) return;
    if (timeLeft <= 0) {
      handleFinish();
      return;
    }
    const timer = setTimeout(() => setTimeLeft((t) => (t !== null ? t - 1 : null)), 1000);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage, timeLeft]);

  async function loadNextQuestion(sessionId: string) {
    setBusy(true);
    try {
      const next = await examsApi.nextQuestion(sessionId);
      if (next.finished) {
        await handleFinish(sessionId);
        return;
      }
      setQuestion(next);
      setSelectedOption(null);
      setAttemptResult(null);
    } catch {
      setStage('error');
    } finally {
      setBusy(false);
    }
  }

  async function handleStart(examTypeOverride?: ExamType, sessionModeOverride?: ExamSessionMode) {
    const effectiveType = examTypeOverride ?? examType;
    const effectiveMode = sessionModeOverride ?? sessionMode;
    if (!effectiveType) return;
    setBusy(true);
    try {
      const s = await examsApi.createSession(effectiveType, effectiveMode);
      setSession(s);
      // Yarim kalan placement oturumu devam ettiriliyorsa sayac kalan sureden baslar.
      setTimeLeft(s.remaining_seconds ?? s.time_limit_seconds ?? null);
      setStage('playing');
      await loadNextQuestion(s.id);
    } catch {
      setStage('error');
    } finally {
      setBusy(false);
    }
  }

  async function handleSubmit() {
    if (!session || !question?.question_id || !selectedOption) return;
    setBusy(true);
    try {
      const result = await examsApi.submitAttempt(session.id, {
        question_id: question.question_id,
        selected_option: selectedOption,
      });
      setAttemptResult(result);
    } catch {
      setStage('error');
    } finally {
      setBusy(false);
    }
  }

  async function handleAddWord(word: string) {
    if (!question?.question_id) return;
    try {
      await examsApi.addWordFromQuestion(question.question_id);
      setAddedWords((prev) => ({ ...prev, [word]: true }));
    } catch {
      /* sessiz — kritik yol değil */
    }
  }

  async function handleFinish(sessionIdOverride?: string) {
    const sid = sessionIdOverride ?? session?.id;
    if (!sid) return;
    setBusy(true);
    try {
      const result = await examsApi.finishSession(sid);
      setFinishResult(result);
      setStage('result');
    } catch {
      setStage('error');
    } finally {
      setBusy(false);
    }
  }

  // Geri kuralı (12 Aralık 2026): alttaki Geri butonu bir ÜST aşamaya döner.
  // sınav türü seçimi → mod seçimi → sınav → sonuç. En üstte (tür seçimi) Dashboard.
  useBackHandler(() => {
    if (stage === 'select-mode') { setStage('select-type'); return true; }
    if (stage === 'playing') {
      if (window.confirm(et.exitConfirmMsg)) resetToStart();
      return true;
    }
    if (stage === 'result' || stage === 'error') { resetToStart(); return true; }
    return false;
  });

  function resetToStart() {
    setExamType(null);
    setSession(null);
    setQuestion(null);
    setSelectedOption(null);
    setAttemptResult(null);
    setFinishResult(null);
    setTimeLeft(null);
    setAddedWords({});
    setStage('select-type');
  }

  // ── Yükleniyor ──
  if (stage === 'loading') {
    return (
      <div className="p-6 flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-3 text-gray-400 dark:text-slate-500">
          <Loader2 className="w-6 h-6 animate-spin" />
          <span className="text-sm">{et.loadingLabel}</span>
        </div>
      </div>
    );
  }

  // ── Kullanılamıyor ──
  if (stage === 'disabled') {
    return (
      <div className="p-6 flex flex-col items-center justify-center min-h-[70vh]">
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-gray-100 dark:border-slate-800 shadow-sm p-10 flex flex-col items-center gap-4 w-full max-w-sm text-center">
          <div className="w-14 h-14 rounded-2xl flex items-center justify-center bg-[#FAEEDA]">
            <BookOpen className="w-7 h-7" style={{ color: '#854F0B' }} />
          </div>
          <p className="text-sm text-gray-600 dark:text-slate-300">{et.disabledMessage}</p>
          <button
            onClick={() => router.push('/dashboard')}
            className="w-full mt-2 bg-gray-100 dark:bg-slate-800 text-gray-700 dark:text-slate-300 rounded-xl py-3 text-sm font-medium transition-colors hover:bg-gray-200 dark:hover:bg-slate-700"
          >
            {et.backToDashboardBtn}
          </button>
        </div>
      </div>
    );
  }

  // ── Hata ──
  if (stage === 'error') {
    return (
      <div className="p-6 flex flex-col items-center justify-center min-h-[70vh]">
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-gray-100 dark:border-slate-800 shadow-sm p-10 flex flex-col items-center gap-4 w-full max-w-sm text-center">
          <p className="text-sm text-red-600 dark:text-red-400">{et.genericError}</p>
          <button
            onClick={resetToStart}
            className="w-full bg-gray-100 dark:bg-slate-800 text-gray-700 dark:text-slate-300 rounded-xl py-3 text-sm font-medium transition-colors hover:bg-gray-200 dark:hover:bg-slate-700"
          >
            {et.backBtn}
          </button>
        </div>
      </div>
    );
  }

  // ── Sınav türü seçimi ──
  if (stage === 'select-type') {
    return (
      <div className={`p-6 mx-auto ${variant === 'exams' ? 'max-w-4xl' : 'max-w-xl'}`}>
        {variant !== 'exams' && (
        <div className="flex items-center gap-2 mb-1">
          <div className="w-8 h-8 rounded-xl bg-[#FAEEDA] flex items-center justify-center">
            <GraduationCap className="w-4 h-4" style={{ color: '#854F0B' }} />
          </div>
          <h1 className="text-lg font-bold text-gray-900 dark:text-slate-100">{et.pageTitle}</h1>
        </div>
        )}
        {variant === 'exams' && (() => {
          const items = catalog?.exams ?? [];
          const tr = locale === 'tr';
          const hues = ['#378ADD', '#7B5CFA', '#10B981', '#F59E0B', '#EF4444', '#06B6D4', '#EC4899', '#84CC16'];
          const langs = Array.from(new Set(items.map((i) => i.lang))).sort((x, y) => Number(y === catalog?.learning_lang) - Number(x === catalog?.learning_lang));
          const total = items.reduce((a, i) => a + i.question_count, 0);
          const open = items.filter((i) => i.playable).length;
          const L = (code: string) => (EXAM_LANG_NAMES[code]?.[tr ? 'tr' : 'en'] ?? code.toUpperCase());
          const DESC: Record<string, [string, string]> = {
            ielts: ['Akademik / genel İngilizce yeterlilik', 'Academic / general English proficiency'], toefl: ['Üniversite başvuruları için İngilizce', 'English for university admission'],
            goethe: ['Almanca yeterlilik sertifikası', 'German proficiency certificate'], testdaf: ['Almanya\'da üniversite için Almanca', 'German for university in Germany'],
            dele: ['İspanyolca resmi diploması', 'Official Spanish diploma'], siele: ['Uluslararası İspanyolca sınavı', 'International Spanish exam'],
            delf: ['Fransızca resmi diploması', 'Official French diploma'], tcf: ['Fransızca seviye tespit testi', 'French level test'],
            cils: ['İtalyanca yabancılar sertifikası', 'Italian certificate for foreigners'], celi: ['İtalyanca yeterlilik sertifikası', 'Italian proficiency certificate'],
            caple: ['Portekizce yeterlilik sertifikası', 'Portuguese proficiency certificate'], celpe_bras: ['Brezilya Portekizcesi sertifikası', 'Brazilian Portuguese certificate'],
            torfl: ['Rusça yabancılar sertifikası', 'Russian certificate for foreigners'], arabic_prof: ['Arapça yeterlilik sınavı', 'Arabic proficiency exam'],
            jlpt: ['Japonca yeterlilik sınavı (N5–N1)', 'Japanese proficiency (N5–N1)'], topik: ['Kore dili yeterlilik sınavı', 'Test of Proficiency in Korean'],
            hsk: ['Çince yeterlilik sınavı', 'Chinese proficiency test'], nt2: ['Hollandaca devlet sınavı', 'Dutch state exam'],
          };
          const curLang = examLang && langs.includes(examLang) ? examLang : (langs[0] ?? '');
          const langItems = items.filter((i) => i.lang === curLang);
          let n = 0;
          return (
            <>
              <div className="overflow-hidden rounded-3xl bg-gradient-to-br from-[#0B1330] via-[#16214d] to-[#2a2370] p-6 text-white shadow-lg">
                <p className="text-xs font-semibold uppercase tracking-widest text-white/50">{tr ? 'Uluslararası sertifika sınavları' : 'International certificate exams'}</p>
                <h1 className="mt-1 text-2xl font-extrabold sm:text-3xl">{otherExamsLabel(locale)}</h1>
                <p className="mt-2 max-w-2xl text-sm text-white/70">{tr ? 'YDS ve YÖKDİL dışında sistemde tanımlı tüm uluslararası sınavlar. IELTS ve TOEFL için gerçek sınav düzeninde tam deneme (Okuma · Dinleme · Yazma) ve ayrıntılı sonuç analizi vardır.' : 'All international exams in the system besides YDS and YÖKDİL. IELTS and TOEFL have full mock exams in the real exam format (Reading · Listening · Writing) with a detailed result analysis.'}</p>
                <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {[[String(items.length), tr ? 'Sınav' : 'Exams'], [String(langs.length), tr ? 'Dil' : 'Languages'], [String(open), tr ? 'Şu an açık' : 'Open now'], [total.toLocaleString(), tr ? 'Soru' : 'Questions']].map(([v, l]) => (
                    <div key={l} className="rounded-xl bg-white/10 px-3 py-2.5 text-center"><p className="text-xl font-extrabold">{v}</p><p className="text-[10px] uppercase tracking-wide text-white/60">{l}</p></div>
                  ))}
                </div>
              </div>
              {langs.length > 1 && (
                <div className="mt-4 flex flex-wrap gap-2">
                  {langs.map((l) => (
                    <button key={l} onClick={() => setExamLang(l)} className={`rounded-full px-4 py-2 text-sm font-bold transition-colors ${curLang === l ? 'bg-[#378ADD] text-white shadow' : 'bg-gray-100 text-gray-600 hover:bg-gray-200 dark:bg-slate-800 dark:text-slate-300'}`}>{L(l)}</button>
                  ))}
                </div>
              )}
              <div className="mt-4 grid grid-cols-3 gap-3">
                {[[`${langItems.filter((i) => i.playable).length}`, tr ? 'Hazır sınav' : 'Ready exams', ''], [`${langItems.length}`, tr ? 'Bu dilde sınav' : 'Exams in language', ''], [`${langItems.reduce((a, i) => a + i.question_count, 0).toLocaleString()}`, tr ? 'Soru' : 'Questions', 'text-emerald-600']].map(([v, l, cls]) => (
                  <div key={l} className="rounded-2xl border border-gray-100 bg-white p-3 text-center shadow-sm dark:border-slate-800 dark:bg-slate-900"><p className={`text-xl font-extrabold ${cls}`}>{v}</p><p className="text-[11px] text-gray-400">{l}</p></div>
                ))}
              </div>
              <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {langItems.map((info) => {
                  const type = info.exam_type;
                  const label = examDisplayName(type);
                  const hue = hues[n++ % hues.length];
                  const hasMock = ['ielts', 'toefl', 'goethe', 'testdaf', 'dele', 'siele', 'delf', 'tcf', 'celi', 'cils', 'jlpt', 'hsk', 'topik', 'nt2', 'caple', 'celpe_bras', 'torfl', 'arabic_prof'].includes(type);
                  return (
                    <div key={type} className={`group relative overflow-hidden rounded-2xl border border-gray-100 bg-white p-4 shadow-sm transition-all dark:border-slate-800 dark:bg-slate-900 ${info.playable ? 'hover:-translate-y-0.5 hover:shadow-md' : 'opacity-60'}`}>
                      <span className="absolute inset-x-0 top-0 h-1" style={{ background: info.playable ? `linear-gradient(90deg, ${hue}, ${hue}66)` : '#D1D5DB' }} />
                      <div className="flex items-start justify-between">
                        <span className="flex h-12 w-12 items-center justify-center rounded-2xl text-sm font-extrabold text-white shadow-sm" style={{ background: info.playable ? `linear-gradient(135deg, ${hue}, ${hue}BB)` : '#9CA3AF' }}>{label.replace(/[^A-Za-z0-9ÇĞİÖŞÜçğıöşü]/g, '').slice(0, 3).toUpperCase()}</span>
                        <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${info.playable ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10' : 'bg-gray-100 text-gray-500 dark:bg-slate-800'}`}>{info.playable ? (tr ? 'Hazır' : 'Ready') : (tr ? 'Kilitli' : 'Locked')}</span>
                      </div>
                      <p className="mt-3 font-bold">{label}</p>
                      <p className="text-xs text-gray-400">{DESC[type]?.[tr ? 0 : 1] ?? ''}</p>
                      <p className="mt-0.5 text-xs text-gray-400">{info.playable ? et.questionCountTpl.replace('{count}', String(info.question_count)) : info.your_language ? et.comingSoonLabel : (tr ? `${L(info.lang)} öğrenirken açılır` : `Opens when you learn ${L(info.lang)}`)}</p>
                      <div className="mt-3 flex gap-2">
                        <button disabled={!info.playable} onClick={() => { setExamType(type); setStage('select-mode'); }} className="flex-1 rounded-xl bg-blue-50 py-2.5 text-xs font-bold text-[#378ADD] transition-colors hover:bg-blue-100 disabled:cursor-not-allowed dark:bg-blue-500/10">
                          {tr ? 'Pratik testi' : 'Practice test'}
                        </button>
                        {hasMock && (
                          <button onClick={() => router.push(`/cert-mock/${type}`)} className="flex-[1.4] rounded-xl bg-gradient-to-r from-[#4C6FFF] to-[#7B5CFA] py-2.5 text-xs font-bold text-white">
                            {tr ? 'Tam deneme' : 'Full mock'}
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          );
        })()}
        {variant === 'resources' && (
        <div className="mt-6 space-y-4">
        <NextExamStrip />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <button
            onClick={() => router.push('/essay')}
            className="flex flex-col items-start gap-3 bg-white dark:bg-slate-900 rounded-2xl border border-gray-100 dark:border-slate-800 shadow-sm p-4 text-left transition-all hover:shadow-md hover:border-[#4C6FFF]/50"
          >
            <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-[#E4E9FF]">
              <PenLine className="w-5 h-5" style={{ color: '#3B5BDB' }} />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-bold text-gray-900 dark:text-slate-100 flex items-center gap-1">
                {essayT(uiLocale).title}
                <ChevronRight className="w-3.5 h-3.5 text-gray-300 dark:text-slate-600" />
              </p>
              <p className="text-xs text-gray-400 dark:text-slate-500 mt-0.5 leading-snug">{essayT(uiLocale).subtitle}</p>
            </div>
          </button>
          <button
            onClick={() => router.push('/exam-grammar')}
            className="flex flex-col items-start gap-3 bg-white dark:bg-slate-900 rounded-2xl border border-gray-100 dark:border-slate-800 shadow-sm p-4 text-left transition-all hover:shadow-md hover:border-[#378ADD]/50"
          >
            <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-[#E6F1FB]">
              <Map className="w-5 h-5" style={{ color: '#378ADD' }} />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-bold text-gray-900 dark:text-slate-100 flex items-center gap-1">
                {et.grammarEntryLabel}
                <ChevronRight className="w-3.5 h-3.5 text-gray-300 dark:text-slate-600" />
              </p>
              <p className="text-xs text-gray-400 dark:text-slate-500 mt-0.5 leading-snug">{et.grammarEntryDesc}</p>
            </div>
          </button>
          <button
            onClick={() => router.push('/exam-tactics')}
            className="flex flex-col items-start gap-3 bg-white dark:bg-slate-900 rounded-2xl border border-gray-100 dark:border-slate-800 shadow-sm p-4 text-left transition-all hover:shadow-md hover:border-[#854F0B]/50"
          >
            <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-[#FAEEDA]">
              <Sparkles className="w-5 h-5" style={{ color: '#854F0B' }} />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-bold text-gray-900 dark:text-slate-100 flex items-center gap-1">
                {et.tacticsEntryLabel}
                <ChevronRight className="w-3.5 h-3.5 text-gray-300 dark:text-slate-600" />
              </p>
              <p className="text-xs text-gray-400 dark:text-slate-500 mt-0.5 leading-snug">{et.tacticsEntryDesc}</p>
            </div>
          </button>
          <button
            onClick={() => router.push('/exam-suggest')}
            className="flex flex-col items-start gap-3 bg-white dark:bg-slate-900 rounded-2xl border border-gray-100 dark:border-slate-800 shadow-sm p-4 text-left transition-all hover:shadow-md hover:border-gray-300 dark:hover:border-slate-700"
          >
            <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-[#FAEEDA]">
              <Lightbulb className="w-5 h-5" style={{ color: '#854F0B' }} />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-bold text-gray-900 dark:text-slate-100 flex items-center gap-1">
                {et.suggestEntryLabel}
                <ChevronRight className="w-3.5 h-3.5 text-gray-300 dark:text-slate-600" />
              </p>
              <p className="text-xs text-gray-400 dark:text-slate-500 mt-0.5 leading-snug">{et.suggestEntryDesc}</p>
            </div>
          </button>
        </div>
        </div>
        )}
      </div>
    );
  }

  // ── Mod seçimi ──
  if (stage === 'select-mode') {
    return (
      <div className="p-6 max-w-xl mx-auto">
        <h1 className="text-lg font-bold text-gray-900 dark:text-slate-100">{et.chooseModeTitle}</h1>
        <div className="mt-6 flex flex-col gap-3">
          {(['practice', 'timed_mock'] as ExamSessionMode[]).map((mode) => {
            const active = sessionMode === mode;
            return (
              <button
                key={mode}
                onClick={() => setSessionMode(mode)}
                className="w-full text-left bg-white dark:bg-slate-900 rounded-2xl shadow-sm p-5 transition-all"
                style={{ border: active ? '2px solid #378ADD' : '1px solid #F1F1F4' }}
              >
                <p className="text-base font-bold text-gray-900 dark:text-slate-100">
                  {mode === 'practice' ? et.modePracticeLabel : et.modeMockLabel}
                </p>
                <p className="text-sm text-gray-400 dark:text-slate-500 mt-1">
                  {mode === 'practice' ? et.modePracticeDesc : et.modeMockDesc}
                </p>
              </button>
            );
          })}
        </div>
        <div className="mt-8 flex flex-col gap-2">
          <button
            onClick={() => handleStart()}
            disabled={busy}
            className="w-full flex items-center justify-center gap-2 bg-[#378ADD] hover:bg-[#2d73c4] disabled:opacity-60 text-white rounded-xl py-3 text-sm font-medium transition-colors"
          >
            {busy && <Loader2 className="w-4 h-4 animate-spin" />}
            {et.startBtn}
          </button>
        </div>
      </div>
    );
  }

  // ── Soru çözme ──
  if (stage === 'playing') {
    const isLastAnswered =
      !!attemptResult && !!session && !!question?.question_index && question.question_index >= session.total_questions;
    return (
      <div className="p-6 max-w-xl mx-auto">
        <div className="flex items-center justify-between mb-4">
          <span className="text-sm font-semibold text-gray-500 dark:text-slate-400">
            {question?.question_index && session
              ? et.questionCounterTpl.replace('{current}', String(question.question_index)).replace('{total}', String(session.total_questions))
              : ''}
          </span>
          {timeLeft !== null && (
            <span className="flex items-center gap-1.5 text-sm font-bold" style={{ color: '#854F0B' }}>
              <Clock className="w-4 h-4" />
              {et.timeLeftTpl.replace('{time}', formatTime(timeLeft))}
            </span>
          )}
        </div>

        {!question ? (
          <p className="text-sm text-gray-400 dark:text-slate-500">{et.loadingLabel}</p>
        ) : (
          <>
            <div className="bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800 rounded-2xl shadow-sm p-6">
              <p className="text-base text-gray-900 dark:text-slate-100 leading-relaxed">{question.question_text}</p>
            </div>

            <div className="mt-4 flex flex-col gap-2.5">
              {question.options?.map((opt) => {
                const isSelected = selectedOption === opt.id;
                const isCorrectOpt = !!attemptResult && opt.id === attemptResult.correct_option;
                const isWrongSelected = !!attemptResult && isSelected && !attemptResult.is_correct;
                let cls = 'border-gray-200 dark:border-slate-700 text-gray-700 dark:text-slate-300 hover:border-[#378ADD] hover:bg-[#E6F1FB]';
                if (attemptResult) {
                  if (isCorrectOpt) cls = 'border-[#3B6D11] bg-[#EAF3DE] text-[#3B6D11]';
                  else if (isWrongSelected) cls = 'border-red-400 bg-red-50 dark:bg-red-500/10 text-red-600 dark:text-red-400';
                  else cls = 'border-gray-100 dark:border-slate-800 text-gray-300 dark:text-slate-600';
                } else if (isSelected) {
                  cls = 'border-[#378ADD] bg-[#E6F1FB] text-[#185FA5]';
                }
                return (
                  <button
                    key={opt.id}
                    disabled={!!attemptResult}
                    onClick={() => setSelectedOption(opt.id)}
                    className={`w-full flex items-center justify-between gap-3 border-2 rounded-xl px-4 py-3.5 text-sm font-medium text-left transition-all ${cls}`}
                  >
                    <span>{opt.text}</span>
                    {isCorrectOpt && <CheckCircle2 className="w-5 h-5 shrink-0" style={{ color: '#3B6D11' }} />}
                    {isWrongSelected && <XCircle className="w-5 h-5 shrink-0 text-red-400" />}
                  </button>
                );
              })}
            </div>

            {!attemptResult ? (
              <button
                onClick={handleSubmit}
                disabled={!selectedOption || busy}
                className="w-full mt-6 flex items-center justify-center gap-2 bg-[#378ADD] hover:bg-[#2d73c4] disabled:opacity-50 text-white rounded-xl py-3 text-sm font-medium transition-colors"
              >
                {busy && <Loader2 className="w-4 h-4 animate-spin" />}
                {et.submitBtn}
              </button>
            ) : (
              <div className="mt-6 flex flex-col gap-4">
                <div
                  className="rounded-2xl p-4"
                  style={{ backgroundColor: attemptResult.is_correct ? '#EAF3DE' : '#FEE2E2' }}
                >
                  <p className="text-sm font-bold" style={{ color: attemptResult.is_correct ? '#3B6D11' : '#b91c1c' }}>
                    {attemptResult.is_correct ? et.correctLabel : et.wrongLabel}
                    {attemptResult.xp_awarded > 0 ? `  +${attemptResult.xp_awarded} XP` : ''}
                  </p>
                  <p className="text-xs font-semibold text-gray-500 dark:text-slate-400 mt-2">{et.explanationLabel}</p>
                  <p className="text-sm text-gray-700 dark:text-slate-300 mt-1 leading-relaxed">{attemptResult.explanation}</p>
                  {attemptResult.leveled_up && (
                    <p className="text-sm font-bold mt-2" style={{ color: '#534AB7' }}>
                      {et.levelUpTpl.replace('{level}', String(attemptResult.new_level ?? ''))}
                    </p>
                  )}
                </div>

                {/* Madde #3a/#3b: yanlış cevapta ilgili gramer konusuna
                    yönlendirme + aynı konudan ekstra pratik önerisi. */}
                {!attemptResult.is_correct && (attemptResult.related_grammar_topic || attemptResult.topic_tag) && (
                  <div className="flex flex-col gap-2">
                    {attemptResult.related_grammar_topic && (
                      <button
                        onClick={() => router.push(`/exam-grammar/${attemptResult.related_grammar_topic!.slug}`)}
                        className="w-full border border-[#378ADD] text-[#378ADD] rounded-xl py-2.5 text-sm font-semibold transition-colors hover:bg-[#E6F1FB]"
                      >
                        {et.reviewGrammarTopicTpl.replace('{topic}', attemptResult.related_grammar_topic.title_tr)}
                      </button>
                    )}
                    {attemptResult.topic_tag && (
                      <button
                        onClick={() =>
                          router.push(
                            `/exam-topic-practice?topic_tag=${encodeURIComponent(attemptResult.topic_tag!)}${
                              question?.question_id ? `&exclude_question_id=${encodeURIComponent(question.question_id)}` : ''
                            }`
                          )
                        }
                        className="w-full border border-gray-200 dark:border-slate-700 text-gray-600 dark:text-slate-300 rounded-xl py-2.5 text-sm font-semibold transition-colors hover:border-gray-300"
                      >
                        {et.practiceThisTopicBtn}
                      </button>
                    )}
                  </div>
                )}

                {!!attemptResult.related_words?.length && (
                  <div className="flex flex-col gap-2">
                    {attemptResult.related_words.map((rw) => (
                      <button
                        key={rw.word}
                        disabled={!!addedWords[rw.word]}
                        onClick={() => handleAddWord(rw.word)}
                        className="w-full flex items-center justify-between gap-3 border border-gray-200 dark:border-slate-700 rounded-xl p-3.5 text-left transition-colors hover:border-gray-300"
                      >
                        <div>
                          <p className="text-sm font-semibold text-gray-800 dark:text-slate-200">{rw.word}</p>
                          <p className="text-xs text-gray-400 dark:text-slate-500">{rw.meaning}</p>
                        </div>
                        {addedWords[rw.word] ? (
                          <CheckCircle2 className="w-5 h-5 shrink-0" style={{ color: '#3B6D11' }} />
                        ) : (
                          <span className="flex items-center gap-1 text-xs font-semibold shrink-0" style={{ color: '#378ADD' }}>
                            <Plus className="w-4 h-4" />
                            {et.addWordBtn}
                          </span>
                        )}
                      </button>
                    ))}
                  </div>
                )}

                <button
                  onClick={() => (session ? loadNextQuestion(session.id) : undefined)}
                  disabled={busy}
                  className="w-full flex items-center justify-center gap-2 bg-[#378ADD] hover:bg-[#2d73c4] disabled:opacity-60 text-white rounded-xl py-3 text-sm font-medium transition-colors"
                >
                  {busy && <Loader2 className="w-4 h-4 animate-spin" />}
                  {isLastAnswered ? et.finishBtn : et.nextBtn}
                </button>
              </div>
            )}
          </>
        )}
      </div>
    );
  }

  // ── Sonuç ──
  if (stage === 'result' && finishResult) {
    // 18 Eylul 2026 -- seviye tespit sinavi (placement) sonuc ekrani, diger
    // sinavlardan farkli: hesaplanan CEFR seviyesi gosterilir ve "Tekrar
    // Dene" gizlenir (bkz. backend exams.py::finish_session -> placement_level,
    // mobile/src/app/(app)/exam-prep.tsx'teki aynı mantık).
    const isPlacement = finishResult.exam_type === 'placement';
    return (
      <div className="p-6 flex flex-col items-center justify-center min-h-[70vh]">
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-gray-100 dark:border-slate-800 shadow-sm p-10 flex flex-col items-center gap-2 w-full max-w-sm text-center">
          <div className="w-16 h-16 rounded-2xl flex items-center justify-center bg-[#EAF3DE]">
            <CheckCircle2 className="w-8 h-8" style={{ color: '#3B6D11' }} />
          </div>
          <p className="text-2xl font-bold text-gray-900 dark:text-slate-100 mt-2">
            {isPlacement ? et.placementDoneTitle : et.doneTitle}
          </p>
          <p className="text-sm text-gray-500 dark:text-slate-400 mt-1">
            {et.doneScoreTpl.replace('{score}', String(finishResult.score)).replace('{total}', String(finishResult.total_questions))}
          </p>
          <p className="text-sm text-gray-500 dark:text-slate-400">{et.doneXpTpl.replace('{xp}', String(finishResult.xp_earned))}</p>
          {finishResult.mock_bonus_xp > 0 && (
            <p className="text-sm font-semibold mt-1" style={{ color: '#534AB7' }}>
              {et.mockBonusTpl.replace('{xp}', String(finishResult.mock_bonus_xp))}
            </p>
          )}
          {isPlacement && finishResult.placement_level && (
            <p className="text-sm font-bold mt-2" style={{ color: '#378ADD' }}>
              {et.placementLevelResultTpl.replace('{level}', finishResult.placement_level.toUpperCase())}
            </p>
          )}
          <div className="w-full mt-6 flex flex-col gap-2">
            {!isPlacement && (
              <button
                onClick={resetToStart}
                className="w-full bg-[#378ADD] hover:bg-[#2d73c4] text-white rounded-xl py-3 text-sm font-medium transition-colors"
              >
                {et.playAgainBtn}
              </button>
            )}
            <button
              onClick={() => router.push('/dashboard')}
              className={
                isPlacement
                  ? 'w-full bg-[#378ADD] hover:bg-[#2d73c4] text-white rounded-xl py-3 text-sm font-medium transition-colors'
                  : 'w-full bg-gray-100 dark:bg-slate-800 text-gray-700 dark:text-slate-300 rounded-xl py-3 text-sm font-medium transition-colors hover:bg-gray-200 dark:hover:bg-slate-700'
              }
            >
              {et.backToDashboardBtn}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return null;
}
