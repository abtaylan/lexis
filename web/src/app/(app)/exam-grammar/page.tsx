'use client';

// app/(app)/exam-grammar/page.tsx — Sınav Hazırlık: Gramer Rehberi "harita"
// sayfası, web. V2 — kullanıcı talebi: eski düz liste kullanıcı dostu değildi,
// "hangi konuya ne zaman çalışacağımı karıştırmadan" gezinebileceği tematik,
// ilerlemeli bir harita istendi (bkz. LEXIS_DEVIR_2026-09-09.md). Her
// kategori (bölüm) dolambaçlı bir yol üzerinde bir "durak" (nod) olarak
// gösterilir; bir durağa dokununca altındaki konular açılır, bir konuya
// dokununca mevcut /exam-grammar/[slug] detay sayfasına gidilir (o sayfa
// değişmedi). İlerleme (hangi konulara bakıldığı) lib/grammarProgress.ts
// üzerinden sadece tarayıcıda (localStorage) tutulur — backend'de kullanıcı
// bazlı bir grammar-progress tablosu yok, bu bilinçli olarak eklenmedi.
import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ChevronRight,
  Loader2,
  CheckCircle2,
  Clock,
  RefreshCw,
  GitBranch,
  ShieldCheck,
  Link2,
  FileText,
  MessageCircle,
  Puzzle,
  AlignLeft,
  Rocket,
  Type,
  Users,
  Sparkles,
  MapPin,
  HelpCircle,
  BookOpen,
  type LucideIcon,
} from 'lucide-react';
import { grammarApi } from '@/lib/api';
import { useLocale, type Locale } from '@/lib/i18n';
import { useVisitedTopics } from '@/lib/grammarProgress';
import type { GrammarCategory, GrammarTopicSummary } from '@/types';

const L: Partial<Record<Locale, Record<string, string>>> = {
  tr: {
    back: 'Geri',
    title: 'Gramer Rehberi',
    subtitle: 'YDS/YÖKDİL sınavlarında en sık çıkan konular — kural, örnek ve Türkçe konuşanlara özgü hatalar.',
    mapHint: 'Bir durağa dokun, altındaki konuları gör. Bir konuyu incelediğinde harita üzerinde işaretlenir.',
    overallProgressTpl: '{done} / {total} konu incelendi',
    emptyState: 'Bu kategoride henüz konu yok.',
    loading: 'Yükleniyor…',
    doneLabel: 'Tamamlandı',
    inProgressTpl: '{done}/{total} konu',
    notStartedLabel: 'Henüz başlanmadı',
    langUnavailable: 'Gramer Rehberi şu anda sadece İngilizce öğrenenler için hazır. Diğer diller için içerik yakında eklenecek.',
  },
  en: {
    back: 'Back',
    title: 'Grammar Guide',
    subtitle: 'The most common topics in YDS/YÖKDİL exams — rules, examples, and mistakes specific to Turkish speakers.',
    mapHint: 'Tap a stop to see its topics. A topic gets marked on the map once you open it.',
    overallProgressTpl: '{done} / {total} topics reviewed',
    emptyState: 'No topics in this category yet.',
    loading: 'Loading…',
    doneLabel: 'Completed',
    inProgressTpl: '{done}/{total} topics',
    notStartedLabel: 'Not started yet',
    langUnavailable: 'The Grammar Guide is currently only available for English learners. Content for other languages is coming soon.',
  },
  nl: {
    back: 'Terug',
    title: 'Grammaticagids',
    subtitle: 'De meest voorkomende onderwerpen in YDS/YÖKDİL-examens — regels, voorbeelden en fouten die typisch zijn voor Turkse sprekers.',
    mapHint: 'Tik op een halte om de onderwerpen te zien. Een onderwerp wordt op de kaart gemarkeerd zodra je het opent.',
    overallProgressTpl: '{done} / {total} onderwerpen herhaald',
    emptyState: 'Nog geen onderwerpen in deze categorie.',
    loading: 'Laden…',
    doneLabel: 'Voltooid',
    inProgressTpl: '{done}/{total} onderwerpen',
    notStartedLabel: 'Nog niet begonnen',
    langUnavailable: 'De grammaticagids is momenteel alleen beschikbaar voor leerlingen van het Engels. Inhoud voor andere talen komt binnenkort.',
  },
  ko: {
    back: '뒤로',
    title: '문법 가이드',
    subtitle: 'YDS/YÖKDİL 시험에서 가장 자주 나오는 주제 — 규칙, 예문, 터키어 화자가 자주 하는 실수.',
    mapHint: '정거장을 탭하면 주제가 표시됩니다. 주제를 열면 지도에 표시됩니다.',
    overallProgressTpl: '{done} / {total}개 주제 복습 완료',
    emptyState: '이 카테고리에는 아직 주제가 없습니다.',
    loading: '불러오는 중…',
    doneLabel: '완료',
    inProgressTpl: '{done}/{total}개 주제',
    notStartedLabel: '아직 시작하지 않음',
    langUnavailable: '문법 가이드는 현재 영어 학습자만 이용할 수 있습니다. 다른 언어는 곧 제공됩니다.',
  },
  zh: {
    back: '返回',
    title: '语法指南',
    subtitle: 'YDS/YÖKDİL 考试中最常见的主题——规则、例句，以及土耳其语使用者特有的错误。',
    mapHint: '点击站点查看其主题。打开某个主题后，它会在地图上被标记。',
    overallProgressTpl: '已复习 {done} / {total} 个主题',
    emptyState: '此分类下还没有主题。',
    loading: '加载中…',
    doneLabel: '已完成',
    inProgressTpl: '{done}/{total} 个主题',
    notStartedLabel: '尚未开始',
    langUnavailable: '语法指南目前仅面向英语学习者。其他语言的内容即将推出。',
  },
};

