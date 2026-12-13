'use client';

// app/(app)/kids/cartoon/page.tsx — Çocuk modu "Çizgi Film" yolu (12 Aralık 2026; 13 Aralık'ta /kids'ten buraya taşındı).
// /kids artık gramer "Dünya Turu"; çizgi film aynı yol mantığıyla (sezon = ada, bölüm = taş) burada.
// Veri: Lexo & Lexa yol haritası (cartoonApi.roadmap) + bölüm listesi (cartoonApi.list).
// Aktif hikâyenin ilerleme sezonundaki bölümler kıvrımlı bir yolda taş olarak dizilir:
// tamamlanan (mavi ✓) / tam puan (sarı ★) / aktif (turuncu ▶ + "Devam et") / kilitli.
// Taşa basınca /lexo-lexa?ep=<id> ile bölüm doğrudan açılır. Renkler: lacivert marka + turuncu/sarı vurgu.
import { useMemo, useState } from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { Check, Flame, Loader2, Lock, MapPin, Play, Star } from 'lucide-react';
import { useLocale } from '@/lib/i18n';
import { statsApi } from '@/lib/api';
import { cartoonApi, type RoadmapSeason, type RoadmapStory } from '@/lib/cartoonApi';
import { Mascot } from '@/components/Mascot';
import { kidT, type KidStrings } from '@/lib/kidStrings';
import { kidTourT } from '@/lib/kidTourStrings';

const W = 360; // yol çizim alanı genişliği (viewBox)
const STEP = 96; // taşlar arası dikey aralık
const TOP = 56;
const R = 28; // taş yarıçapı

type NodeState = 'done' | 'perfect' | 'active' | 'locked';
interface PathNode {
  ep: number;
  state: NodeState;
  x: number;
  y: number;
}

function buildNodes(season: RoadmapSeason): PathNode[] {
  const nodes: PathNode[] = [];
  let activeAssigned = false;
  for (let ep = 1; ep <= season.total; ep++) {
    const sticker = season.stickers.find((s) => s.episode === ep)?.state ?? 'none';
    let state: NodeState = 'locked';
    if (sticker === 'perfect') state = 'perfect';
    else if (sticker === 'done') state = 'done';
    else if (!activeAssigned && ep <= season.published) {
      state = 'active';
      activeAssigned = true;
    }
    const i = ep - 1;
    nodes.push({ ep, state, x: Math.round(W / 2 + 74 * Math.sin(i * 1.1)), y: TOP + i * STEP });
  }
  return nodes;
}

function pickSeason(story: RoadmapStory): RoadmapSeason | undefined {
  return (
    story.seasons.find((s) => s.published > 0 && s.done < s.total) ??
    [...story.seasons].reverse().find((s) => s.published > 0) ??
    story.seasons[0]
  );
}

const STYLE: Record<NodeState, { bg: string; shadow: string }> = {
  done: { bg: '#4C6FFF', shadow: '#2E4FD0' },
  perfect: { bg: '#FFC83D', shadow: '#C99A10' },
  active: { bg: '#FF8A3D', shadow: '#C85F1F' },
  locked: { bg: '#2B3F8F', shadow: '#0D1B4F' },
};

