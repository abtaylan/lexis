'use client';

// app/(app)/report/page.tsx — "Raporum" (Kullanıcı Raporu) sayfası.
// İstatistik & Raporlama V2 öncelik #3, madde A: dönemsel (bu hafta/ay) tüm
// ilerleme özetini bir önceki eşit uzunluktaki döneme kıyasla % değişimiyle
// gösterir (bkz. backend: report_service.py::get_user_report,
// GET /stats/report?period=week|month). Mevcut /stats sayfası (grafikler,
// kelime türü dağılımı) değişmeden kalıyor — bu ayrı, "bu dönem nasıl
// geçti" özetine odaklanan bir sayfa.
//
// 2 Aralık 2026 — profesyonel görünüm turu (yalnızca arayüz; backend ve çeviri
// dosyaları değişmedi): segmentli dönem seçici, dönem tarih aralığı, üstte 4
// kartlık özet şeridi (KPI), konu doğruluğu için ilerleme çubukları, ham
// slug yerine okunur konu adları, lig kademesi için yerelleştirilmiş adlar,
// tekrar eden lig geçmişi satırları yerine tarihli/rozetli liste, gelişim
// modunda günlük çalışma grafiği ve yükleme iskeleti.
import { useCallback, useEffect, useState } from 'react';
import {
  Clock, Flame, BookOpen, Gamepad2, Target, Map, Award, Trophy, Sparkles,
  ArrowUp, ArrowDown, Minus, Globe, CalendarDays, Zap,
} from 'lucide-react';
import { clsx } from 'clsx';
import {
  statsApi,
  type UserReport,
  type UserGrowthReport,
  type UserReportTopicAccuracy,
  type UserReportActivity,
} from '@/lib/api';
import { ReportExportMenu } from '@/components/reports/ReportExportMenu';
import { useLocale, type Locale } from '@/lib/i18n';
import { REPORT_L } from '@/lib/reportLocale';
import { ACTIVITY_L, type ActivityStrings } from '@/lib/reportActivityLocale';
import { TIER_NAMES, formatDateRange } from '@/lib/leagueLocale';
import { PageHeader } from '@/components/layout/PageHeader';

type Period = 'week' | 'month' | 'growth';
type ReportStrings = (typeof REPORT_L)[Locale];

// Bölüm başına tutarlı bir vurgu rengi (ikon kutusu için) — sayfa taranırken
// kartlar arasında görsel ayrım sağlıyor.
const TONES = {
  blue: 'bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400',
  orange: 'bg-orange-50 text-orange-600 dark:bg-orange-500/10 dark:text-orange-400',
  green: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400',
  purple: 'bg-violet-50 text-violet-600 dark:bg-violet-500/10 dark:text-violet-400',
  amber: 'bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-400',
  rose: 'bg-rose-50 text-rose-600 dark:bg-rose-500/10 dark:text-rose-400',
  slate: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300',
} as const;
type Tone = keyof typeof TONES;

function Card({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={clsx(
      'bg-white dark:bg-slate-900 rounded-2xl border border-gray-100 dark:border-slate-800 shadow-sm p-5',
      className
    )}>
      {children}
    </div>
  );
}

function IconChip({ icon, tone }: { icon: React.ReactNode; tone: Tone }) {
  return (
    <div className={clsx('w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0', TONES[tone])}>
      {icon}
    </div>
  );
}

function SectionTitle({ icon, title, tone = 'slate' }: { icon: React.ReactNode; title: string; tone?: Tone }) {
  return (
    <div className="flex items-center gap-2.5 mb-4">
      <IconChip icon={icon} tone={tone} />
      <h2 className="text-sm font-semibold text-gray-800 dark:text-slate-200">{title}</h2>
    </div>
  );
}

// previous=0 & current>0 ise backend _pct_change 100.0 döner ama bu durumda
// "yeni" etiketi göstermek daha doğru (bkz. report_service.py::_pct_change
// docstring'i) — bu yüzden pct'nin yanında ham previous değeri de kontrol
// ediliyor.
function ChangeBadge({ pct, previous, newLabel }: { pct: number | null; previous: number; newLabel: string }) {
  if (previous === 0) {
    if (pct === null) return null; // current de 0 — henüz veri yok, sessiz kal
    return (
      <span className="inline-flex items-center gap-0.5 rounded-full bg-blue-50 dark:bg-blue-500/10 px-1.5 py-0.5 text-[11px] font-medium text-blue-600 dark:text-blue-400">
        <Sparkles className="w-3 h-3" />
        {newLabel}
      </span>
    );
  }
  if (pct === null) return null;
  if (pct === 0) {
    return (
      <span className="inline-flex items-center gap-0.5 rounded-full bg-gray-100 dark:bg-slate-800 px-1.5 py-0.5 text-[11px] font-medium text-gray-500 dark:text-slate-400">
        <Minus className="w-3 h-3" />
        0%
      </span>
    );
  }
  const up = pct > 0;
  return (
    <span className={clsx(
      'inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 text-[11px] font-medium',
      up
        ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400'
        : 'bg-red-50 text-red-600 dark:bg-red-500/10 dark:text-red-400'
    )}>
      {up ? <ArrowUp className="w-3 h-3" /> : <ArrowDown className="w-3 h-3" />}
      {up ? '+' : ''}{pct}%
    </span>
  );
}

