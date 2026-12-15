'use client';

// app/(app)/fishing/page.tsx — Olta Düellosu: sisteme karşı yol haritası.
// 5 bölüm (Gölet → Nehir → Göl → Derin Göl → Okyanus), her bölümde 5 maç düğümü:
// ✓ tamamlanan, ▶ "Devam et" aktif, 🔒 kilitli; en sonda "Yakında" kartı.
// Kişiye karşı oynamak için düello odası (mod seçici → Olta Düellosu).
// Geri butonu: alttaki Geri/Ana Menü çubuğu (lib/navParent.ts: /fishing → /duels);
// sayfada ayrı üst geri linki YOK.
// Backend: GET /fishing/roadmap, POST /fishing/roadmap/play

import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { AxiosError } from 'axios';
import { Check, Fish, Loader2, Lock, Play, Users, Sparkles } from 'lucide-react';
import { fishingApi } from '@/lib/api';
import { fishStrings, type FishStrings } from '@/lib/fishingStrings';
import { useLocale } from '@/lib/i18n';
import type { FishingRoadmap, FishingStage } from '@/types';

const STAGE_STYLE: Record<FishingStage['key'], { from: string; to: string; ring: string }> = {
  pond: { from: 'from-emerald-50', to: 'to-lime-50', ring: 'ring-emerald-300' },
  river: { from: 'from-sky-50', to: 'to-cyan-50', ring: 'ring-sky-300' },
  lake: { from: 'from-blue-50', to: 'to-indigo-50', ring: 'ring-blue-300' },
  deep: { from: 'from-indigo-50', to: 'to-violet-50', ring: 'ring-indigo-300' },
  ocean: { from: 'from-violet-50', to: 'to-fuchsia-50', ring: 'ring-violet-300' },
};

function stageName(t: FishStrings, key: FishingStage['key']): string {
  return { pond: t.stagePond, river: t.stageRiver, lake: t.stageLake, deep: t.stageDeep, ocean: t.stageOcean }[key];
}
function botName(t: FishStrings, bot: FishingStage['bot']): string {
  return { kolay: t.botEasy, orta: t.botMedium, zor: t.botHard, usta: t.botMaster }[bot];
}

