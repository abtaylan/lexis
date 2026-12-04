'use client';

// app/(app)/rewards/page.tsx — "Rozetler ve Ödüller" tam katalog sayfası
// (backend: GET /stats/badges/catalog, bkz. badge_service.py::get_badges_catalog
// + migration 063_badges_catalog_taxonomy.sql). Profildeki BadgeShowcase
// (sadece kazanılanlar, kompakt ızgara) değişmeden kalıyor — buradan
// "Tümünü Gör" ile bu sayfaya geliniyor.
//
// Rozet ≠ Ödül taksonomisi: "achievement" (rozet) ve "title" (ödül/unvan).
// İki ayrı sekme var; Ödüller sekmesi boşsa "yakında" mesajı gösteriliyor.
// Yeni bir rozet/ödül eklendiğinde koddan hiçbir şey değişmeden doğru sekme/
// bölümde belirir (kind + category alanlarına göre).
//
// 4 Aralık 2026 yeniden tasarım: (1) sayfa dış boşluğu (p-4 md:p-8) eklendi —
// içerik sidebar'a yapışıyordu; (2) ilerleme halkalı hero kart; (3) Tümü /
// Kazanılan / Kilitli filtresi; (4) bölüm başına ilerleme çubuğu; (5) kazanılanlar
// bölüm içinde öne alınır; (6) iskelet (skeleton) yükleme; (7) üstteki ayrı
// "Profile Dön" linki kaldırıldı (alttaki Geri/Ana Menü çubuğu yeterli).
import { useEffect, useMemo, useState } from 'react';
import { Award, Check, Lock, Sparkles } from 'lucide-react';
import { clsx } from 'clsx';
import { statsApi, type BadgeCatalogItem } from '@/lib/api';
import { useLocale } from '@/lib/i18n';
import { CATEGORY_ORDER, CATEGORY_SECTION, REWARDS_L } from '@/lib/rewardsLocale';

type Tab = 'achievement' | 'title';
type Filter = 'all' | 'earned' | 'locked';

// Filtre etiketleri (sayfaya özel; yoksa İngilizceye düşer).
const FILTER_L: Record<string, { all: string; earned: string; locked: string; noMatch: string; completed: string }> = {
  tr: { all: 'Tümü', earned: 'Kazanılan', locked: 'Kilitli', noMatch: 'Bu filtreye uyan rozet yok.', completed: 'tamamlandı' },
  en: { all: 'All', earned: 'Earned', locked: 'Locked', noMatch: 'No badges match this filter.', completed: 'complete' },
  es: { all: 'Todas', earned: 'Ganadas', locked: 'Bloqueadas', noMatch: 'Ninguna insignia coincide con este filtro.', completed: 'completado' },
  fr: { all: 'Tous', earned: 'Obtenus', locked: 'Verrouillés', noMatch: 'Aucun badge ne correspond à ce filtre.', completed: 'complété' },
  de: { all: 'Alle', earned: 'Erreicht', locked: 'Gesperrt', noMatch: 'Keine Abzeichen für diesen Filter.', completed: 'abgeschlossen' },
};

function ProgressRing({ percent, label }: { percent: number; label: string }) {
  const r = 38;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative h-28 w-28 shrink-0">
      <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90">
        <circle cx="50" cy="50" r={r} fill="none" stroke="rgba(255,255,255,0.2)" strokeWidth="9" />
        <circle
          cx="50"
          cy="50"
          r={r}
          fill="none"
          stroke="white"
          strokeWidth="9"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - percent / 100)}
          className="transition-[stroke-dashoffset] duration-700 ease-out"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-2xl font-extrabold leading-none">{Math.round(percent)}%</span>
        <span className="mt-1 text-[10px] font-medium uppercase tracking-wide text-white/75">{label}</span>
      </div>
    </div>
  );
}