function StatBlock({
  label, value, unit, pct, previous, newLabel,
}: {
  label: string; value: number | string; unit?: string; pct?: number | null; previous?: number; newLabel?: string;
}) {
  return (
    <div className="flex flex-col gap-1 min-w-0">
      <span className="text-[11px] font-medium text-gray-400 dark:text-slate-500 uppercase tracking-wide">{label}</span>
      <div className="flex items-baseline gap-1.5 flex-wrap">
        <span className="text-2xl font-bold tabular-nums text-gray-900 dark:text-slate-100">{value}</span>
        {unit && <span className="text-xs text-gray-400 dark:text-slate-500">{unit}</span>}
        {pct !== undefined && previous !== undefined && newLabel !== undefined && (
          <ChangeBadge pct={pct} previous={previous} newLabel={newLabel} />
        )}
      </div>
    </div>
  );
}

// Üstteki özet şeridi için kompakt kart: ikon + etiket + büyük değer + değişim.
function KpiTile({
  icon, tone, label, value, unit, pct, previous, newLabel,
}: {
  icon: React.ReactNode; tone: Tone; label: string; value: number | string; unit?: string;
  pct?: number | null; previous?: number; newLabel?: string;
}) {
  return (
    <Card className="!p-4">
      <div className="flex items-center gap-2.5 mb-3">
        <IconChip icon={icon} tone={tone} />
        <span className="text-xs font-medium text-gray-500 dark:text-slate-400 leading-tight">{label}</span>
      </div>
      <div className="flex items-baseline gap-1.5 flex-wrap">
        <span className="text-3xl font-bold tabular-nums tracking-tight text-gray-900 dark:text-slate-100">{value}</span>
        {unit && <span className="text-xs text-gray-400 dark:text-slate-500">{unit}</span>}
        {pct !== undefined && previous !== undefined && newLabel !== undefined && (
          <ChangeBadge pct={pct} previous={previous} newLabel={newLabel} />
        )}
      </div>
    </Card>
  );
}

// "Word-Formation-Collocations" → "Word formation collocations";
// "Past-Simple-Vs-Continuous" → "Past simple vs continuous".
function topicLabel(tag: string): string {
  const words = tag.replace(/[-_]+/g, ' ').trim().toLowerCase().split(/\s+/)
    .map((w) => (w === 'vs' ? 'vs.' : w));
  const text = words.join(' ');
  return text.charAt(0).toUpperCase() + text.slice(1);
}

function pctTone(accuracy: number): string {
  if (accuracy >= 75) return 'bg-emerald-500';
  if (accuracy >= 50) return 'bg-amber-500';
  return 'bg-red-500';
}

