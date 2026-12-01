'use client';

// app/(app)/exam-tactics/page.tsx — "Sınav Taktikleri", web.
// mobile/src/app/(app)/exam-tactics.tsx ile aynı desen: GET /exams/tactics'ten
// gelen satırlar ikiye ayrılır — topic_tag DOLU olanlar (gerçek bir gramer
// konusuna bağlı, başlığa tıklayınca YERİNDE açılır/kapanır, altındaki
// "Pratik Yap" butonuna basınca o konunun soru havuzuna götürür) ve
// topic_tag BOŞ olanlar (soru-TİPİNE ait genel strateji, "Genel Stratejiler"
// grubunda her zaman açık gösterilir, bkz. backend list_exam_tactics).
//
// 23 Kasım 2026 kullanıcı geri bildirimi ("başlıklara tıklayınca
// ayrıntıları görmeliyiz ... sarı renkli alan okunaklı olmuyor ... örnekler
// çok olmalı, taktikler isimlendirilmeli"): önceden konu bazlı taktiklere
// tıklayınca direkt pratik sayfasına gidiliyordu -- artık ortak
// ExamTacticCard bileşeniyle yerinde açılıp kapanıyor (literal sayfa
// numaralı "sayfalama" yerine akordeon -- sadece 25 taktik olduğu için bu
// daha kullanışlı) ve birden fazla örnek + okunaklı nötr metin rengiyle
// gösteriliyor.
import { useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, Loader2, Sparkles } from 'lucide-react';
import { examsApi } from '@/lib/api';
import { useLocale, type Locale } from '@/lib/i18n';
import type { ExamTacticItem } from '@/types';
import { ExamTacticCard } from '@/components/ExamTacticCard';

const L: Partial<Record<Locale, Record<string, string>>> = {
  tr: {
    back: 'Geri',
    title: 'Sınav Taktikleri',
    subtitle: 'YDS/YÖKDİL sorularında çoğu zaman kelime veya gramer bilgisinden önce bir çözüm taktiği işe yarar.',
    generalGroupLabel: 'Genel Stratejiler',
    topicGroupLabel: 'Konu Bazlı Taktikler',
    topicLabel: 'Konu',
    badgeLabel: 'Taktik',
    examplesLabel: 'Örnekler',
    criticalSummaryLabel: 'Kritik Gramer Özeti',
    practiceBtn: 'Bu Konudan Pratik Yap',
    loading: 'Yükleniyor…',
    error: 'Bir şeyler ters gitti, tekrar dene.',
    empty: 'Henüz taktik eklenmedi.',
  },
  en: {
    back: 'Back',
    title: 'Exam Tactics',
    subtitle: 'On YDS/YÖKDİL questions, a solving tactic is often more useful than vocabulary or grammar knowledge alone.',
    generalGroupLabel: 'General Strategies',
    topicGroupLabel: 'Topic-Based Tactics',
    topicLabel: 'Topic',
    badgeLabel: 'Tactic',
    examplesLabel: 'Examples',
    criticalSummaryLabel: 'Critical Grammar Summary',
    practiceBtn: 'Practice This Topic',
    loading: 'Loading…',
    error: 'Something went wrong, please try again.',
    empty: 'No tactics added yet.',
  },
  nl: {
    back: 'Terug',
    title: 'Examentactieken',
    subtitle: 'Bij YDS/YÖKDİL-vragen is een oplossingstactiek vaak nuttiger dan alleen kennis van woordenschat of grammatica.',
    generalGroupLabel: 'Algemene strategieën',
    topicGroupLabel: 'Tactieken per onderwerp',
    topicLabel: 'Onderwerp',
    badgeLabel: 'Tactiek',
    examplesLabel: 'Voorbeelden',
    criticalSummaryLabel: 'Belangrijkste grammaticasamenvatting',
    practiceBtn: 'Dit onderwerp oefenen',
    loading: 'Laden…',
    error: 'Er is iets misgegaan, probeer het opnieuw.',
    empty: 'Nog geen tactieken toegevoegd.',
  },
  ko: {
    back: '뒤로',
    title: '시험 전략',
    subtitle: 'YDS/YÖKDİL 문제에서는 어휘나 문법 지식만으로는 부족하고 풀이 전략이 더 유용한 경우가 많습니다.',
    generalGroupLabel: '일반 전략',
    topicGroupLabel: '주제별 전략',
    topicLabel: '주제',
    badgeLabel: '전략',
    examplesLabel: '예문',
    criticalSummaryLabel: '핵심 문법 요약',
    practiceBtn: '이 주제 연습하기',
    loading: '불러오는 중…',
    error: '문제가 발생했습니다. 다시 시도해 주세요.',
    empty: '아직 추가된 전략이 없습니다.',
  },
  zh: {
    back: '返回',
    title: '考试技巧',
    subtitle: '在 YDS/YÖKDİL 题目中，解题技巧往往比单纯的词汇或语法知识更有用。',
    generalGroupLabel: '通用策略',
    topicGroupLabel: '按主题的技巧',
    topicLabel: '主题',
    badgeLabel: '技巧',
    examplesLabel: '例句',
    criticalSummaryLabel: '重点语法总结',
    practiceBtn: '练习这个主题',
    loading: '加载中…',
    error: '出了点问题，请重试。',
    empty: '还没有添加技巧。',
  },
};

