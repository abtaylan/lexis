'use client';

// app/(app)/kids/cartoon/page.tsx — Çocuk modu "Çizgi Film" yolu (12 Aralık 2026; 13 Aralık'ta /kids'ten buraya taşındı).
// /kids artık gramer "Dünya Turu"; çizgi film aynı yol mantığıyla (sezon = ada, bölüm = taş) burada.
// Veri: Lexo & Lexa yol haritası (cartoonApi.roadmap) + bölüm listesi (cartoonApi.list).
// Aktif hikâyenin ilerleme sezonundaki bölümler kıvrımlı bir yolda taş olarak dizilir:
// tamamlanan (mavi ✓) / tam puan (sarı ★) / aktif (turuncu ▶ + "Devam et") / kilitli.
// Taşa basınca /lexo-lexa?ep=<id> ile bölüm doğrudan açılır. Renkler: lacivert marka + turuncu/sarı vurgu.
import { useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Check, Flame, Loader2, Lock, MapPin, Play, Star } from 'lucide-react';
import { useLocale } from '@/lib/i18n';
import { statsApi } from '@/lib/api';
import { cartoonApi, type RoadmapSeason, type RoadmapStory } from '@/lib/cartoonApi';
import { kidT, type KidStrings } from '@/lib/kidStrings';
import { kidTourT } from '@/lib/kidTourStrings';
import { setKidTint } from '@/lib/kidTint';
import { playKid } from '@/lib/kidSounds';
import { KidMascot, RoadMascot, StarRow } from '@/components/kids/KidCheer';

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