function StoryCard({ story, season, title, t, locked, onClick }: { story: RoadmapStory; season?: RoadmapSeason; title: string; t: KidStrings; locked?: boolean; onClick?: () => void }) {
  const pct = story.total > 0 ? Math.round((story.done / story.total) * 100) : 0;
  const body = (
    <div className="flex items-center gap-3 rounded-2xl p-3 text-left" style={{ background: locked ? '#1A2F7E' : '#1F3A8F', boxShadow: '0 4px 0 #0D1B4F' }}>
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl" style={{ background: locked ? '#2B3F8F' : '#4C6FFF' }}>
        {locked ? <Lock size={18} className="text-[#AEBBEA]" /> : <MapPin size={18} className="text-white" />}
      </span>
      <span className="min-w-0 flex-1">
        <span className={`block truncate text-[15px] font-extrabold ${locked ? 'text-[#AEBBEA]' : 'text-white'}`}>{title}</span>
        <span className="block text-xs text-[#AEBBEA]">
          {t.story} {story.story + 1}
          {season && !locked ? ` · ${t.season} ${season.local_season ?? season.season}` : ''}
        </span>
      </span>
      {locked ? (
        <span className="shrink-0 rounded-full bg-[#2B3F8F] px-3 py-1 text-xs font-bold text-[#AEBBEA]">{t.soon}</span>
      ) : (
        <span className="w-20 shrink-0 text-right">
          <span className="text-xs font-bold text-white">{story.done} / {story.total}</span>
          <span className="mt-1 block h-1.5 overflow-hidden rounded-full bg-[#14286E]">
            <span className="block h-full rounded-full bg-[#FFC83D]" style={{ width: `${pct}%` }} />
          </span>
        </span>
      )}
    </div>
  );
  return onClick ? (
    <button type="button" onClick={onClick} className="block w-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFC83D] rounded-2xl">{body}</button>
  ) : (
    body
  );
}