export default function ExamTacticsPage() {
  const router = useRouter();
  const { locale } = useLocale();
  const t = L[locale] ?? L.tr!;

  const { data, isLoading, isError } = useQuery({
    queryKey: ['exam-tactics'],
    queryFn: examsApi.listTactics,
  });

  const generalTactics = useMemo(() => (data ?? []).filter((item) => !item.topic_tag), [data]);
  const topicTactics = useMemo(() => (data ?? []).filter((item) => !!item.topic_tag), [data]);

  function openTopicPractice(item: ExamTacticItem) {
    if (!item.topic_tag) return;
    router.push(`/exam-topic-practice?topic_tag=${encodeURIComponent(item.topic_tag)}&limit=8`);
  }

  return (
    <div className="p-6 max-w-xl mx-auto">
      <button
        onClick={() => router.push('/exam-prep')}
        className="flex items-center gap-1.5 text-sm font-semibold text-gray-500 dark:text-slate-400 hover:text-gray-700 dark:hover:text-slate-200 mb-4"
      >
        <ArrowLeft className="w-4 h-4" />
        {t.back}
      </button>

      <div className="flex items-center gap-2 mb-1">
        <div className="w-8 h-8 rounded-xl bg-[#FAEEDA] flex items-center justify-center">
          <Sparkles className="w-4 h-4" style={{ color: '#854F0B' }} />
        </div>
        <h1 className="text-lg font-bold text-gray-900 dark:text-slate-100">{t.title}</h1>
      </div>
      <p className="text-sm text-gray-500 dark:text-slate-400 mt-2 leading-relaxed">{t.subtitle}</p>

      {isLoading ? (
        <div className="flex items-center justify-center py-20 text-gray-400 dark:text-slate-500">
          <Loader2 className="w-6 h-6 animate-spin" />
        </div>
      ) : isError ? (
        <p className="text-sm text-red-600 dark:text-red-400 mt-6">{t.error}</p>
      ) : (data?.length ?? 0) === 0 ? (
        <p className="text-sm text-gray-400 dark:text-slate-500 mt-6">{t.empty}</p>
      ) : (
        <div className="mt-6 flex flex-col gap-6">
          {generalTactics.length > 0 && (
            <div>
              <p className="text-xs font-bold uppercase tracking-wide text-gray-400 dark:text-slate-500 mb-3">
                {t.generalGroupLabel}
              </p>
              <div className="flex flex-col gap-3">
                {generalTactics.map((item) => (
                  <ExamTacticCard
                    key={item.id}
                    collapsible
                    title={item.title_tr}
                    tactic={item.tactic_tr}
                    examples={item.examples_tr}
                    breakdown={item.breakdown}
                    badgeLabel={t.badgeLabel}
                    examplesLabel={t.examplesLabel}
                    criticalSummaryLabel={t.criticalSummaryLabel}
                  />
                ))}
              </div>
            </div>
          )}

          {topicTactics.length > 0 && (
            <div>
              <p className="text-xs font-bold uppercase tracking-wide text-gray-400 dark:text-slate-500 mb-3">
                {t.topicGroupLabel}
              </p>
              <div className="flex flex-col gap-3">
                {topicTactics.map((item) => (
                  <ExamTacticCard
                    key={item.id}
                    collapsible
                    title={item.title_tr}
                    subtitle={item.related_grammar_topic ? `${t.topicLabel}: ${item.related_grammar_topic.title_tr}` : null}
                    tactic={item.tactic_tr}
                    examples={item.examples_tr}
                    breakdown={item.breakdown}
                    badgeLabel={t.badgeLabel}
                    examplesLabel={t.examplesLabel}
                    criticalSummaryLabel={t.criticalSummaryLabel}
                    footer={
                      <button
                        onClick={() => openTopicPractice(item)}
                        className="w-full bg-[#378ADD] hover:bg-[#2d73c4] text-white rounded-xl py-2.5 text-sm font-medium transition-colors"
                      >
                        {t.practiceBtn}
                      </button>
                    }
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
