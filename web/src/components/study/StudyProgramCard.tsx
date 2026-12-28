'use client';

// web/src/components/study/StudyProgramCard.tsx
//
// Adaptif Öğrenme Motoru Madde 2 (24 Eylül 2026) — "Bu Haftanın Programı"
// dashboard kartı. Veri: GET /study-program/current (bkz.
// backend/app/services/study_program_service.py). Program haftada bir kez
// (Pazartesi) güncel performansa göre yeniden üretilir; buradaki ilerleme
// her yüklemede canlı hesaplanır. Backend available=false dönerse (öğrenilen
// dilde soru içeriği yok) kart hiç gösterilmez.

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ChevronDown } from 'lucide-react';
import type { Locale } from '@/lib/i18n';
import type { StudyProgram } from '@/types';
import { ExamTacticCard } from '@/components/ExamTacticCard';

type Strings = {
  title: string;
  subtitle: string;
  levelTpl: string;
  wordsTitle: string;
  wordsTpl: string;
  reviewsTpl: string;
  wordsCta: string;
  topicsTitle: string;
  weak: string;
  next: string;
  progressTpl: string;
  done: string;
  review: string;
  practice: string;
  quizTitle: string;
  quizLocked: string;
  quizTpl: string;
  quizDone: string;
  quizCta: string;
  bulkTitle: string;
  bulkTpl: string;
  bulkAllDoneTpl: string;
  bulkCta: string;
  monthlyTitle: string;
  monthlyLocked: string;
  monthlyTpl: string;
  monthlyDone: string;
  monthlyCta: string;
  tacticBadgeLabel: string;
  tacticExamplesLabel: string;
  tacticCriticalSummaryLabel: string;
};