function TopicList({
  title, topics, attemptsUnit, emptyDash,
}: {
  title: string; topics: UserReportTopicAccuracy[]; attemptsUnit: string; emptyDash?: boolean;
}) {
  return (
    <div>
      <h3 className="text-[11px] font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wide mb-3">
        {title}
      </h3>
      {topics.length === 0 && emptyDash ? (
        <p className="text-sm text-gray-300 dark:text-slate-600">—</p>
      ) : (
        <ul className="space-y-3">
          {topics.map((topic) => (
            <li key={topic.topic_tag}>
              <div className="flex items-center justify-between gap-3 text-sm">
                <span className="text-gray-700 dark:text-slate-300 truncate">{topicLabel(topic.topic_tag)}</span>
                <span className="text-xs tabular-nums text-gray-400 dark:text-slate-500 whitespace-nowrap">
                  <span className="font-semibold text-gray-700 dark:text-slate-200">{topic.accuracy}%</span>
                  {' · '}{topic.attempts} {attemptsUnit}
                </span>
              </div>
              <div className="mt-1.5 h-1.5 rounded-full bg-gray-100 dark:bg-slate-800 overflow-hidden">
                <div
                  className={clsx('h-full rounded-full', pctTone(topic.accuracy))}
                  style={{ width: `${Math.max(0, Math.min(100, topic.accuracy))}%` }}
                />
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function ExamCard({
  t, accuracyValue, pct, previous, weak, strong,
}: {
  t: ReportStrings; accuracyValue: string; pct?: number | null; previous?: number;
  weak: UserReportTopicAccuracy[]; strong: UserReportTopicAccuracy[];
}) {
  return (
    <Card className="sm:col-span-2">
      <SectionTitle icon={<Target className="w-4 h-4" />} title={t.sectionExam} tone="rose" />
      <div className="mb-5">
        <StatBlock
          label={t.accuracyLabel}
          value={accuracyValue}
          pct={pct}
          previous={previous}
          newLabel={pct !== undefined ? t.newLabel : undefined}
        />
      </div>
      {weak.length === 0 && strong.length === 0 ? (
        <p className="text-sm text-gray-400 dark:text-slate-500">{t.noTopicDataLabel}</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-6">
          <TopicList title={t.weakTopicsLabel} topics={weak} attemptsUnit={t.attemptsUnit} emptyDash />
          <TopicList title={t.strongTopicsLabel} topics={strong} attemptsUnit={t.attemptsUnit} emptyDash />
        </div>
      )}
    </Card>
  );
}

type PlatformData = UserReport['platform'];

function PlatformCard({ t, platform }: { t: ReportStrings; platform: PlatformData }) {
  const empty = platform.cohort_size === 0 || platform.active_peers_current === 0;
  return (
    <Card className="sm:col-span-2">
      <SectionTitle icon={<Globe className="w-4 h-4" />} title={t.sectionPlatform} tone="blue" />
      {empty ? (
        <p className="text-sm text-gray-400 dark:text-slate-500">{t.noPlatformDataLabel}</p>
      ) : (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-5">
            <StatBlock label={t.platformAvgMinutesLabel} value={platform.avg_minutes_current ?? '—'} />
            <StatBlock label={t.platformAvgNewWordsLabel} value={platform.avg_new_words_current ?? '—'} />
            <StatBlock
              label={t.platformAvgAccuracyLabel}
              value={platform.avg_accuracy_current !== null ? `${platform.avg_accuracy_current}%` : '—'}
            />
            <StatBlock
              label={t.platformXpPercentileLabel}
              value={platform.xp_percentile !== null ? `%${platform.xp_percentile}` : '—'}
              unit={platform.xp_percentile !== null ? t.percentileUnit : undefined}
            />
          </div>
          {platform.same_country_cohort && (
            <p className="text-[11px] text-gray-400 dark:text-slate-500 mt-4">{t.sameCountryNoteLabel}</p>
          )}
        </>
      )}
    </Card>
  );
}

// "Genel Etkinlik": sistemdeki tüm etkinliğin sayısal özeti (tüm zamanlar).
function MiniStat({ label, value, unit }: { label: string; value: number | string; unit?: string }) {
  return (
    <div className="rounded-xl bg-gray-50 dark:bg-slate-800/60 px-3 py-2.5 min-w-0">
      <div className="text-lg font-bold tabular-nums text-gray-900 dark:text-slate-100">
        {typeof value === 'number' ? value.toLocaleString() : value}
        {unit && <span className="ml-1 text-xs font-medium text-gray-400 dark:text-slate-500">{unit}</span>}
      </div>
      <div className="text-[11px] text-gray-500 dark:text-slate-400 leading-snug">{label}</div>
    </div>
  );
}

function BarRow({ label, value, max, right, color }: { label: string; value: number; max: number; right: string; color: string }) {
  return (
    <li className="flex flex-col gap-1">
      <div className="flex items-center justify-between gap-3 text-xs">
        <span className="font-medium text-gray-700 dark:text-slate-300 truncate">{label}</span>
        <span className="tabular-nums text-gray-500 dark:text-slate-400 whitespace-nowrap">{right}</span>
      </div>
      <div className="h-1.5 rounded-full bg-gray-100 dark:bg-slate-800 overflow-hidden">
        <div className={clsx('h-full rounded-full', color)} style={{ width: `${Math.max(3, (value / Math.max(1, max)) * 100)}%` }} />
      </div>
    </li>
  );
}

function ActivitySection({ a, act }: { a: ActivityStrings; act: UserReportActivity }) {
  const catLabel: Record<string, string> = {
    games: a.catGames, exams: a.catExams, flashcards: a.catFlashcards,
    daily_word: a.catDaily, crossword: a.catCrossword, rewards: a.catRewards,
  };
  const maxXp = Math.max(1, ...act.xp.by_category.map((c) => c.xp));
  const maxModes = Math.max(1, ...act.games.by_mode.map((m) => m.sessions));
  const pr = act.practice;
  const prAcc = pr.practice_attempts > 0 ? Math.round((pr.practice_correct / pr.practice_attempts) * 100) : null;
  return (
    <div className="mt-8">
      <h2 className="text-base font-semibold text-gray-800 dark:text-slate-200 mb-4">{a.title}</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Card>
          <SectionTitle icon={<Zap className="w-4 h-4" />} title={a.groupXp} tone="amber" />
          <div className="grid grid-cols-2 gap-2.5 mb-4">
            <MiniStat label={a.totalXp} value={act.xp.total} />
            <MiniStat label={a.level} value={act.xp.level} />
            <MiniStat label={a.xpPeriod} value={act.xp.period} />
            <MiniStat label={a.xpEvents} value={act.xp.events} />
          </div>
          <ul className="flex flex-col gap-2.5">
            {act.xp.by_category.map((c) => (
              <BarRow key={c.key} label={catLabel[c.key] ?? topicLabel(c.key)} value={c.xp} max={maxXp}
                right={`${c.xp.toLocaleString()} XP`} color="bg-amber-400" />
            ))}
          </ul>
        </Card>

        <Card>
          <SectionTitle icon={<Gamepad2 className="w-4 h-4" />} title={a.groupGames} tone="purple" />
          <div className="grid grid-cols-2 gap-2.5 mb-4">
            <MiniStat label={a.totalSessions} value={act.games.total_sessions} />
            <MiniStat label="XP" value={act.games.total_xp} />
          </div>
          <ul className="flex flex-col gap-2.5">
            {act.games.by_mode.map((m) => (
              <BarRow key={m.mode} label={a.modes[m.mode] ?? topicLabel(m.mode)} value={m.sessions} max={maxModes}
                right={`${m.sessions} ${a.sessions} · ${a.avgScore} ${m.avg_score}`} color="bg-violet-400" />
            ))}
          </ul>
        </Card>

        <Card>
          <SectionTitle icon={<Target className="w-4 h-4" />} title={a.groupLearning} tone="green" />
          <div className="grid grid-cols-2 gap-2.5">
            <MiniStat label={a.examSessions} value={act.exams.sessions} />
            <MiniStat label={a.examQuestions} value={act.exams.questions} />
            <MiniStat label={a.practiceAttempts} value={pr.practice_attempts} />
            <MiniStat label={a.practiceAccuracy} value={prAcc !== null ? `${prAcc}%` : '—'} />
            <MiniStat label={a.translationAttempts} value={pr.translation_attempts} />
            <MiniStat label={a.crosswordSolved} value={act.crossword.completed} />
          </div>
        </Card>

        <Card>
          <SectionTitle icon={<Flame className="w-4 h-4" />} title={a.groupEngage} tone="orange" />
          <div className="grid grid-cols-2 gap-2.5">
            <MiniStat label={a.dailyPlayed} value={act.daily_word.played} />
            <MiniStat label={a.dailyCompleted} value={act.daily_word.completed} />
            <MiniStat label={a.rpSessions} value={act.roleplay.sessions} />
            <MiniStat label={a.rpCompleted} value={act.roleplay.completed} />
            <MiniStat label={a.rpTurns} value={act.roleplay.turns} />
            <MiniStat label={a.duelsPlayed} value={act.duels.played} />
          </div>
        </Card>

        <Card className="sm:col-span-2">
          <SectionTitle icon={<Globe className="w-4 h-4" />} title={a.groupSocial} tone="blue" />
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
            <MiniStat label={a.friends} value={act.social.friends} />
            <MiniStat label={a.pending} value={act.social.pending} />
            <MiniStat label={a.followers} value={act.social.followers} />
            <MiniStat label={a.following} value={act.social.following} />
            <MiniStat label={a.notes} value={act.notes.total} />
            <MiniStat label={a.scheduleDays} value={act.schedule.days_done} />
          </div>
        </Card>
      </div>
    </div>
  );
}

function TierBadge({ slug, names }: { slug: string | null; names: Record<string, string> }) {
  if (!slug) return <span className="text-2xl font-bold text-gray-300 dark:text-slate-600">—</span>;
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 dark:bg-amber-500/10 px-3 py-1 text-base font-bold text-amber-700 dark:text-amber-400">
      <Trophy className="w-4 h-4" />
      {names[slug] ?? slug}
    </span>
  );
}

// Günlük çalışma dakikaları için hafif SVG-siz çubuk grafik (gelişim modu).
function DailyBars({ points, locale }: { points: { date: string; study_minutes: number }[]; locale: Locale }) {
  if (points.length === 0) return null;
  const max = Math.max(1, ...points.map((p) => p.study_minutes));
  return (
    <div>
      <div className="flex items-end gap-1 h-28">
        {points.map((p) => (
          <div
            key={p.date}
            className="flex-1 min-w-[3px] rounded-t bg-blue-400/80 dark:bg-blue-500/70 hover:bg-blue-500 transition-colors"
            style={{ height: `${Math.max(3, (p.study_minutes / max) * 100)}%` }}
            title={`${new Date(p.date).toLocaleDateString(locale)} · ${p.study_minutes}`}
          />
        ))}
      </div>
      <div className="mt-2 flex justify-between text-[11px] text-gray-400 dark:text-slate-500">
        <span>{new Date(points[0].date).toLocaleDateString(locale)}</span>
        <span>{new Date(points[points.length - 1].date).toLocaleDateString(locale)}</span>
      </div>
    </div>
  );
}

function SkeletonGrid() {
  return (
    <div className="space-y-4 animate-pulse" aria-hidden="true">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="h-28 rounded-2xl bg-gray-100 dark:bg-slate-800" />
        ))}
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="h-36 rounded-2xl bg-gray-100 dark:bg-slate-800" />
        ))}
      </div>
    </div>
  );
}