function buildNodes(season: RoadmapSeason, open: boolean): PathNode[] {
  const nodes: PathNode[] = [];
  let activeAssigned = false;
  for (let ep = 1; ep <= season.total; ep++) {
    const sticker = season.stickers.find((s) => s.episode === ep)?.state ?? 'none';
    let state: NodeState = 'locked';
    if (sticker === 'perfect') state = 'perfect';
    else if (sticker === 'done') state = 'done';
    else if (open && !activeAssigned && ep <= season.published) {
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
  done: { bg: '#FFFFFF', shadow: 'rgba(0,0,0,0.3)' },
  perfect: { bg: '#FFC83D', shadow: '#C99A10' },
  active: { bg: '#FF8A3D', shadow: '#C85F1F' },
  locked: { bg: 'rgba(10,20,70,0.55)', shadow: 'rgba(0,0,0,0.3)' },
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

function SeasonPath({ season, open, idByEp, t, label }: { season: RoadmapSeason; open: boolean; idByEp: Map<string, string>; t: KidStrings; label: string }) {
  const router = useRouter();
  const qc = useQueryClient();
  const nodes = useMemo(() => buildNodes(season, open), [season, open]);
  // Bölüm kimliği henüz yüklenmediyse yüklenmesini bekler; doğrudan bölüm açılır (liste ekranına düşmez).
  const openEp = async (ep: number) => {
    playKid('pop');
    setKidTint('#7A2BC0');
    let id = idByEp.get(`${season.season}-${ep}`);
    if (!id) {
      try {
        const d = await qc.fetchQuery({ queryKey: ['cartoon-episodes'], queryFn: cartoonApi.list, staleTime: 0 });
        id = d.items.find((e) => e.season === season.season && e.episode === ep)?.id;
      } catch { /* sessiz */ }
    }
    if (id) router.push(`/lexo-lexa?ep=${id}`);
    else playKid('locked');
  };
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
    <section className="mt-5" aria-label={label}>
      <div className="flex justify-center">
        <div className={`inline-flex items-center gap-2 rounded-full px-4 py-1.5 ${open ? 'bg-[#FFC83D] text-[#14286E]' : 'bg-[#2B3F8F] text-[#AEBBEA]'}`}>
          {!open && <Lock size={14} aria-hidden="true" />}
          <b className="text-[15px] font-black">{label}{season.level ? ` · ${season.level}` : ''}</b>
          <span className="text-xs font-extrabold">{season.done}/{season.total}</span>
        </div>
      </div>
      <div className="relative mx-auto mt-2 w-full max-w-[360px]">
        <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full" aria-hidden="true">
          <path d={pathD} fill="none" stroke="#000" strokeOpacity="0.18" strokeWidth="30" strokeLinecap="round" />
          <path d={pathD} fill="none" stroke="#FFE08A" strokeWidth="4" strokeDasharray="2 12" strokeLinecap="round" />
        </svg>
        {nodes.filter((_, i) => i % 5 === 1).map((n, j) => (
          <RoadMascot key={`rm-${n.ep}`} who={j % 2 === 0 ? 'lexo' : 'lexa'} size={52} variant={j} style={{ position: 'absolute', ...(j % 2 === 0 ? { left: 0 } : { right: 0 }), top: `${((n.y + STEP / 2) / H) * 100}%`, transform: 'translateY(-50%)' }} />
        ))}
        {nodes.map((n) => {
          const st = STYLE[n.state];
          const id = idByEp.get(`${season.season}-${n.ep}`);
          const pos: React.CSSProperties = { left: `${(n.x / W) * 100}%`, top: `${(n.y / H) * 100}%`, width: `${((R * 2) / W) * 100}%`, background: st.bg, boxShadow: `0 5px 0 ${st.shadow}` };
          const icon =
            n.state === 'done' ? <Check className="h-1/2 w-1/2 text-[#9A4CF0]" strokeWidth={3.8} /> :
            n.state === 'perfect' ? <Star className="h-1/2 w-1/2 text-white" fill="currentColor" /> :
            n.state === 'active' ? <Play className="h-1/2 w-1/2 text-white" fill="currentColor" /> :
            <Lock className="h-[40%] w-[40%] text-[#AEBBEA]" />;
          const lab = `${t.episode} ${n.ep}`;
          const cls = 'absolute flex aspect-square -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#FFC83D]';
          return (
            <div key={n.ep}>
              {(n.state === 'done' || n.state === 'perfect') && (
                <div className="pointer-events-none absolute z-[2] flex w-20 -translate-x-1/2 justify-center" style={{ left: pos.left, top: `${((n.y - R - 22) / H) * 100}%` }}>
                  <StarRow count={n.state === 'perfect' ? 3 : 2} size={15} />
                </div>
              )}
              {n.state === 'active' && (
                <>
                  <RoadMascot who="lexo" size={46} variant={0} style={{ position: 'absolute', left: pos.left, top: `${((n.y - R - 50) / H) * 100}%`, transform: 'translateX(-50%)', zIndex: 4 }} />
                  <span className="pointer-events-none absolute aspect-square -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#FF8A3D]/40 motion-safe:animate-ping" style={{ left: pos.left, top: pos.top, width: `${((R * 2 + 14) / W) * 100}%` }} aria-hidden="true" />
                  <span className="pointer-events-none absolute z-10 -translate-x-1/2 whitespace-nowrap rounded-xl bg-white px-3 py-1 text-xs font-extrabold text-[#14286E]" style={{ left: pos.left, top: `${((n.y - R - 30) / H) * 100}%` }}>{t.cont}</span>
                </>
              )}
              {n.state === 'locked' ? (
                <button type="button" className={cls} style={pos} aria-label={`${lab} — ${t.soon}`} onClick={() => playKid('locked')}>{icon}</button>
              ) : (
                <button type="button" className={`${cls} z-10 transition active:translate-y-0.5`} style={pos} aria-label={lab} onClick={() => openEp(n.ep)}>{icon}</button>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}

export default function KidsHomePage() {
  const { locale } = useLocale();
  const t = kidT(locale);
  const tt = kidTourT(locale);

  const roadmap = useQuery({ queryKey: ['cartoon-roadmap'], queryFn: cartoonApi.roadmap, staleTime: 0 });
  const episodes = useQuery({ queryKey: ['cartoon-episodes'], queryFn: cartoonApi.list });
  const stats = useQuery({ queryKey: ['kids-stats'], queryFn: statsApi.getSummary });

  const stories: RoadmapStory[] = useMemo(() => {
    const d = roadmap.data;
    if (!d) return [];
    return d.stories ?? [{ story: 0, key: 'lexo', title: { tr: "Lexo'nun Hikâyesi", en: "Lexo's Story" }, published: 0, total: 90, done: 0, badges: 0, seasons: d.seasons }];
  }, [roadmap.data]);
  const titleOf = (s: RoadmapStory) => s.title[locale] ?? s.title.en ?? s.key;
  const idByEp = useMemo(() => {
    const m = new Map<string, string>();
    (episodes.data?.items ?? []).forEach((e) => m.set(`${e.season}-${e.episode}`, e.id));
    return m;
  }, [episodes.data]);

  // Sırayla açılma: hikâye ancak öncekinin tüm bölümleri bitince, sezon ancak önceki sezon bitince açılır (mobil ile aynı).
  const activeKey = useMemo(() => {
    for (let si = 0; si < stories.length; si++) {
      const st = stories[si];
      if (st.published === 0 || !(si === 0 || stories[si - 1].done >= stories[si - 1].total)) continue;
      for (let i = 0; i < st.seasons.length; i++) {
        const se = st.seasons[i];
        if ((i === 0 || st.seasons[i - 1].done >= st.seasons[i - 1].total) && se.published > 0 && se.done < se.total) return `${st.story}-${se.season}`;
      }
    }
    return undefined;
  }, [stories]);

  useEffect(() => {
    if (!activeKey) return;
    document.getElementById(`season-${activeKey}`)?.scrollIntoView({ block: 'start', behavior: 'smooth' });
  }, [activeKey, roadmap.data]);

  const streak = stats.data?.current_streak;

  return (
    <div className="min-h-screen">
      <div className="mx-auto max-w-md px-4 pb-10 pt-6 text-white">
        <header className="flex items-center gap-3">
          <h1 className="flex-1 text-2xl font-extrabold">{tt.menuCartoon}</h1>
          {typeof streak === 'number' && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#1F3A8F] px-3 py-1.5 text-sm font-bold">
              <Flame size={16} className="text-[#FF8A3D]" aria-hidden="true" />
              {streak} {t.days}
            </span>
          )}
        </header>

        {(roadmap.isLoading || episodes.isLoading) && (
          <p className="mt-6 flex items-center gap-2 text-sm text-[#AEBBEA]"><Loader2 size={16} className="animate-spin" aria-hidden="true" /></p>
        )}
        {roadmap.isError && <p role="alert" className="mt-6 text-sm text-red-200">{t.loadError}</p>}

        {stories.map((st, si) => {
          const sOpen = si === 0 || stories[si - 1].done >= stories[si - 1].total;
          return (
            <div key={st.story} className="mt-6">
              <StoryCard story={st} season={pickSeason(st)} title={titleOf(st)} t={t} locked={st.published === 0 || !sOpen} />
              {st.published === 0 ? (
                <p className="mt-3 text-center text-sm text-white/80">{t.storySoon}</p>
              ) : (
                st.seasons.filter((se) => se.total > 0).map((se, i) => (
                  <div key={se.season} id={`season-${st.story}-${se.season}`} className="scroll-mt-4">
                    <SeasonPath season={se} open={sOpen && (i === 0 || st.seasons[i - 1].done >= st.seasons[i - 1].total)} idByEp={idByEp} t={t} label={`${t.season} ${se.local_season ?? se.season}`} />
                  </div>
                ))
              )}
            </div>
          );
        })}
        <div className="mt-6 flex justify-center gap-1">
          <KidMascot who="lexo" size={64} />
          <KidMascot who="lexa" size={64} />
        </div>
      </div>
    </div>
  );
}
