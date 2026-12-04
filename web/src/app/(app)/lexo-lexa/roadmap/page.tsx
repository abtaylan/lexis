'use client';

// app/(app)/lexo-lexa/roadmap/page.tsx — Sezon yol haritası (4 Aralık 2026): her sezon = bir seviye.
// Bölüm quizi bitince çıkartma (✅), tam puanla ⭐; 10 bölüm bitince sezon rozeti 🎖️.
// 5 Aralık 2026: hikâye bazlı — backend `stories` listesi (cartoon.py::STORIES); yeni hikâye eklenince
// kod değişmeden yeni sekme olarak çıkar.
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Loader2 } from 'lucide-react';
import { useLocale } from '@/lib/i18n';
import { cartoonApi, type RoadmapSeason, type RoadmapStory } from '@/lib/cartoonApi';
import { Mascot } from '@/components/Mascot';

const L = {
  tr: { title: 'Macera Yol Haritası', sub: 'Her sezon bir seviye. Bölüm quizlerini bitir, çıkartmaları topla, sezon rozetini kap!', story: 'Hikâye', season: 'Sezon', soon: 'Yakında', done: 'quiz tamam', badge: 'Sezon rozeti', error: 'Yüklenemedi.', legend: '✅ quiz tamam · ⭐ tam puan', storySoon: 'Bu hikâye çok yakında başlıyor!', quizzes: 'quiz' },
  en: { title: 'Adventure Roadmap', sub: 'Every season is a level. Finish the episode quizzes, collect stickers and win the season badge!', story: 'Story', season: 'Season', soon: 'Coming soon', done: 'quizzes done', badge: 'Season badge', error: 'Could not load.', legend: '✅ quiz done · ⭐ perfect score', storySoon: 'This story is starting very soon!', quizzes: 'quizzes' },
} as Record<'tr' | 'en', Record<string, string>>;

const STORY_COLORS = ['bg-sky-500 border-sky-500', 'bg-amber-500 border-amber-500', 'bg-teal-500 border-teal-500', 'bg-pink-500 border-pink-500'];

function SeasonCard({ s, t }: { s: RoadmapSeason; t: Record<string, string> }) {
  const open = s.published > 0;
  const pct = Math.round((s.done / s.total) * 100);
  return (
    <div className={`rounded-2xl border p-4 ${open ? 'bg-white dark:bg-slate-800 border-gray-200 dark:border-slate-700' : 'bg-gray-50 dark:bg-slate-900 border-dashed border-gray-200 dark:border-slate-700 opacity-60'}`}>
      <div className="flex items-center gap-2">
        <span className="text-base font-extrabold text-gray-900 dark:text-white">{t.season} {s.local_season ?? s.season}</span>
        {s.level && <span className="rounded-full bg-violet-100 text-violet-700 text-xs font-bold px-2 py-0.5">{s.level}</span>}
        <span className="ml-auto text-2xl" title={t.badge}>{s.badge ? '🎖️' : '🔒'}</span>
      </div>
      {open ? (
        <>
          <div className="mt-2 h-2 rounded-full bg-gray-100 dark:bg-slate-700 overflow-hidden">
            <div className="h-full rounded-full bg-gradient-to-r from-violet-500 to-teal-400" style={{ width: `${pct}%` }} />
          </div>
          <p className="mt-1 text-xs text-gray-500 dark:text-slate-400">{s.done}/{s.total} {t.done}</p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {Array.from({ length: s.total }, (_, i) => {
              const st = s.stickers.find((x) => x.episode === i + 1)?.state ?? 'none';
              return (
                <span key={i} className={`h-8 w-8 rounded-full flex items-center justify-center text-sm font-bold ${st === 'none' ? 'bg-gray-100 dark:bg-slate-700 text-gray-400' : st === 'perfect' ? 'bg-amber-100' : 'bg-teal-100'}`}>
                  {st === 'perfect' ? '⭐' : st === 'done' ? '✅' : i + 1}
                </span>
              );
            })}
          </div>
        </>
      ) : (
        <p className="mt-2 text-xs text-gray-400">{t.soon}</p>
      )}
    </div>
  );
}