export default function FishingRoadmapPage() {
  const router = useRouter();
  const { locale } = useLocale();
  const t = fishStrings(locale);
  const [roadmap, setRoadmap] = useState<FishingRoadmap | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [startingKey, setStartingKey] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setRoadmap(await fishingApi.getRoadmap());
      setError(null);
    } catch {
      setError(t.error);
    }
  }, [t.error]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- mount'ta veri çekme deseni
    void load();
  }, [load]);

  const play = async (stage: number, node: number) => {
    const key = `${stage}-${node}`;
    setStartingKey(key);
    try {
      const duel = await fishingApi.play(stage, node);
      router.push(`/duels/${duel.id}`);
    } catch (err) {
      // 403 quota_exceeded: genel interceptor Premium modalını zaten açar
      if (!(err instanceof AxiosError && err.response?.status === 403)) setError(t.error);
      setStartingKey(null);
    }
  };

  if (!roadmap && !error) {
    return (
      <div className="max-w-2xl mx-auto p-8 flex justify-center">
        <Loader2 className="w-6 h-6 animate-spin text-gray-300 dark:text-slate-600" />
      </div>
    );
  }
  if (!roadmap) return <p className="max-w-2xl mx-auto p-8 text-sm text-red-400 text-center">{error}</p>;

  const quotaText =
    roadmap.quota_limit == null
      ? t.quotaUnlimited
      : t.quotaTpl.replace('{used}', String(roadmap.quota_used)).replace('{limit}', String(roadmap.quota_limit));

  return (
    <div className="max-w-2xl mx-auto p-4 md:p-8 space-y-5">
      <div className="flex items-start justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-sky-500 flex items-center justify-center shrink-0">
            <Fish className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900 dark:text-slate-100">{t.title}</h1>
            <p className="text-sm text-gray-400 dark:text-slate-500">{t.subtitle}</p>
          </div>
        </div>
        <span className="text-xs font-semibold px-3 py-1.5 rounded-full bg-sky-50 dark:bg-sky-500/10 text-sky-700 dark:text-sky-300">
          {quotaText}
        </span>
      </div>

      <div>
        <h2 className="text-base font-semibold text-gray-900 dark:text-slate-100">{t.roadmapTitle}</h2>
        <p className="text-xs text-gray-400 dark:text-slate-500">{t.roadmapSub}</p>
      </div>

      {error && <p className="text-sm text-red-500 dark:text-red-400">{error}</p>}

      <div className="space-y-4">
        {roadmap.stages.map((stage) => {
          const style = STAGE_STYLE[stage.key];
          return (
            <section
              key={stage.stage}
              className={`rounded-2xl border border-gray-100 dark:border-slate-800 bg-gradient-to-br ${style.from} ${style.to} dark:from-slate-900 dark:to-slate-900 p-4 space-y-3 ${
                stage.unlocked ? '' : 'opacity-70'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-bold text-gray-900 dark:text-slate-100">
                    {stage.stage}. {stageName(t, stage.key)}
                  </h3>
                  <p className="text-xs text-gray-500 dark:text-slate-400">{botName(t, stage.bot)}</p>
                </div>
                <span className="text-xs font-semibold text-gray-500 dark:text-slate-400 tabular-nums">
                  {stage.completed}/{stage.total}
                </span>
              </div>

              <div className="flex items-start justify-between gap-1">
                {stage.nodes.map((n) => {
                  const key = `${stage.stage}-${n.node}`;
                  const playable = n.status !== 'locked';
                  const starting = startingKey === key;
                  const base = 'w-12 h-12 rounded-full flex items-center justify-center shadow-sm transition';
                  const tone =
                    n.status === 'done'
                      ? 'bg-green-500 text-white hover:bg-green-600'
                      : n.status === 'current'
                        ? `bg-blue-600 text-white ring-4 ${style.ring} animate-pulse hover:animate-none`
                        : 'bg-gray-200 dark:bg-slate-700 text-gray-400 cursor-not-allowed';
                  return (
                    <div key={n.node} className="flex-1 flex flex-col items-center gap-1 min-w-0">
                      <button
                        type="button"
                        disabled={!playable || startingKey !== null}
                        onClick={() => play(stage.stage, n.node)}
                        aria-label={`${stageName(t, stage.key)} ${t.matchTpl.replace('{n}', String(n.node))}`}
                        className={`${base} ${tone}`}
                      >
                        {starting ? (
                          <Loader2 className="w-5 h-5 animate-spin" />
                        ) : n.status === 'done' ? (
                          <Check className="w-5 h-5" />
                        ) : n.status === 'current' ? (
                          <Play className="w-5 h-5 fill-current" />
                        ) : (
                          <Lock className="w-4 h-4" />
                        )}
                      </button>
                      <span className="text-[11px] text-gray-500 dark:text-slate-400 text-center leading-tight truncate max-w-full">
                        {n.status === 'current'
                          ? t.continueBtn
                          : n.status === 'done' && n.best_score != null
                            ? `${n.best_score} ${t.ptsLabel}`
                            : n.status === 'locked'
                              ? t.lockedLabel
                              : t.matchTpl.replace('{n}', String(n.node))}
                      </span>
                    </div>
                  );
                })}
              </div>
            </section>
          );
        })}

        {roadmap.next_section_soon && (
          <section className="rounded-2xl border-2 border-dashed border-gray-200 dark:border-slate-700 p-5 text-center space-y-1">
            <Sparkles className="w-6 h-6 mx-auto text-amber-400" />
            <p className="text-sm font-semibold text-gray-700 dark:text-slate-200">{t.soonTitle}</p>
            <p className="text-xs text-gray-400 dark:text-slate-500">{t.soonSub}</p>
          </section>
        )}
      </div>

      <Link
        href="/duels"
        className="flex items-center justify-center gap-2 w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-slate-700 text-sm font-medium text-gray-700 dark:text-slate-200 hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors"
      >
        <Users className="w-4 h-4" />
        {t.vsPlayerBtn}
      </Link>
    </div>
  );
}
