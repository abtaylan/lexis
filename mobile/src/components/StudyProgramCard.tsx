// src/components/StudyProgramCard.tsx
//
// Adaptif Öğrenme Motoru Madde 2 (24 Eylül 2026) — "Bu Haftanın Programı"
// dashboard kartı. Veri: GET /study-program/current (bkz.
// backend/app/services/study_program_service.py). Program haftada bir kez
// (Pazartesi) güncel performansa göre yeniden üretilir; ilerleme her
// yüklemede canlı hesaplanır. available=false ise (öğrenilen dilde soru
// içeriği yok) kart hiç gösterilmez — dashboard.tsx bunu kontrol eder.
import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ChevronDown, ChevronRight, ChevronUp } from 'lucide-react-native';
import type { Locale } from '@/i18n/locales';
import type { StudyProgram, StudyProgramTopic } from '@/api/types';
import { useThemeColors } from '@/hooks/useThemeColors';
import { radius, spacing } from '@/constants/theme';
import { Card } from '@/components/ui/Card';
import { ExamTacticCard } from '@/components/ExamTacticCard';

type ThemeColors = ReturnType<typeof useThemeColors>;

export type Strings = {
  title: string;
  subtitle: string;
  levelTpl: string;
  wordsTitle: string;
  wordsTpl: string;
  reviewsTpl: string;
  wordsCta: string;
  topicsTitle: string;
  topicsCta: string;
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
  // 23 Kasım 2026 -- "Haftalık Toplu Pratik"
  bulkTitle: string;
  bulkTpl: string;
  bulkAllDoneTpl: string;
  bulkCta: string;
  monthlyTitle: string;
  monthlyLocked: string;
  monthlyTpl: string;
  monthlyDone: string;
  monthlyCta: string;
};

export const STRINGS: Partial<Record<Locale, Strings>> = {
  tr: {
    title: 'Bu Haftanın Programı',
    subtitle: 'Performansına göre her Pazartesi yenilenir',
    levelTpl: 'Seviye {level}',
    wordsTitle: 'Bugünün kelime hedefi',
    wordsTpl: '{done}/{goal} yeni kelime',
    reviewsTpl: '{n} tekrar bekliyor',
    wordsCta: 'Çalış',
    topicsTitle: 'Odak konular',
    topicsCta: 'Tümünü görmek için dokun',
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
    topicsCta: 'Tap to see all',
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
    topicsCta: 'Tik om alles te zien',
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
    topicsCta: '탭하여 모두 보기',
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
    topicsCta: '点击查看全部',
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
  },
};

// Kartın açık/kapalı tercihi cihazda saklanır; ilk açılışta kapalıdır.
const OPEN_KEY = 'lexis_study_program_open';

export function fill(tpl: string, vars: Record<string, string | number>): string {
  return Object.entries(vars).reduce((acc, [k, v]) => acc.replace(`{${k}}`, String(v)), tpl);
}

export function Bar({ value, max, color, c }: { value: number; max: number; color: string; c: ThemeColors }) {
  const pct = max > 0 ? Math.min(100, Math.round((value / max) * 100)) : 0;
  return (
    <View style={{ height: 6, width: '100%', borderRadius: 999, backgroundColor: c.border, overflow: 'hidden' }}>
      <View style={{ height: '100%', width: `${pct}%`, borderRadius: 999, backgroundColor: color }} />
    </View>
  );
}

export function TopicRow({ topic, s, c }: { topic: StudyProgramTopic; s: Strings; c: ThemeColors }) {
  return (
    <View style={[styles.topicRow, { borderColor: c.border }]}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm }}>
        <View style={{ flex: 1 }}>
          <Text style={{ fontSize: 14, fontWeight: '600', color: c.text }} numberOfLines={1}>
            {topic.title}
          </Text>
          <Text style={{ fontSize: 12, marginTop: 2, color: topic.reason === 'weak' ? c.danger : c.textMuted }}>
            {topic.reason === 'weak' ? s.weak : s.next}
            <Text style={{ color: c.textMuted }}>
              {' · '}
              {topic.done
                ? s.done
                : fill(s.progressTpl, { done: Math.min(topic.practiced_count, topic.target_count), target: topic.target_count })}
            </Text>
          </Text>
        </View>
        <View style={{ flexDirection: 'row', gap: spacing.xs }}>
          {topic.grammar_slug && (
            <Pressable
              onPress={() => router.push({ pathname: '/(app)/exam-grammar-detail', params: { slug: topic.grammar_slug! } })}
              style={[styles.pillBtn, { borderColor: c.primary }]}
            >
              <Text style={{ color: c.primary, fontSize: 12, fontWeight: '700' }}>{s.review}</Text>
            </Pressable>
          )}
          <Pressable
            onPress={() => router.push({ pathname: '/(app)/exam-topic-practice', params: { topic_tag: topic.topic_tag } })}
            style={[styles.pillBtn, { borderColor: c.warning }]}
          >
            <Text style={{ color: c.warning, fontSize: 12, fontWeight: '700' }}>{s.practice}</Text>
          </Pressable>
        </View>
      </View>
      <View style={{ marginTop: spacing.xs }}>
        <Bar value={topic.practiced_count} max={topic.target_count} color={topic.done ? c.success : c.warning} c={c} />
      </View>
      {/* 24 Kasım 2026 -- Behçet'in kullanıcı isteği: o günkü/haftaki konuyla
          eşleşen Sınav Taktiği, konunun hemen altında daraltılmış kart
          olarak gösterilir, aynı zamanda bu taktiğe de çalışılmış olur. */}
      {!!topic.tactic && (
        <View style={{ marginTop: spacing.xs }}>
          <ExamTacticCard title={topic.tactic.title_tr} tactic={topic.tactic.tactic_tr} examples={topic.tactic.examples_tr} breakdown={topic.tactic.breakdown} />
        </View>
      )}
    </View>
  );
}