const STRINGS: Partial<Record<Locale, Strings>> = {
  tr: {
    title: 'Bu Haftanın Programı',
    subtitle: 'Performansına göre her Pazartesi yenilenir',
    levelTpl: 'Seviye {level}',
    wordsTitle: 'Bugünün kelime hedefi',
    wordsTpl: '{done}/{goal} yeni kelime',
    reviewsTpl: '{n} tekrar bekliyor',
    wordsCta: 'Çalış',
    topicsTitle: 'Odak konular',
    weak: 'Zayıf konu',
    next: 'Sıradaki konu',
    progressTpl: '{done}/{target} soru',
    done: 'Tamamlandı',
    review: 'İncele',
    practice: 'Pratik Yap',
    quizTitle: 'Hafta sonu quizi',
    quizLocked: 'Cumartesi açılır — odak konulardan karışık 10 soru',
    quizTpl: '{done}/{target} soru cevaplandı',
    quizDone: 'Bu haftanın quizi tamamlandı',
    quizCta: 'Başla',
    bulkTitle: 'Haftalık toplu pratik',
    bulkTpl: '{count} konudan geniş bir soru seti',
    bulkAllDoneTpl: 'Konuları bitirdin — {count} konudan toplu pratik zamanı!',
    bulkCta: 'Başla',
    monthlyTitle: 'Ayın taktik sınavı',
    monthlyLocked: 'Ay sonuna doğru açılır — bu ay öğrendiğin konuların taktik sınavı',
    monthlyTpl: '{done}/{target} soru cevaplandı',
    monthlyDone: 'Bu ayın taktik sınavı tamamlandı',
    monthlyCta: 'Başla',
    tacticBadgeLabel: 'Taktik',
    tacticExamplesLabel: 'Örnekler',
    tacticCriticalSummaryLabel: 'Kritik Gramer Özeti',
  },
  en: {
    title: "This Week's Plan",
    subtitle: 'Refreshed every Monday based on your performance',
    levelTpl: 'Level {level}',
    wordsTitle: "Today's word goal",
    wordsTpl: '{done}/{goal} new words',
    reviewsTpl: '{n} reviews due',
    wordsCta: 'Study',
    topicsTitle: 'Focus topics',
    weak: 'Weak topic',
    next: 'Next topic',
    progressTpl: '{done}/{target} questions',
    done: 'Done',
    review: 'Review',
    practice: 'Practice',
    quizTitle: 'Weekend quiz',
    quizLocked: 'Unlocks on Saturday — 10 mixed questions from your focus topics',
    quizTpl: '{done}/{target} questions answered',
    quizDone: "This week's quiz is done",
    quizCta: 'Start',
    bulkTitle: 'Weekly bulk practice',
    bulkTpl: 'A large question set from {count} topics',
    bulkAllDoneTpl: "You've finished your topics — time for bulk practice on {count} topics!",
    bulkCta: 'Start',
    monthlyTitle: "This month's tactic exam",
    monthlyLocked: 'Unlocks near month end — a tactic exam on everything you learned this month',
    monthlyTpl: '{done}/{target} questions answered',
    monthlyDone: "This month's tactic exam is done",
    monthlyCta: 'Start',
    tacticBadgeLabel: 'Tactic',
    tacticExamplesLabel: 'Examples',
    tacticCriticalSummaryLabel: 'Critical Grammar Summary',
  },
  nl: {
    title: "Plan van deze week",
    subtitle: 'Elke maandag vernieuwd op basis van je prestaties',
    levelTpl: 'Niveau {level}',
    wordsTitle: "Woorddoel van vandaag",
    wordsTpl: '{done}/{goal} nieuwe woorden',
    reviewsTpl: '{n} herhalingen te doen',
    wordsCta: 'Studeren',
    topicsTitle: 'Focusonderwerpen',
    weak: 'Zwak onderwerp',
    next: 'Volgend onderwerp',
    progressTpl: '{done}/{target} vragen',
    done: 'Klaar',
    review: 'Herhalen',
    practice: 'Oefenen',
    quizTitle: 'Weekendquiz',
    quizLocked: 'Ontgrendelt zaterdag — 10 gemengde vragen uit je focusonderwerpen',
    quizTpl: '{done}/{target} vragen beantwoord',
    quizDone: "De quiz van deze week is klaar",
    quizCta: 'Starten',
    bulkTitle: 'Wekelijkse groepsoefening',
    bulkTpl: 'Een grote vragenset uit {count} onderwerpen',
    bulkAllDoneTpl: "Je bent klaar met je onderwerpen — tijd voor groepsoefening over {count} onderwerpen!",
    bulkCta: 'Starten',
    monthlyTitle: "Tactiekexamen van deze maand",
    monthlyLocked: 'Ontgrendelt tegen het einde van de maand — een tactiekexamen over alles wat je deze maand hebt geleerd',
    monthlyTpl: '{done}/{target} vragen beantwoord',
    monthlyDone: "Het tactiekexamen van deze maand is klaar",
    monthlyCta: 'Starten',
    tacticBadgeLabel: 'Tactiek',
    tacticExamplesLabel: 'Voorbeelden',
    tacticCriticalSummaryLabel: 'Belangrijkste grammaticasamenvatting',
  },
  ko: {
    title: "이번 주 계획",
    subtitle: '성과에 따라 매주 월요일에 갱신됩니다',
    levelTpl: '레벨 {level}',
    wordsTitle: "오늘의 단어 목표",
    wordsTpl: '새 단어 {done}/{goal}개',
    reviewsTpl: '복습 {n}개 예정',
    wordsCta: '학습',
    topicsTitle: '집중 주제',
    weak: '취약 주제',
    next: '다음 주제',
    progressTpl: '{done}/{target}문제',
    done: '완료',
    review: '복습',
    practice: '연습',
    quizTitle: '주말 퀴즈',
    quizLocked: '토요일에 열립니다 — 집중 주제에서 뽑은 10문제',
    quizTpl: '{done}/{target}문제 응답',
    quizDone: "이번 주 퀴즈를 완료했습니다",
    quizCta: '시작',
    bulkTitle: '주간 집중 연습',
    bulkTpl: '{count}개 주제의 대규모 문제 세트',
    bulkAllDoneTpl: "주제를 모두 마쳤어요 — {count}개 주제 집중 연습을 할 시간입니다!",
    bulkCta: '시작',
    monthlyTitle: "이번 달 전략 시험",
    monthlyLocked: '월말 즈음 열립니다 — 이번 달에 배운 모든 내용의 전략 시험',
    monthlyTpl: '{done}/{target}문제 응답',
    monthlyDone: "이번 달 전략 시험을 완료했습니다",
    monthlyCta: '시작',
    tacticBadgeLabel: '전략',
    tacticExamplesLabel: '예문',
    tacticCriticalSummaryLabel: '핵심 문법 요약',
  },
  zh: {
    title: "本周计划",
    subtitle: '根据你的表现，每周一刷新',
    levelTpl: '等级 {level}',
    wordsTitle: "今日单词目标",
    wordsTpl: '新单词 {done}/{goal}',
    reviewsTpl: '待复习 {n} 项',
    wordsCta: '学习',
    topicsTitle: '重点主题',
    weak: '薄弱主题',
    next: '下一个主题',
    progressTpl: '{done}/{target} 道题',
    done: '完成',
    review: '复习',
    practice: '练习',
    quizTitle: '周末测验',
    quizLocked: '周六解锁——从你的重点主题中出 10 道混合题',
    quizTpl: '已回答 {done}/{target} 道题',
    quizDone: "本周测验已完成",
    quizCta: '开始',
    bulkTitle: '每周集中练习',
    bulkTpl: '来自 {count} 个主题的大量题目',
    bulkAllDoneTpl: "你已完成所有主题——该对 {count} 个主题进行集中练习了！",
    bulkCta: '开始',
    monthlyTitle: "本月技巧考试",
    monthlyLocked: '临近月底解锁——涵盖本月所学全部内容的技巧考试',
    monthlyTpl: '已回答 {done}/{target} 道题',
    monthlyDone: "本月技巧考试已完成",
    monthlyCta: '开始',
    tacticBadgeLabel: '技巧',
    tacticExamplesLabel: '例句',
    tacticCriticalSummaryLabel: '重点语法总结',
  },
};