function BadgeCard({ item, locale }: { item: BadgeCatalogItem; locale: string }) {
  const nameKey = `name_${locale}` as keyof BadgeCatalogItem;
  const descKey = `description_${locale}` as keyof BadgeCatalogItem;
  const name = (item[nameKey] as string) || item.name_en || item.code;
  const desc = (item[descKey] as string) || item.description_en || '';
  const requirement = locale === 'tr' ? item.requirement_tr : item.requirement_en || item.requirement_tr;
  const dateText = item.period_key ?? (item.earned_at ? new Date(item.earned_at).toLocaleDateString(locale) : '');

  return (
    <div
      title={item.earned ? desc : requirement || undefined}
      className={clsx(
        'group relative flex flex-col items-center gap-2.5 rounded-2xl border p-4 text-center transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md',
        item.earned
          ? 'border-amber-200/80 bg-gradient-to-b from-amber-50 to-white shadow-sm dark:border-amber-500/25 dark:from-amber-500/10 dark:to-slate-900'
          : 'border-slate-200/70 bg-white dark:border-slate-800 dark:bg-slate-900/60'
      )}
    >
      <div
        className={clsx(
          'relative flex h-14 w-14 items-center justify-center rounded-2xl text-3xl leading-none',
          item.earned
            ? 'bg-white shadow-sm ring-1 ring-amber-200 dark:bg-slate-900 dark:ring-amber-500/30'
            : 'bg-slate-100 dark:bg-slate-800'
        )}
      >
        <span className={clsx(!item.earned && 'opacity-35 grayscale')}>{item.icon_emoji}</span>
        {item.earned ? (
          <span className="absolute -right-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-emerald-500 text-white ring-2 ring-white dark:ring-slate-900">
            <Check className="h-3 w-3" strokeWidth={3} />
          </span>
        ) : (
          <span className="absolute -bottom-1.5 -right-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-slate-300 text-white ring-2 ring-white dark:bg-slate-600 dark:ring-slate-900">
            <Lock className="h-2.5 w-2.5" strokeWidth={3} />
          </span>
        )}
      </div>

      <span
        className={clsx(
          'line-clamp-2 min-h-[2rem] text-[13px] font-semibold leading-tight',
          item.earned ? 'text-slate-800 dark:text-slate-100' : 'text-slate-400 dark:text-slate-500'
        )}
      >
        {name}
      </span>

      {item.earned ? (
        dateText ? (
          <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-700 dark:bg-amber-500/15 dark:text-amber-300">
            {dateText}
          </span>
        ) : null
      ) : (
        <span className="line-clamp-2 text-[11px] leading-snug text-slate-400 dark:text-slate-500">{requirement}</span>
      )}
    </div>
  );
}