export function StudyProgramCard({ program, locale }: { program: StudyProgram; locale: Locale }) {
  const c = useThemeColors();
  const s = STRINGS[locale] ?? STRINGS.tr!;
  const [open, setOpen] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(OPEN_KEY)
      .then((v) => {
        if (v === '1') setOpen(true);
      })
      .catch(() => {});
  }, []);

  function toggle() {
    setOpen(!open);
    AsyncStorage.setItem(OPEN_KEY, open ? '0' : '1').catch(() => {});
  }

  if (!program.available || program.focus_topics.length === 0) return null;
  const today = program.today;
  const quiz = program.weekend_quiz;
  const bulk = program.bulk_practice;
  const monthly = program.monthly_exam;

  return (
    <Card style={{ marginTop: spacing.sm }}>
      <Pressable
        onPress={toggle}
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        style={{ flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: spacing.sm }}
      >
        <View style={{ flex: 1 }}>
          <Text style={{ fontSize: 15, fontWeight: '700', color: c.text }}>{s.title}</Text>
          <Text style={{ fontSize: 12, color: c.textMuted, marginTop: 2 }}>{s.subtitle}</Text>
        </View>
        {!!program.level && (
          <View style={[styles.levelBadge, { backgroundColor: c.accentSoft }]}>
            <Text style={{ fontSize: 11, fontWeight: '700', color: c.primary }}>
              {fill(s.levelTpl, { level: program.level.toUpperCase() })}
            </Text>
          </View>
        )}
        {open ? <ChevronUp color={c.textMuted} size={20} /> : <ChevronDown color={c.textMuted} size={20} />}
      </Pressable>

      {open && (
      <>
      {!!today && (
        <View style={[styles.topicRow, { borderColor: c.border, marginTop: spacing.sm }]}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm }}>
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 12, fontWeight: '600', color: c.textMuted }}>{s.wordsTitle}</Text>
              <Text style={{ fontSize: 14, fontWeight: '600', color: c.text, marginTop: 2 }}>
                {fill(s.wordsTpl, { done: today.new_words_today, goal: today.new_word_goal })}
                {today.reviews_due > 0 && (
                  <Text style={{ fontSize: 12, fontWeight: '400', color: c.textMuted }}>
                    {' · '}
                    {fill(s.reviewsTpl, { n: today.reviews_due })}
                  </Text>
                )}
              </Text>
            </View>
            <Pressable onPress={() => router.push('/(app)/game')} style={[styles.pillBtn, { borderColor: c.primary }]}>
              <Text style={{ color: c.primary, fontSize: 12, fontWeight: '700' }}>{s.wordsCta}</Text>
            </Pressable>
          </View>
          <View style={{ marginTop: spacing.xs }}>
            <Bar value={today.new_words_today} max={today.new_word_goal} color={c.primary} c={c} />
          </View>
        </View>
      )}

      {/* Odak konular — kullanıcı isteği (25 Eylül 2026): "Odak konular
          bölümü ekranda çok yer kaplıyor, orası küçük bir alan olsun,
          oraya tıklayınca ek bir sayfa açılsın, onun içinde sıralansın
          konular." Tam liste artık study-focus-topics.tsx'te (bkz.
          app/(app)/study-focus-topics.tsx); burada sadece ilk konunun
          önizlemesiyle küçük, tıklanabilir bir özet var. */}
      <Pressable
        onPress={() => router.push('/(app)/study-focus-topics')}
        style={({ pressed }) => [styles.topicsSummaryRow, { borderColor: c.border, opacity: pressed ? 0.85 : 1 }]}
      >
        <View style={{ flex: 1 }}>
          <Text style={{ fontSize: 12, fontWeight: '600', color: c.textMuted }}>
            {s.topicsTitle} · {program.completed_topics}/{program.focus_topics.length}
          </Text>
          <Text style={{ fontSize: 14, fontWeight: '600', color: c.text, marginTop: 2 }} numberOfLines={1}>
            {program.focus_topics[0]?.title}
            {program.focus_topics.length > 1 ? `  +${program.focus_topics.length - 1}` : ''}
          </Text>
        </View>
        <ChevronRight color={c.textMuted} size={18} />
      </Pressable>

      {!!quiz && (
        <View style={[styles.quizRow, { borderColor: c.border }]}>
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 14, fontWeight: '600', color: c.text }}>{s.quizTitle}</Text>
            <Text style={{ fontSize: 12, color: c.textMuted, marginTop: 2 }}>
              {!quiz.available ? s.quizLocked : quiz.done ? s.quizDone : fill(s.quizTpl, { done: quiz.answered_count, target: quiz.target_count })}
            </Text>
          </View>
          {quiz.available && !quiz.done && (
            <Pressable
              onPress={() => router.push({ pathname: '/(app)/exam-topic-practice', params: { topic_tag: 'weekly-quiz' } })}
              style={[styles.quizCta, { backgroundColor: c.primary }]}
            >
              <Text style={{ color: '#fff', fontSize: 12, fontWeight: '700' }}>{s.quizCta}</Text>
            </Pressable>
          )}
        </View>
      )}

      {/* 23 Kasım 2026 -- "Haftalık Toplu Pratik" (Behçet'in kullanıcı
          isteği): weekend_quiz'den farklı olarak hafta sonunu beklemez,
          odak konular belirlenir belirlenmez kullanılabilir. */}
      {!!bulk && bulk.available && (
        <View style={[styles.quizRow, { borderColor: c.border }]}>
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 14, fontWeight: '600', color: c.text }}>{s.bulkTitle}</Text>
            <Text style={{ fontSize: 12, color: c.textMuted, marginTop: 2 }}>
              {fill(bulk.all_topics_done ? s.bulkAllDoneTpl : s.bulkTpl, { count: bulk.topic_count })}
            </Text>
          </View>
          <Pressable
            onPress={() => router.push({ pathname: '/(app)/exam-topic-practice', params: { topic_tag: 'weekly-bulk-practice' } })}
            style={[styles.quizCta, { backgroundColor: bulk.all_topics_done ? c.primary : c.textMuted }]}
          >
            <Text style={{ color: '#fff', fontSize: 12, fontWeight: '700' }}>{s.bulkCta}</Text>
          </Pressable>
        </View>
      )}

      {/* 24 Kasım 2026 -- "Ayın Taktik Sınavı" (Behçet'in kullanıcı isteği):
          weekend_quiz ile AYNI desen, ama ay sonuna doğru açılır ve o ay
          boyunca öğrenilen TÜM odak konularını kapsar. */}
      {!!monthly && (
        <View style={[styles.quizRow, { borderColor: c.border }]}>
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 14, fontWeight: '600', color: c.text }}>{s.monthlyTitle}</Text>
            <Text style={{ fontSize: 12, color: c.textMuted, marginTop: 2 }}>
              {!monthly.available
                ? s.monthlyLocked
                : monthly.done
                  ? s.monthlyDone
                  : fill(s.monthlyTpl, { done: monthly.answered_count, target: monthly.target_count })}
            </Text>
          </View>
          {monthly.available && !monthly.done && (
            <Pressable
              onPress={() => router.push({ pathname: '/(app)/exam-topic-practice', params: { topic_tag: 'monthly-tactic-exam' } })}
              style={[styles.quizCta, { backgroundColor: c.primary }]}
            >
              <Text style={{ color: '#fff', fontSize: 12, fontWeight: '700' }}>{s.monthlyCta}</Text>
            </Pressable>
          )}
        </View>
      )}
      </>
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  topicsSummaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
    borderWidth: 1,
    borderRadius: radius.md,
    padding: spacing.sm,
    marginTop: spacing.sm,
  },
  topicRow: { borderWidth: 1, borderRadius: radius.md, padding: spacing.sm },
  pillBtn: { borderWidth: 1, borderRadius: radius.sm, paddingHorizontal: spacing.sm, paddingVertical: 6 },
  levelBadge: { borderRadius: 999, paddingHorizontal: spacing.sm, paddingVertical: 4 },
  quizRow: {
    marginTop: spacing.sm,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderRadius: radius.md,
    padding: spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  quizCta: { borderRadius: radius.sm, paddingHorizontal: spacing.md, paddingVertical: 8 },
});