const CATEGORY_ICONS: Record<string, LucideIcon> = {
  tenses: Clock,
  passive: RefreshCw,
  conditionals: GitBranch,
  modals: ShieldCheck,
  clauses: Link2,
  'articles-nouns': FileText,
  'reported-speech': MessageCircle,
  'phrasal-vocab': Puzzle,
  'sentence-structure': AlignLeft,
  future: Rocket,
  'ing-to-infinitive': Type,
  'pronouns-determiners': Users,
  'adjectives-adverbs': Sparkles,
  prepositions: MapPin,
  'questions-auxiliaries': HelpCircle,
};

const LEVEL_STYLE: Record<string, { bg: string; color: string }> = {
  a2: { bg: '#EAF3DE', color: '#3B6D11' },
  b1: { bg: '#E6F1FB', color: '#378ADD' },
  b2: { bg: '#EEEDFE', color: '#534AB7' },
  c1: { bg: '#FAEEDA', color: '#854F0B' },
};

export default function ExamGrammarPage() {
  const router = useRouter();
  const { locale } = useLocale();
  const t = L[locale] ?? L.tr!;

  const [expanded, setExpanded] = useState<Set<string>>(new Set());
  // useSyncExternalStore tabanlı — SSR'da boş küme, mount sonrası gerçek
  // localStorage değeriyle güvenli şekilde senkronize olur (bkz. lib/grammarProgress.ts).
  const visited = useVisitedTopics();

  const { data: categories, isLoading: categoriesLoading } = useQuery({
    queryKey: ['grammar-categories'],
    queryFn: grammarApi.listCategories,
  });
  const { data: topics, isLoading: topicsLoading } = useQuery({
    queryKey: ['grammar-topics'],
    queryFn: grammarApi.listTopics,
  });

  const loading = categoriesLoading || topicsLoading;

  const topicsByCategory: Record<string, GrammarTopicSummary[]> = useMemo(() => {
    const map: Record<string, GrammarTopicSummary[]> = {};
    (topics ?? []).forEach((topic) => {
      if (!map[topic.category_id]) map[topic.category_id] = [];
      map[topic.category_id].push(topic);
    });
    Object.values(map).forEach((list) => list.sort((a, b) => a.sort_order - b.sort_order));
    return map;
  }, [topics]);

  const orderedCategories: GrammarCategory[] = useMemo(
    () => [...(categories ?? [])].sort((a, b) => a.sort_order - b.sort_order),
    [categories]
  );

  const totalTopics = topics?.length ?? 0;
  const totalVisited = useMemo(
    () => (topics ?? []).filter((topic) => visited.has(topic.slug)).length,
    [topics, visited]
  );
  const overallPct = totalTopics > 0 ? Math.round((totalVisited / totalTopics) * 100) : 0;

  function toggleCategory(id: string) {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function openTopic(slug: string) {
    router.push(`/exam-grammar/${slug}`);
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

      <h1 className="text-lg font-bold text-gray-900 dark:text-slate-100">{t.title}</h1>
      <p className="text-sm text-gray-500 dark:text-slate-400 mt-2 leading-relaxed">{t.subtitle}</p>

      {!loading && totalTopics > 0 && (
        <div className="mt-5 bg-white dark:bg-slate-900 rounded-2xl border border-gray-100 dark:border-slate-800 shadow-sm p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-gray-500 dark:text-slate-400">
              {t.overallProgressTpl.replace('{done}', String(totalVisited)).replace('{total}', String(totalTopics))}
            </span>
            <span className="text-xs font-bold" style={{ color: '#378ADD' }}>
              %{overallPct}
            </span>
          </div>
          <div className="mt-2 h-2 rounded-full bg-gray-100 dark:bg-slate-800 overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{ width: `${overallPct}%`, backgroundColor: '#378ADD' }}
            />
          </div>
          <p className="text-xs text-gray-400 dark:text-slate-500 mt-2.5 leading-relaxed">{t.mapHint}</p>
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center py-20 text-gray-400 dark:text-slate-500">
          <Loader2 className="w-6 h-6 animate-spin" />
        </div>
      ) : orderedCategories.length === 0 ? (
        // Task #13/#14 (25 Eylul 2026): grammar_topics su an sadece
        // learning_lang='en' icin dolu -- list_categories() bu durumda bos
        // dizi donuyor (bkz. backend/app/api/routes/grammar.py::
        // _grammar_area_enabled), sayfa onceden sessizce bomboş kalıyordu
        // (sadece kesikli yol cizgisi gorunuyordu).
        <div className="mt-8 bg-white dark:bg-slate-900 rounded-2xl border border-gray-100 dark:border-slate-800 shadow-sm p-4">
          <p className="text-sm text-gray-500 dark:text-slate-400 leading-relaxed">{t.langUnavailable}</p>
        </div>
      ) : (
        <div className="relative mt-8">
          {/* Merkezdeki kesikli "yol" çizgisi — duraklar sırayla üzerine dizilir. */}
          <div
            aria-hidden
            className="absolute left-1/2 top-8 bottom-8 w-0.5 -translate-x-1/2 border-l-2 border-dashed border-gray-200 dark:border-slate-700"
          />
          <div className="relative flex flex-col gap-5">
            {orderedCategories.map((category, index) => {
              const categoryTopics = topicsByCategory[category.id] ?? [];
              const Icon = CATEGORY_ICONS[category.slug] ?? BookOpen;
              const doneCount = categoryTopics.filter((topic) => visited.has(topic.slug)).length;
              const isComplete = categoryTopics.length > 0 && doneCount === categoryTopics.length;
              const isStarted = doneCount > 0;
              const isOpen = expanded.has(category.id);
              const alignEnd = index % 2 === 1;

              let circleClass = 'bg-white dark:bg-slate-900 border-gray-200 dark:border-slate-700';
              let iconClass = 'text-gray-400 dark:text-slate-500';
              if (isComplete) {
                circleClass = 'border-transparent';
                iconClass = 'text-white';
              } else if (isStarted) {
                circleClass = 'dark:bg-slate-800 border-[#378ADD]';
                iconClass = 'text-[#378ADD]';
              }

              return (
                <div key={category.id} className="flex flex-col gap-3">
                  <div className={`flex ${alignEnd ? 'justify-end pr-2 sm:pr-6' : 'justify-start pl-2 sm:pl-6'}`}>
                    <button
                      onClick={() => toggleCategory(category.id)}
                      className="flex flex-col items-center gap-1.5 w-24 group"
                    >
                      <span
                        className={`relative w-16 h-16 rounded-full border-2 flex items-center justify-center shadow-sm transition-all group-hover:scale-105 group-active:scale-95 ${circleClass}`}
                        style={isComplete ? { backgroundColor: '#378ADD' } : { backgroundColor: isStarted ? '#E6F1FB' : undefined }}
                      >
                        <Icon className={`w-6 h-6 ${iconClass}`} />
                        {isComplete && (
                          <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-white dark:bg-slate-900 flex items-center justify-center shadow">
                            <CheckCircle2 className="w-4 h-4" style={{ color: '#3B6D11' }} />
                          </span>
                        )}
                      </span>
                      <span className="text-xs font-bold text-gray-700 dark:text-slate-300 text-center leading-tight line-clamp-2">
                        {category.name_tr}
                      </span>
                      <span className="text-[10px] font-semibold text-gray-400 dark:text-slate-500">
                        {isComplete
                          ? t.doneLabel
                          : isStarted
                          ? t.inProgressTpl.replace('{done}', String(doneCount)).replace('{total}', String(categoryTopics.length))
                          : `${categoryTopics.length > 0 ? categoryTopics.length : ''}`}
                      </span>
                    </button>
                  </div>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.2 }}
                        className="overflow-hidden"
                      >
                        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-gray-100 dark:border-slate-800 shadow-sm p-3">
                          {categoryTopics.length === 0 ? (
                            <p className="text-sm text-gray-400 dark:text-slate-500 p-2">{t.emptyState}</p>
                          ) : (
                            <div className="flex flex-col gap-1.5">
                              {categoryTopics.map((topic) => {
                                const topicDone = visited.has(topic.slug);
                                const levelStyle = LEVEL_STYLE[topic.level] ?? LEVEL_STYLE.b1;
                                return (
                                  <button
                                    key={topic.id}
                                    onClick={() => openTopic(topic.slug)}
                                    className="w-full flex items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left transition-colors hover:bg-gray-50 dark:hover:bg-slate-800"
                                  >
                                    <div className="min-w-0 flex items-center gap-2.5">
                                      {topicDone ? (
                                        <CheckCircle2 className="w-4 h-4 shrink-0" style={{ color: '#3B6D11' }} />
                                      ) : (
                                        <span className="w-4 h-4 shrink-0 rounded-full border-2 border-gray-200 dark:border-slate-600" />
                                      )}
                                      <span className="text-sm font-semibold text-gray-800 dark:text-slate-200 truncate">
                                        {topic.topic_number ? `${topic.topic_number}. ` : ''}
                                        {topic.title_tr}
                                      </span>
                                    </div>
                                    <div className="flex items-center gap-2 shrink-0">
                                      <span
                                        className="px-2 py-0.5 rounded-full text-[10px] font-bold hidden sm:inline-block"
                                        style={{ backgroundColor: levelStyle.bg, color: levelStyle.color }}
                                      >
                                        {topic.level.toUpperCase()}
                                      </span>
                                      <ChevronRight className="w-4 h-4 text-gray-300 dark:text-slate-600" />
                                    </div>
                                  </button>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