function SkeletonGrid() {
  return (
    <div className="space-y-6" aria-hidden="true">
      {[0, 1].map((s) => (
        <div key={s} className="rounded-3xl border border-slate-200/70 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <div className="mb-5 h-4 w-40 animate-pulse rounded bg-slate-100 dark:bg-slate-800" />
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-36 animate-pulse rounded-2xl bg-slate-100 dark:bg-slate-800" />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

export default function RewardsPage() {
  const { locale } = useLocale();
  const t = REWARDS_L[locale] ?? REWARDS_L.en;
  const f = FILTER_L[locale] ?? FILTER_L.en;
  const [items, setItems] = useState<BadgeCatalogItem[] | null>(null);
  const [error, setError] = useState(false);
  const [tab, setTab] = useState<Tab>('achievement');
  const [filter, setFilter] = useState<Filter>('all');

  const fetchCatalog = () => {
    statsApi
      .getBadgesCatalog()
      .then(setItems)
      .catch(() => setError(true));
  };

  useEffect(() => {
    let cancelled = false;
    statsApi
      .getBadgesCatalog()
      .then((res) => {
        if (!cancelled) setItems(res);
      })
      .catch(() => {
        if (!cancelled) setError(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const retry = () => {
    setError(false);
    setItems(null);
    fetchCatalog();
  };

  const sections = useMemo(() => {
    if (!items) return [];
    const filtered = items.filter((i) => i.kind === tab);
    const grouped = new Map<string, BadgeCatalogItem[]>();
    for (const item of filtered) {
      const key = CATEGORY_SECTION[item.category] ?? item.category;
      if (!grouped.has(key)) grouped.set(key, []);
      grouped.get(key)!.push(item);
    }
    return CATEGORY_ORDER.filter((key) => grouped.has(key)).map((key) => {
      const all = grouped.get(key)!;
      const earned = all.filter((i) => i.earned).length;
      // Kazanılanlar bölüm içinde öne alınır (sıralama kararlı: katalog sırası korunur).
      const sorted = [...all].sort((a, b) => Number(!!b.earned) - Number(!!a.earned));
      const visible = sorted.filter((i) => (filter === 'all' ? true : filter === 'earned' ? i.earned : !i.earned));
      return {
        key,
        label: t[`section_${key}`] ?? (key === 'cartoon' ? 'Lexo & Lexa' : key),
        total: all.length,
        earned,
        items: visible,
      };
    });
  }, [items, tab, filter, t]);

  const visibleSections = sections.filter((s) => s.items.length > 0);

  const earnedCount = items?.filter((i) => i.kind === 'achievement' && i.earned).length ?? 0;
  const totalCount = items?.filter((i) => i.kind === 'achievement').length ?? 0;
  const percent = totalCount > 0 ? (earnedCount / totalCount) * 100 : 0;

  return (
    <div className="mx-auto max-w-5xl p-4 md:p-8">
      {/* Hero */}
      <div className="relative mb-6 overflow-hidden rounded-3xl bg-gradient-to-br from-blue-600 via-indigo-600 to-violet-600 p-6 text-white shadow-lg shadow-blue-600/20 md:p-8">
        <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-white/10 blur-2xl" />
        <div className="pointer-events-none absolute -bottom-20 left-1/3 h-48 w-48 rounded-full bg-fuchsia-400/20 blur-3xl" />
        <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/15 ring-1 ring-white/25 backdrop-blur">
              <Award className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-2xl font-extrabold tracking-tight">{t.title}</h1>
              <p className="mt-1 max-w-md text-sm text-white/80">{t.subtitle}</p>
              {totalCount > 0 && (
                <p className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold ring-1 ring-white/20">
                  {t.earnedCountTpl.replace('{earned}', String(earnedCount)).replace('{total}', String(totalCount))}
                </p>
              )}
            </div>
          </div>
          {totalCount > 0 && <ProgressRing percent={percent} label={f.completed} />}
        </div>
      </div>

      {/* Sekmeler + filtre */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-xl bg-slate-100 p-1 dark:bg-slate-800/70">
          {(
            [
              { key: 'achievement', label: t.achievementsTab, Icon: Award },
              { key: 'title', label: t.titlesTab, Icon: Sparkles },
            ] as const
          ).map(({ key, label, Icon }) => (
            <button
              key={key}
              type="button"
              onClick={() => setTab(key)}
              className={clsx(
                'flex items-center gap-1.5 rounded-lg px-4 py-1.5 text-sm font-semibold transition-all',
                tab === key
                  ? 'bg-white text-blue-700 shadow-sm dark:bg-slate-900 dark:text-blue-400'
                  : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-100'
              )}
            >
              <Icon className="h-4 w-4" />
              {label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1.5">
          {(['all', 'earned', 'locked'] as const).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => setFilter(key)}
              className={clsx(
                'rounded-full border px-3.5 py-1 text-xs font-semibold transition-colors',
                filter === key
                  ? 'border-blue-600 bg-blue-600 text-white'
                  : 'border-slate-200 bg-white text-slate-500 hover:border-slate-300 hover:text-slate-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
              )}
            >
              {f[key]}
            </button>
          ))}
        </div>
      </div>

      {error ? (
        <div className="rounded-3xl border border-slate-200/70 bg-white p-10 text-center dark:border-slate-800 dark:bg-slate-900">
          <p className="mb-3 text-sm text-slate-500 dark:text-slate-400">{t.error}</p>
          <button type="button" onClick={retry} className="text-sm font-semibold text-blue-600 hover:underline dark:text-blue-400">
            {t.retryBtn}
          </button>
        </div>
      ) : items === null ? (
        <SkeletonGrid />
      ) : sections.length === 0 ? (
        <div className="rounded-3xl border border-slate-200/70 bg-white p-10 text-center dark:border-slate-800 dark:bg-slate-900">
          <p className="text-sm text-slate-400 dark:text-slate-500">{t.titlesEmpty}</p>
        </div>
      ) : visibleSections.length === 0 ? (
        <div className="rounded-3xl border border-slate-200/70 bg-white p-10 text-center dark:border-slate-800 dark:bg-slate-900">
          <p className="text-sm text-slate-400 dark:text-slate-500">{f.noMatch}</p>
        </div>
      ) : (
        <div className="space-y-6">
          {visibleSections.map((section) => {
            const pct = section.total > 0 ? (section.earned / section.total) * 100 : 0;
            return (
              <section
                key={section.key}
                className="rounded-3xl border border-slate-200/70 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 md:p-6"
              >
                <div className="mb-5 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <span className="h-5 w-1 rounded-full bg-gradient-to-b from-blue-500 to-violet-500" />
                    <h2 className="text-sm font-bold tracking-wide text-slate-700 dark:text-slate-200">{section.label}</h2>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="hidden h-1.5 w-28 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800 sm:block">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-amber-400 to-amber-500 transition-all duration-700"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span className="text-xs font-semibold tabular-nums text-slate-400 dark:text-slate-500">
                      {section.earned}/{section.total}
                    </span>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                  {section.items.map((item) => (
                    <BadgeCard key={item.code} item={item} locale={locale} />
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