export default function RoadmapPage() {
  const { locale } = useLocale();
  const t = locale === 'tr' ? L.tr : L.en;
  const q = useQuery({ queryKey: ['cartoon-roadmap'], queryFn: cartoonApi.roadmap, staleTime: 0 });
  const [sel, setSel] = useState<number | null>(null);

  // Eski backend `stories` döndürmüyorsa tek hikâyelik görünüme düşer.
  const stories: RoadmapStory[] = q.data?.stories ?? (q.data ? [{ story: 0, key: 'lexo', title: { tr: "Lexo'nun Hikâyesi", en: "Lexo's Story" }, published: 0, total: 90, done: 0, badges: 0, seasons: q.data.seasons }] : []);
  const defaultStory = [...stories].reverse().find((s) => s.done > 0) ?? stories.find((s) => s.published > 0) ?? stories[0];
  const active = stories.find((s) => s.story === sel) ?? defaultStory;
  const storyTitle = (s: RoadmapStory) => s.title[locale] ?? s.title.en ?? s.key;

  return (
    <div className="max-w-3xl mx-auto space-y-4 pb-10">
      <div className="flex items-center gap-3">
        <div className="flex -space-x-3"><Mascot who="lexo" pose="mutlu" size={60} /><Mascot who="lexa" pose="merhaba" size={60} /></div>
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900 dark:text-white">{t.title}</h1>
          <p className="text-sm text-gray-500 dark:text-slate-400">{t.sub}</p>
        </div>
      </div>
      <p className="text-xs text-gray-400">{t.legend}</p>
      {q.isLoading && <div className="flex items-center gap-2 text-sm text-gray-400"><Loader2 className="animate-spin" size={16} /></div>}
      {q.isError && <p className="text-sm text-red-500">{t.error}</p>}

      {stories.length > 1 && (
        <div className="grid gap-3 sm:grid-cols-3">
          {stories.map((s) => {
            const on = active?.story === s.story;
            const col = STORY_COLORS[s.story % STORY_COLORS.length];
            return (
              <button
                key={s.story}
                type="button"
                onClick={() => setSel(s.story)}
                className={`text-left rounded-2xl border p-4 transition ${on ? `${col} text-white shadow-md` : 'bg-white dark:bg-slate-800 border-gray-200 dark:border-slate-700 hover:border-violet-300'}`}
              >
                <p className={`text-[11px] font-extrabold uppercase tracking-wide ${on ? 'text-white/80' : 'text-gray-400'}`}>
                  {t.story} {s.story + 1}{s.published === 0 ? ` · ${t.soon}` : ''}
                </p>
                <p className={`mt-0.5 text-sm font-extrabold leading-snug ${on ? 'text-white' : 'text-gray-900 dark:text-white'}`}>{storyTitle(s)}</p>
                <p className={`mt-1 text-xs ${on ? 'text-white/85' : 'text-gray-500 dark:text-slate-400'}`}>
                  {s.done}/{s.total} {t.quizzes} · 🎖️ {s.badges}/{s.seasons.length}
                </p>
              </button>
            );
          })}
        </div>
      )}

      {active && (
        <>
          <h2 className="text-lg font-extrabold text-gray-900 dark:text-white">{t.story} {active.story + 1} · {storyTitle(active)}</h2>
          {active.published === 0 && <p className="text-sm text-gray-500 dark:text-slate-400">{t.storySoon}</p>}
          <div className="grid gap-3 sm:grid-cols-2">
            {active.seasons.map((s) => <SeasonCard key={s.season} s={s} t={t} />)}
          </div>
        </>
      )}
    </div>
  );
}