export default function KidsHomePage() {
  const { locale } = useLocale();
  const t = kidT(locale);
  const tt = kidTourT(locale);
  const [sel, setSel] = useState<number | null>(null);

  const roadmap = useQuery({ queryKey: ['cartoon-roadmap'], queryFn: cartoonApi.roadmap, staleTime: 0 });
  const episodes = useQuery({ queryKey: ['cartoon-episodes'], queryFn: cartoonApi.list });
  const stats = useQuery({ queryKey: ['kids-stats'], queryFn: statsApi.getSummary });

  const stories: RoadmapStory[] = useMemo(() => {
    const d = roadmap.data;
    if (!d) return [];
    return d.stories ?? [{ story: 0, key: 'lexo', title: { tr: "Lexo'nun Hikâyesi", en: "Lexo's Story" }, published: 0, total: 90, done: 0, badges: 0, seasons: d.seasons }];
  }, [roadmap.data]);

  const defaultStory = [...stories].reverse().find((s) => s.done > 0) ?? stories.find((s) => s.published > 0) ?? stories[0];
  const active = stories.find((s) => s.story === sel) ?? defaultStory;
  const next = active ? stories.find((s) => s.story === active.story + 1) : undefined;
  const prev = active ? stories.find((s) => s.story === active.story - 1 && s.published > 0) : undefined;
  const season = active ? pickSeason(active) : undefined;
  const nodes = useMemo(() => (season && active && active.published > 0 ? buildNodes(season) : []), [season, active]);
  const titleOf = (s: RoadmapStory) => s.title[locale] ?? s.title.en ?? s.key;

  const idByEp = useMemo(() => {
    const m = new Map<string, string>();
    (episodes.data?.items ?? []).forEach((e) => m.set(`${e.season}-${e.episode}`, e.id));
    return m;
  }, [episodes.data]);

  const H = nodes.length > 0 ? TOP + (nodes.length - 1) * STEP + 70 : 0;
  let pathD = '';
  nodes.forEach((n, i) => {
    if (i === 0) pathD = `M ${n.x} ${n.y}`;
    else {
      const p = nodes[i - 1];
      const ym = (p.y + n.y) / 2;
      pathD += ` C ${p.x} ${ym}, ${n.x} ${ym}, ${n.x} ${n.y}`;
    }
  });

  return (
    <div className="mx-auto max-w-md px-4 pb-10 pt-6 text-white">
      <header className="flex items-center gap-3">
        <h1 className="flex-1 text-2xl font-extrabold">{tt.menuCartoon}</h1>
        {typeof stats.data?.current_streak === 'number' && (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#1F3A8F] px-3 py-1.5 text-sm font-bold">
            <Flame size={16} className="text-[#FF8A3D]" aria-hidden="true" />
            {stats.data.current_streak} {t.days}
          </span>
        )}
        {season?.level && <span className="rounded-full bg-[#1F3A8F] px-3 py-1.5 text-sm font-bold">{season.level}</span>}
      </header>

      {(roadmap.isLoading || episodes.isLoading) && (
        <p className="mt-6 flex items-center gap-2 text-sm text-[#AEBBEA]"><Loader2 size={16} className="animate-spin" aria-hidden="true" /></p>
      )}
      {roadmap.isError && <p role="alert" className="mt-6 text-sm text-red-300">{t.loadError}</p>}

      {prev && (
        <div className="mt-5">
          <StoryCard story={prev} season={pickSeason(prev)} title={titleOf(prev)} t={t} onClick={() => setSel(prev.story)} />
        </div>
      )}

      {active && (
        <div className="mt-5">
          <StoryCard story={active} season={season} title={titleOf(active)} t={t} />
        </div>
      )}

      {active && active.published === 0 && <p className="mt-6 text-center text-sm text-[#AEBBEA]">{t.storySoon}</p>}

      {nodes.length > 0 && (
        <div className="relative mx-auto mt-2 w-full max-w-[360px]">
          <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full" aria-hidden="true">
            <path d={pathD} fill="none" stroke="#1F3A8F" strokeWidth="26" strokeLinecap="round" />
            <path d={pathD} fill="none" stroke="#4C6FFF" strokeWidth="2" strokeDasharray="2 9" strokeLinecap="round" />
          </svg>
          {nodes.map((n) => {
            const st = STYLE[n.state];
            const id = season ? idByEp.get(`${season.season}-${n.ep}`) : undefined;
            const pos: React.CSSProperties = {
              left: `${(n.x / W) * 100}%`,
              top: `${(n.y / H) * 100}%`,
              width: `${((R * 2) / W) * 100}%`,
              background: st.bg,
              boxShadow: `0 5px 0 ${st.shadow}`,
            };
            const icon =
              n.state === 'done' ? <Check className="h-1/2 w-1/2 text-white" strokeWidth={3.5} /> :
              n.state === 'perfect' ? <Star className="h-1/2 w-1/2 text-white" fill="currentColor" /> :
              n.state === 'active' ? <Play className="h-1/2 w-1/2 text-white" fill="currentColor" /> :
              <Lock className="h-[40%] w-[40%] text-[#AEBBEA]" />;
            const label = `${t.episode} ${n.ep}`;
            const cls = 'absolute flex aspect-square -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#FFC83D]';
            return (
              <div key={n.ep}>
                {n.state === 'active' && (
                  <>
                    <span
                      className="pointer-events-none absolute aspect-square -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#FF8A3D]/40 motion-safe:animate-ping"
                      style={{ left: pos.left, top: pos.top, width: `${((R * 2 + 14) / W) * 100}%` }}
                      aria-hidden="true"
                    />
                    <span
                      className="pointer-events-none absolute z-10 -translate-x-1/2 whitespace-nowrap rounded-xl bg-white px-3 py-1 text-xs font-extrabold text-[#14286E]"
                      style={{ left: pos.left, top: `${((n.y - R - 30) / H) * 100}%` }}
                    >
                      {t.cont}
                    </span>
                  </>
                )}
                {n.state === 'locked' ? (
                  <div className={cls} style={pos} role="img" aria-label={`${label} — ${t.soon}`}>{icon}</div>
                ) : (
                  <Link href={id ? `/lexo-lexa?ep=${id}` : '/lexo-lexa'} className={`${cls} z-10 transition active:translate-y-0.5`} style={pos} aria-label={label}>
                    {icon}
                  </Link>
                )}
              </div>
            );
          })}
        </div>
      )}

      {next && (
        <div className="mt-6">
          <StoryCard
            story={next}
            season={pickSeason(next)}
            title={titleOf(next)}
            t={t}
            locked={next.published === 0}
            onClick={next.published > 0 ? () => setSel(next.story) : undefined}
          />
        </div>
      )}

      <div className="mt-8 hidden justify-center gap-2 md:flex" aria-hidden="true">
        <Mascot who="lexo" pose="merhaba" size={72} />
        <Mascot who="lexa" pose="merhaba" size={72} />
      </div>
    </div>
  );
}