// Kartın açık/kapalı tercihi tarayıcıda saklanır; ilk açılışta kapalıdır.
const OPEN_KEY = 'lexis_study_program_open';

function fill(tpl: string, vars: Record<string, string | number>): string {
  return Object.entries(vars).reduce((acc, [k, v]) => acc.replace(`{${k}}`, String(v)), tpl);
}

function Bar({ value, max, color }: { value: number; max: number; color: string }) {
  const pct = max > 0 ? Math.min(100, Math.round((value / max) * 100)) : 0;
  return (
    <div className="h-1.5 w-full rounded-full bg-gray-100 dark:bg-slate-800 overflow-hidden">
      <div className="h-full rounded-full transition-all" style={{ width: `${pct}%`, backgroundColor: color }} />
    </div>
  );
}

export function StudyProgramCard({ program, locale }: { program: StudyProgram; locale: Locale }) {
  const router = useRouter();
  const s = (STRINGS[locale] ?? STRINGS.tr)!;
  // Kart yalnızca istemcide veri geldikten sonra çizildiği için tercih doğrudan okunabilir.
  const [open, setOpen] = useState(() => {
    try {
      return typeof window !== 'undefined' && localStorage.getItem(OPEN_KEY) === '1';
    } catch {
      return false;
    }
  });

  function toggle() {
    setOpen(!open);
    try {
      localStorage.setItem(OPEN_KEY, open ? '0' : '1');
    } catch {}
  }

  if (!program.available || program.focus_topics.length === 0) return null;
  const today = program.today;
  const quiz = program.weekend_quiz;
  const bulk = program.bulk_practice;
  const monthly = program.monthly_exam;

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-gray-100 dark:border-slate-800 shadow-sm p-4">
      <button
        type="button"
        onClick={toggle}
        aria-expanded={open}
        className="flex w-full items-start justify-between gap-2 text-left"
      >
        <span>
          <span className="block text-sm font-bold text-gray-900 dark:text-slate-100">{s.title}</span>
          <span className="block text-xs text-gray-400 dark:text-slate-500 mt-0.5">{s.subtitle}</span>
        </span>
        <span className="flex items-center gap-2 shrink-0">
          {program.level && (
            <span
              className="text-[11px] font-bold rounded-full px-2 py-0.5"
              style={{ backgroundColor: '#E6F1FB', color: '#185FA5' }}
            >
              {fill(s.levelTpl, { level: program.level.toUpperCase() })}
            </span>
          )}
          <ChevronDown className={`h-5 w-5 text-gray-400 transition-transform ${open ? 'rotate-180' : ''}`} />
        </span>
      </button>

      {open && (
      <>

      {today && (
        <div className="mt-3 rounded-xl border border-gray-100 dark:border-slate-800 p-3">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-xs font-semibold text-gray-500 dark:text-slate-400">{s.wordsTitle}</p>
              <p className="text-sm font-semibold text-gray-800 dark:text-slate-200 mt-0.5">
                {fill(s.wordsTpl, { done: today.new_words_today, goal: today.new_word_goal })}
                {today.reviews_due > 0 && (
                  <span className="text-xs font-normal text-gray-400 dark:text-slate-500">
                    {' · '}
                    {fill(s.reviewsTpl, { n: today.reviews_due })}
                  </span>
                )}
              </p>
            </div>
            <button
              onClick={() => router.push('/game')}
              className="text-xs font-bold rounded-lg border px-2.5 py-1.5 shrink-0"
              style={{ borderColor: '#378ADD', color: '#378ADD' }}
            >
              {s.wordsCta}
            </button>
          </div>
          <div className="mt-2">
            <Bar value={today.new_words_today} max={today.new_word_goal} color="#378ADD" />
          </div>
        </div>
      )}

      <p className="text-xs font-semibold text-gray-500 dark:text-slate-400 mt-3">
        {s.topicsTitle} · {program.completed_topics}/{program.focus_topics.length}
      </p>
      <div className="flex flex-col gap-2 mt-2">
        {program.focus_topics.map((t) => (
          <div key={t.topic_tag} className="rounded-xl border border-gray-100 dark:border-slate-800 p-3">
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-sm font-semibold text-gray-800 dark:text-slate-200 truncate">{t.title}</p>
                <p className="text-xs mt-0.5" style={{ color: t.reason === 'weak' ? '#A32D2D' : '#6B7280' }}>
                  {t.reason === 'weak' ? s.weak : s.next}
                  <span className="text-gray-400 dark:text-slate-500">
                    {' · '}
                    {t.done
                      ? s.done
                      : fill(s.progressTpl, { done: Math.min(t.practiced_count, t.target_count), target: t.target_count })}
                  </span>
                </p>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                {t.grammar_slug && (
                  <button
                    onClick={() => router.push(`/exam-grammar/${t.grammar_slug}`)}
                    className="text-xs font-bold rounded-lg border px-2.5 py-1.5"
                    style={{ borderColor: '#378ADD', color: '#378ADD' }}
                  >
                    {s.review}
                  </button>
                )}
                <button
                  onClick={() => router.push(`/exam-topic-practice?topic_tag=${encodeURIComponent(t.topic_tag)}`)}
                  className="text-xs font-bold rounded-lg border px-2.5 py-1.5"
                  style={{ borderColor: '#854F0B', color: '#854F0B' }}
                >
                  {s.practice}
                </button>
              </div>
            </div>
            <div className="mt-2">
              <Bar value={t.practiced_count} max={t.target_count} color={t.done ? '#3B6D11' : '#854F0B'} />
            </div>
            {/* 24 Kasım 2026 -- Behçet'in kullanıcı isteği: o günkü/haftaki
                konuyla eşleşen Sınav Taktiği, konunun hemen altında
                daraltılmış kart olarak gösterilir. */}
            {!!t.tactic && (
              <div className="mt-2">
                <ExamTacticCard
                  title={t.tactic.title_tr}
                  tactic={t.tactic.tactic_tr}
                  examples={t.tactic.examples_tr}
                  breakdown={t.tactic.breakdown}
                  badgeLabel={s.tacticBadgeLabel}
                  examplesLabel={s.tacticExamplesLabel}
                  criticalSummaryLabel={s.tacticCriticalSummaryLabel}
                />
              </div>
            )}
          </div>
        ))}
      </div>

      {quiz && (
        <div className="mt-3 flex items-center justify-between gap-3 rounded-xl border border-dashed border-gray-200 dark:border-slate-700 p-3">
          <div className="min-w-0">
            <p className="text-sm font-semibold text-gray-800 dark:text-slate-200">{s.quizTitle}</p>
            <p className="text-xs text-gray-400 dark:text-slate-500 mt-0.5">
              {!quiz.available
                ? s.quizLocked
                : quiz.done
                  ? s.quizDone
                  : fill(s.quizTpl, { done: quiz.answered_count, target: quiz.target_count })}
            </p>
          </div>
          {quiz.available && !quiz.done && (
            <button
              onClick={() => router.push('/exam-topic-practice?topic_tag=weekly-quiz')}
              className="text-xs font-bold rounded-lg px-3 py-1.5 text-white shrink-0"
              style={{ backgroundColor: '#378ADD' }}
            >
              {s.quizCta}
            </button>
          )}
        </div>
      )}

      {/* 23 Kasım 2026 -- "Haftalık Toplu Pratik": hafta sonu quizinden
          BAĞIMSIZ, her gün kullanılabilen, çok daha büyük bir soru seti
          (bkz. backend StudyProgramBulkPractice, mobile aynı deseni
          mobile/src/components/StudyProgramCard.tsx'te kullanıyor). */}
      {!!bulk && bulk.available && (
        <div className="mt-3 flex items-center justify-between gap-3 rounded-xl border border-gray-100 dark:border-slate-800 p-3">
          <div className="min-w-0">
            <p className="text-sm font-semibold text-gray-800 dark:text-slate-200">{s.bulkTitle}</p>
            <p className="text-xs text-gray-400 dark:text-slate-500 mt-0.5">
              {fill(bulk.all_topics_done ? s.bulkAllDoneTpl : s.bulkTpl, { count: bulk.topic_count })}
            </p>
          </div>
          <button
            onClick={() => router.push('/exam-topic-practice?topic_tag=weekly-bulk-practice')}
            className="text-xs font-bold rounded-lg px-3 py-1.5 text-white shrink-0"
            style={{ backgroundColor: bulk.all_topics_done ? '#378ADD' : '#9CA3AF' }}
          >
            {s.bulkCta}
          </button>
        </div>
      )}

      {/* 24 Kasım 2026 -- "Ayın Taktik Sınavı" (Behçet'in kullanıcı isteği):
          weekend_quiz ile AYNI desen, ama ay sonuna doğru açılır ve o ay
          boyunca öğrenilen TÜM odak konularını kapsar. */}
      {!!monthly && (
        <div className="mt-3 flex items-center justify-between gap-3 rounded-xl border border-dashed border-gray-200 dark:border-slate-700 p-3">
          <div className="min-w-0">
            <p className="text-sm font-semibold text-gray-800 dark:text-slate-200">{s.monthlyTitle}</p>
            <p className="text-xs text-gray-400 dark:text-slate-500 mt-0.5">
              {!monthly.available
                ? s.monthlyLocked
                : monthly.done
                  ? s.monthlyDone
                  : fill(s.monthlyTpl, { done: monthly.answered_count, target: monthly.target_count })}
            </p>
          </div>
          {monthly.available && !monthly.done && (
            <button
              onClick={() => router.push('/exam-topic-practice?topic_tag=monthly-tactic-exam')}
              className="text-xs font-bold rounded-lg px-3 py-1.5 text-white shrink-0"
              style={{ backgroundColor: '#378ADD' }}
            >
              {s.monthlyCta}
            </button>
          )}
        </div>
      )}
      </>
      )}
    </div>
  );
}