export default function ReportPage() {
  const { locale } = useLocale();
  const t = REPORT_L[locale] ?? REPORT_L.en;
  const tierNames = TIER_NAMES[locale] ?? TIER_NAMES.en;
  const [period, setPeriod] = useState<Period>('week');
  const [data, setData] = useState<UserReport | null>(null);
  // Tarih araligi ("kayittan bugune" / ozel araligi) gelisim raporu modu
  // (Istatistik & Raporlama, Faz 5 madde 3 -- kullanici istegi, 18 Eylul
  // 2026). Bos string = backend'in varsayilanini kullan (start bos ->
  // kayit tarihi, end bos -> su an), yani "kayittan bugune".
  const [growthStart, setGrowthStart] = useState('');
  const [growthEnd, setGrowthEnd] = useState('');
  const [growthData, setGrowthData] = useState<UserGrowthReport | null>(null);
  const [error, setError] = useState(false);

  // league/page.tsx ile aynı desen (loadMe/loadOverview): veri çekme
  // mantığı bir useCallback içinde, effect sadece bunu çağırıyor (fetch-on-effect,
  // set-state-in-effect kuralı kasıtlı olarak devre dışı bırakıldı).
  const load = useCallback(() => {
    if (period === 'growth') return;
    setData(null);
    setError(false);
    statsApi.getUserReport(period)
      .then(setData)
      .catch(() => setError(true));
  }, [period]);

  const loadGrowth = useCallback(() => {
    setGrowthData(null);
    setError(false);
    statsApi.getMyGrowthReport(growthStart || undefined, growthEnd || undefined)
      .then(setGrowthData)
      .catch(() => setError(true));
  }, [growthStart, growthEnd]);

  useEffect(() => {
    if (period === 'growth') return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- mount/period degisince veri cekme (fetch-on-effect) deseni
    load();
  }, [period, load]);

  useEffect(() => {
    if (period !== 'growth') return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- mod/tarih araligi degisince veri cekme (fetch-on-effect) deseni
    loadGrowth();
  }, [period, loadGrowth]);

  const tabs: { id: Period; label: string }[] = [
    { id: 'week', label: t.weekTab },
    { id: 'month', label: t.monthTab },
    { id: 'growth', label: t.growthTab },
  ];

  const rangeText =
    period === 'growth'
      ? growthData
        ? formatDateRange(growthData.range.start, growthData.range.end, locale)
        : ''
      : data
        ? formatDateRange(data.range.current_start, data.range.now, locale)
        : '';

  return (
    <div className="max-w-5xl p-4 md:p-8">
      <PageHeader title={t.title} subtitle={t.subtitle} />

      {/* Araç çubuğu: segmentli dönem seçici + dönem aralığı + dışa aktarma */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex rounded-xl bg-gray-100 dark:bg-slate-800 p-1" role="tablist">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={period === tab.id}
                onClick={() => setPeriod(tab.id)}
                className={clsx(
                  'px-3.5 py-1.5 rounded-lg text-sm font-medium transition-all whitespace-nowrap',
                  period === tab.id
                    ? 'bg-white text-blue-700 shadow-sm dark:bg-slate-700 dark:text-blue-300'
                    : 'text-gray-500 hover:text-gray-700 dark:text-slate-400 dark:hover:text-slate-200'
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>
          {rangeText && (
            <span className="inline-flex items-center gap-1.5 text-xs text-gray-500 dark:text-slate-400">
              <CalendarDays className="w-3.5 h-3.5" />
              {rangeText}
            </span>
          )}
        </div>

        {period !== 'growth' && (
          <ReportExportMenu
            labels={{
              formatCsv: t.exportFormatCsv, formatXlsx: t.exportFormatXlsx, formatPdf: t.exportFormatPdf,
              downloadBtn: t.exportDownloadBtn, emailBtn: t.exportEmailBtn,
              downloading: t.exportDownloading, sending: t.exportSending,
              sentToTpl: t.exportSentToTpl, errorMsg: t.exportErrorMsg,
            }}
            onExport={(format) => statsApi.exportUserReport(period, format)}
            onEmail={(format) => statsApi.sendUserReportEmail(period, format)}
          />
        )}
      </div>

      {period === 'growth' && (
        <div className="flex flex-wrap items-center gap-3 mb-5">
          <label className="flex items-center gap-2 text-sm text-gray-600 dark:text-slate-300">
            {t.startDateLabel}
            <input
              type="date"
              value={growthStart}
              max={growthEnd || undefined}
              onChange={(e) => setGrowthStart(e.target.value)}
              className="px-2.5 py-1.5 rounded-lg border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm text-gray-900 dark:text-slate-100"
            />
          </label>
          <label className="flex items-center gap-2 text-sm text-gray-600 dark:text-slate-300">
            {t.endDateLabel}
            <input
              type="date"
              value={growthEnd}
              min={growthStart || undefined}
              onChange={(e) => setGrowthEnd(e.target.value)}
              className="px-2.5 py-1.5 rounded-lg border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm text-gray-900 dark:text-slate-100"
            />
          </label>
          {(growthStart || growthEnd) && (
            <button
              type="button"
              onClick={() => { setGrowthStart(''); setGrowthEnd(''); }}
              className="text-sm font-medium text-blue-600 dark:text-blue-400 hover:underline"
            >
              {t.sinceRegistrationBtn}
            </button>
          )}
        </div>
      )}

      {error ? (
        <Card className="text-center">
          <p className="text-sm text-gray-500 dark:text-slate-400 mb-3">{t.error}</p>
          <button
            type="button"
            onClick={period === 'growth' ? loadGrowth : load}
            className="text-sm font-medium text-blue-600 dark:text-blue-400 hover:underline"
          >
            {t.retryBtn}
          </button>
        </Card>
      ) : period === 'growth' ? (
        growthData === null ? (
          <SkeletonGrid />
        ) : (
          <div className="space-y-4">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <KpiTile
                icon={<Clock className="w-4 h-4" />} tone="blue"
                label={t.minutesLabel} value={growthData.study_minutes}
              />
              <KpiTile
                icon={<Flame className="w-4 h-4" />} tone="orange"
                label={t.currentStreakLabel} value={growthData.streak_current} unit={t.streakUnit}
              />
              <KpiTile
                icon={<Target className="w-4 h-4" />} tone="rose"
                label={t.accuracyLabel}
                value={growthData.exam.accuracy !== null ? `${growthData.exam.accuracy}%` : '—'}
              />
              <KpiTile
                icon={<Zap className="w-4 h-4" />} tone="amber"
                label={t.totalXpLabel} value={growthData.total_xp}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {growthData.daily.length > 1 && (
                <Card className="sm:col-span-2">
                  <SectionTitle icon={<Clock className="w-4 h-4" />} title={t.sectionStudy} tone="blue" />
                  <DailyBars points={growthData.daily} locale={locale} />
                </Card>
              )}

              <Card>
                <SectionTitle icon={<BookOpen className="w-4 h-4" />} title={t.sectionVocabulary} tone="green" />
                <div className="grid grid-cols-2 gap-5">
                  <StatBlock label={t.totalWordsLabel} value={growthData.vocabulary.total_words} />
                  <StatBlock
                    label={t.learnedWordsLabel}
                    value={`${growthData.vocabulary.learned_words} (${growthData.vocabulary.learned_pct}%)`}
                  />
                  <StatBlock label={t.newWordsLabel} value={growthData.vocabulary.new_words_in_range} />
                </div>
              </Card>

              <Card>
                <SectionTitle icon={<Gamepad2 className="w-4 h-4" />} title={t.sectionGames} tone="purple" />
                <div className="grid grid-cols-2 gap-5">
                  <StatBlock label={t.gameSessionsLabel} value={growthData.games.sessions} />
                  <StatBlock label={t.avgScoreLabel} value={growthData.games.avg_score} />
                </div>
              </Card>

              <ExamCard
                t={t}
                accuracyValue={growthData.exam.accuracy !== null ? `${growthData.exam.accuracy}%` : '—'}
                weak={growthData.exam.weak_topics}
                strong={growthData.exam.strong_topics}
              />

              <Card>
                <SectionTitle icon={<Map className="w-4 h-4" />} title={t.sectionQuests} tone="blue" />
                <StatBlock label={t.questsCompletedLabel} value={growthData.quests_completed_in_range} />
              </Card>

              <Card>
                <SectionTitle icon={<Award className="w-4 h-4" />} title={t.sectionBadges} tone="amber" />
                <StatBlock label={t.badgesNewLabel} value={growthData.badges_earned_in_range} />
              </Card>

            </div>
            {growthData.activity && <ActivitySection a={ACTIVITY_L[locale]} act={growthData.activity} />}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
              <Card className="sm:col-span-2">
                <SectionTitle icon={<Trophy className="w-4 h-4" />} title={t.sectionLeague} tone="amber" />
                <div className="flex flex-col gap-2">
                  <span className="text-[11px] font-medium text-gray-400 dark:text-slate-500 uppercase tracking-wide">
                    {t.currentTierLabel}
                  </span>
                  <div><TierBadge slug={growthData.league_current_tier} names={tierNames} /></div>
                </div>
              </Card>

              <PlatformCard t={t} platform={growthData.platform} />
            </div>
          </div>
        )
      ) : data === null ? (
        <SkeletonGrid />
      ) : (
        <div className="space-y-4">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <KpiTile
              icon={<Clock className="w-4 h-4" />} tone="blue"
              label={t.minutesLabel} value={data.study.minutes_current}
              pct={data.study.minutes_change_pct} previous={data.study.minutes_previous} newLabel={t.newLabel}
            />
            <KpiTile
              icon={<Flame className="w-4 h-4" />} tone="orange"
              label={t.currentStreakLabel} value={data.streak.current} unit={t.streakUnit}
            />
            <KpiTile
              icon={<Target className="w-4 h-4" />} tone="rose"
              label={t.accuracyLabel}
              value={data.exam.accuracy_current !== null ? `${data.exam.accuracy_current}%` : '—'}
              pct={data.exam.accuracy_previous !== null && data.exam.accuracy_current !== null
                ? data.exam.accuracy_current - data.exam.accuracy_previous : null}
              previous={data.exam.accuracy_previous ?? 0}
              newLabel={t.newLabel}
            />
            <KpiTile
              icon={<BookOpen className="w-4 h-4" />} tone="green"
              label={t.newWordsLabel} value={data.vocabulary.new_words_current}
              pct={data.vocabulary.new_words_change_pct} previous={data.vocabulary.new_words_previous} newLabel={t.newLabel}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Card>
              <SectionTitle icon={<Clock className="w-4 h-4" />} title={t.sectionStudy} tone="blue" />
              <div className="grid grid-cols-2 gap-5">
                <StatBlock
                  label={t.minutesLabel} value={data.study.minutes_current}
                  pct={data.study.minutes_change_pct} previous={data.study.minutes_previous} newLabel={t.newLabel}
                />
                <StatBlock
                  label={t.sessionsLabel} value={data.study.sessions_current}
                  pct={data.study.sessions_change_pct} previous={data.study.sessions_previous} newLabel={t.newLabel}
                />
              </div>
            </Card>

            <Card>
              <SectionTitle icon={<Flame className="w-4 h-4" />} title={t.sectionStreak} tone="orange" />
              <div className="grid grid-cols-2 gap-5">
                <StatBlock label={t.currentStreakLabel} value={data.streak.current} unit={t.streakUnit} />
                <StatBlock label={t.longestStreakLabel} value={data.streak.longest} unit={t.streakUnit} />
              </div>
            </Card>

            <Card>
              <SectionTitle icon={<BookOpen className="w-4 h-4" />} title={t.sectionVocabulary} tone="green" />
              <div className="grid grid-cols-2 gap-5">
                <StatBlock label={t.totalWordsLabel} value={data.vocabulary.total_words} />
                <StatBlock
                  label={t.learnedWordsLabel}
                  value={`${data.vocabulary.learned_words} (${data.vocabulary.learned_pct}%)`}
                />
              </div>
              <div className="mt-4 h-1.5 rounded-full bg-gray-100 dark:bg-slate-800 overflow-hidden">
                <div
                  className="h-full rounded-full bg-emerald-500"
                  style={{ width: `${Math.max(0, Math.min(100, data.vocabulary.learned_pct))}%` }}
                />
              </div>
            </Card>

            <Card>
              <SectionTitle icon={<Gamepad2 className="w-4 h-4" />} title={t.sectionGames} tone="purple" />
              <div className="grid grid-cols-2 gap-5">
                <StatBlock
                  label={t.gameSessionsLabel} value={data.games.sessions_current}
                  pct={data.games.sessions_change_pct} previous={data.games.sessions_previous} newLabel={t.newLabel}
                />
                <StatBlock label={t.avgScoreLabel} value={data.games.avg_score_current} />
              </div>
            </Card>

            <ExamCard
              t={t}
              accuracyValue={data.exam.accuracy_current !== null ? `${data.exam.accuracy_current}%` : '—'}
              pct={data.exam.accuracy_previous !== null && data.exam.accuracy_current !== null
                ? data.exam.accuracy_current - data.exam.accuracy_previous : null}
              previous={data.exam.accuracy_previous ?? 0}
              weak={data.exam.weak_topics}
              strong={data.exam.strong_topics}
            />

            <Card>
              <SectionTitle icon={<Map className="w-4 h-4" />} title={t.sectionQuests} tone="blue" />
              <div className="grid grid-cols-2 gap-5">
                <StatBlock
                  label={t.questsCompletedLabel} value={data.quests.completed_current}
                  pct={data.quests.completed_previous > 0
                    ? Math.round(((data.quests.completed_current - data.quests.completed_previous) / data.quests.completed_previous) * 100)
                    : null}
                  previous={data.quests.completed_previous}
                  newLabel={t.newLabel}
                />
                <StatBlock label={t.questsProgressLabel} value={`${data.quests.progress_pct}%`} />
              </div>
              <div className="mt-4 h-1.5 rounded-full bg-gray-100 dark:bg-slate-800 overflow-hidden">
                <div
                  className="h-full rounded-full bg-blue-500"
                  style={{ width: `${Math.max(0, Math.min(100, data.quests.progress_pct))}%` }}
                />
              </div>
            </Card>

            <Card>
              <SectionTitle icon={<Award className="w-4 h-4" />} title={t.sectionBadges} tone="amber" />
              <div className="grid grid-cols-2 gap-5">
                <StatBlock label={t.badgesTotalLabel} value={data.badges.total_earned} />
                <StatBlock label={t.badgesNewLabel} value={data.badges.earned_current} />
              </div>
            </Card>

          </div>
          {data.activity && <ActivitySection a={ACTIVITY_L[locale]} act={data.activity} />}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
            <Card>
              <SectionTitle icon={<Trophy className="w-4 h-4" />} title={t.sectionLeague} tone="amber" />
              <div className="mb-4 flex flex-col gap-2">
                <span className="text-[11px] font-medium text-gray-400 dark:text-slate-500 uppercase tracking-wide">
                  {t.currentTierLabel}
                </span>
                <div><TierBadge slug={data.league.current_tier} names={tierNames} /></div>
              </div>
              {data.league.history.length === 0 ? (
                <p className="text-sm text-gray-400 dark:text-slate-500">{t.noLeagueHistoryLabel}</p>
              ) : (
                <div>
                  <h3 className="text-[11px] font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wide mb-2">
                    {t.leagueHistoryLabel}
                  </h3>
                  <ul className="divide-y divide-gray-100 dark:divide-slate-800">
                    {data.league.history.slice(0, 6).map((h, i) => (
                      <li key={`${h.week_start}-${i}`} className="flex items-center justify-between gap-3 py-2 text-sm">
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="text-xs tabular-nums text-gray-400 dark:text-slate-500 whitespace-nowrap">
                            {h.week_start
                              ? new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short' })
                                  .format(new Date(h.week_start))
                              : '—'}
                          </span>
                          <span className="font-medium text-gray-700 dark:text-slate-300 truncate">
                            {h.tier_slug ? (tierNames[h.tier_slug] ?? h.tier_slug) : '—'}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 whitespace-nowrap">
                          <span className={clsx(
                            'rounded-full px-2 py-0.5 text-[11px] font-medium',
                            h.outcome === 'promoted'
                              ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400'
                              : h.outcome === 'demoted'
                                ? 'bg-red-50 text-red-600 dark:bg-red-500/10 dark:text-red-400'
                                : 'bg-gray-100 text-gray-500 dark:bg-slate-800 dark:text-slate-400'
                          )}>
                            {h.outcome === 'promoted' ? t.outcomePromoted
                              : h.outcome === 'demoted' ? t.outcomeDemoted
                              : t.outcomeStayed}
                          </span>
                          {h.final_rank != null && (
                            <span className="text-xs font-semibold tabular-nums text-gray-500 dark:text-slate-400">
                              #{h.final_rank}
                            </span>
                          )}
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </Card>

            <PlatformCard t={t} platform={data.platform} />

            <Card>
              <SectionTitle icon={<Sparkles className="w-4 h-4" />} title={t.sectionSubscription} tone="amber" />
              {data.subscription.is_premium ? (
                <div className="flex flex-col gap-1">
                  <span className="inline-flex w-fit items-center rounded-full bg-amber-50 dark:bg-amber-500/10 px-3 py-1 text-sm font-semibold text-amber-700 dark:text-amber-400">
                    {t.premiumActiveLabel}
                  </span>
                  {data.subscription.premium_until && (
                    <span className="text-xs text-gray-400 dark:text-slate-500">
                      {t.premiumUntilTpl.replace('{date}', new Date(data.subscription.premium_until).toLocaleDateString(locale))}
                    </span>
                  )}
                </div>
              ) : (
                <span className="text-sm text-gray-500 dark:text-slate-400">{t.freeLabel}</span>
              )}
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}
