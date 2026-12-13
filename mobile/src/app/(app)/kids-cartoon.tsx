// src/app/(app)/kids-cartoon.tsx — Çocuk modu "Çizgi Film" yolu (12 Aralık 2026; 13 Aralık'ta kids.tsx'ten taşındı).
// Web karşılığı: web/src/app/(app)/kids/cartoon/page.tsx. kids.tsx artık gramer "Dünya Turu". Veri: Lexo & Lexa yol haritası (cartoonApi.roadmap) + bölüm listesi.
// Aktif hikâyenin ilerleme sezonundaki bölümler kıvrımlı yolda taş olarak dizilir: tamamlanan (mavi ✓) /
// tam puan (sarı ★) / aktif (turuncu ▶ + zıplayan maskot) / kilitli. TÜM hikâyeler ve sezonlar alt alta görünür; bir önceki bitmeden sonraki kilitli. Taşa basınca bölüm doğrudan açılır
// (lexo-lexa ?ep=<id>). Bu ekranda BackBar YOK: çocuk modunun ana sayfası (alt çubuğu KidTabBar).
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AccessibilityInfo, ActivityIndicator, Animated, Easing, Pressable, ScrollView, Text, View, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useFocusEffect } from 'expo-router';
import Svg, { Path } from 'react-native-svg';
import { useQuery } from '@tanstack/react-query';
import { Check, Flame, Lock, MapPin, Play, Star } from 'lucide-react-native';
import { useLocale } from '@/i18n';
import { cartoonApi, type RoadmapSeason, type RoadmapStory } from '@/api/cartoon';
import { statsApi } from '@/api/stats';
import { kidT, type KidStrings } from '@/lib/kidStrings';
import { kidTourT } from '@/lib/kidTourStrings';
import { LinearGradient } from 'expo-linear-gradient';
import { LexoLexaMascot } from '@/components/LexoLexaMascot';
import { playKid } from '@/lib/kidSounds';
import { setKidTint, useResetKidTint } from '@/store/kidTint';
import { RoadMascot, StarRow } from '@/components/KidCheer';

const W = 360; // yol çizim alanı genişliği (viewBox)
const STEP = 96; // taşlar arası dikey aralık
const TOP = 56;
const R = 28; // taş yarıçapı

type NodeState = 'done' | 'perfect' | 'active' | 'locked';
interface PathNode { ep: number; state: NodeState; x: number; y: number }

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

function StoryCard({ story, season, title, t, locked, onPress }: { story: RoadmapStory; season?: RoadmapSeason; title: string; t: KidStrings; locked?: boolean; onPress?: () => void }) {
  const pct = story.total > 0 ? Math.round((story.done / story.total) * 100) : 0;
  const body = (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, borderRadius: 16, padding: 12, backgroundColor: locked ? '#1A2F7E' : '#1F3A8F', borderBottomWidth: 4, borderBottomColor: '#0D1B4F' }}>
      <View style={{ width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: locked ? '#2B3F8F' : '#4C6FFF' }}>
        {locked ? <Lock size={18} color="#AEBBEA" /> : <MapPin size={18} color="#fff" />}
      </View>
      <View style={{ flex: 1 }}>
        <Text numberOfLines={1} style={{ fontSize: 15, fontWeight: '800', color: locked ? '#AEBBEA' : '#fff' }}>{title}</Text>
        <Text style={{ fontSize: 12, color: '#AEBBEA' }}>
          {t.story} {story.story + 1}
          {season && !locked ? ` · ${t.season} ${season.local_season ?? season.season}` : ''}
        </Text>
      </View>
      {locked ? (
        <View style={{ borderRadius: 999, backgroundColor: '#2B3F8F', paddingHorizontal: 12, paddingVertical: 4 }}>
          <Text style={{ fontSize: 12, fontWeight: '700', color: '#AEBBEA' }}>{t.soon}</Text>
        </View>
      ) : (
        <View style={{ width: 80 }}>
          <Text style={{ fontSize: 12, fontWeight: '700', color: '#fff', textAlign: 'right' }}>{story.done} / {story.total}</Text>
          <View style={{ marginTop: 4, height: 6, borderRadius: 3, backgroundColor: '#14286E', overflow: 'hidden' }}>
            <View style={{ height: 6, width: `${pct}%`, backgroundColor: '#FFC83D' }} />
          </View>
        </View>
      )}
    </View>
  );
  return onPress ? <Pressable accessibilityRole="button" onPress={onPress}>{body}</Pressable> : body;
}

function Ping({ size, left, top }: { size: number; left: number; top: number }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    let loop: Animated.CompositeAnimation | null = null;
    let cancelled = false;
    AccessibilityInfo.isReduceMotionEnabled().then((reduced) => {
      if (cancelled || reduced) return;
      loop = Animated.loop(Animated.timing(v, { toValue: 1, duration: 1400, easing: Easing.out(Easing.ease), useNativeDriver: true }));
      loop.start();
    });
    return () => {
      cancelled = true;
      loop?.stop();
    };
  }, [v]);
  return (
    <Animated.View
      pointerEvents="none"
      style={{
        position: 'absolute',
        left: left - size / 2,
        top: top - size / 2,
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: '#FF8A3D',
        opacity: v.interpolate({ inputRange: [0, 1], outputRange: [0.4, 0] }),
        transform: [{ scale: v.interpolate({ inputRange: [0, 1], outputRange: [1, 1.6] }) }],
      }}
    />
  );
}


/** Bu oturumda her sezonda son görülen aktif bölüm: bölüm bitip yeni aktif bölüm açılınca maskot yeni taşa yürür. */
const lastActive: Record<string, number> = {};
interface WalkInfo { from: number; to: number }

/** Maskot eski aktif taştan yeni aktif taşa, yolun eğrisi boyunca kayar (kaydırak gibi); ses: slide. */
function WalkMascotC({ nodes, walk, k, d, onDone }: { nodes: PathNode[]; walk: WalkInfo; k: number; d: number; onDone: () => void }) {
  const t = useRef(new Animated.Value(0)).current;
  const pts = useMemo(() => {
    const out: { x: number; y: number }[] = [];
    for (let i = walk.from; i < walk.to; i++) {
      const p = nodes[i - 1], n = nodes[i];
      if (!p || !n) continue;
      const ym = (p.y + n.y) / 2;
      for (let j = 0; j <= 10; j++) {
        const u = j / 10, v = 1 - u;
        // kübik Bezier: P0=(p.x,p.y) P1=(p.x,ym) P2=(n.x,ym) P3=(n.x,n.y)
        out.push({ x: v * v * v * p.x + 3 * v * v * u * p.x + 3 * v * u * u * n.x + u * u * u * n.x, y: v * v * v * p.y + 3 * v * v * u * ym + 3 * v * u * u * ym + u * u * u * n.y });
      }
    }
    return out;
  }, [nodes, walk]);
  useEffect(() => {
    if (pts.length < 2) { onDone(); return; }
    const timer = setTimeout(() => playKid('slide'), 500);
    Animated.sequence([
      Animated.delay(500),
      Animated.timing(t, { toValue: 1, duration: 1000 + 700 * (walk.to - walk.from), easing: Easing.bezier(0.55, 0.05, 0.6, 0.95), useNativeDriver: false }),
    ]).start(() => onDone());
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  if (pts.length < 2) return null;
  const input = pts.map((_, i) => i / (pts.length - 1));
  const left = t.interpolate({ inputRange: input, outputRange: pts.map((p) => p.x * k - 26) });
  const top = t.interpolate({ inputRange: input, outputRange: pts.map((p) => p.y * k - d / 2 - 44) });
  return (
    <Animated.View pointerEvents="none" style={{ position: 'absolute', left, top, zIndex: 6 }}>
      <LexoLexaMascot who="lexa" pose="mutlu" size={52} />
    </Animated.View>
  );
}

function SeasonPath({ season, open, idByEp, boxW, k, t, label, walk, onWalkDone }: { season: RoadmapSeason; open: boolean; idByEp: Map<string, string>; boxW: number; k: number; t: KidStrings; label: string; walk?: WalkInfo; onWalkDone: () => void }) {
  const nodes = useMemo(() => buildNodes(season, open), [season, open]);
  const H = TOP + (nodes.length - 1) * STEP + 70;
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
    <View>
      <View style={{ alignSelf: 'center', marginTop: 16, flexDirection: 'row', alignItems: 'center', gap: 8, borderRadius: 999, backgroundColor: open ? '#FFC83D' : '#2B3F8F', paddingHorizontal: 16, paddingVertical: 6 }}>
        {!open && <Lock size={14} color="#AEBBEA" />}
        <Text style={{ fontSize: 15, fontWeight: '900', color: open ? '#14286E' : '#AEBBEA' }}>{label}{season.level ? ` · ${season.level}` : ''}</Text>
        <Text style={{ fontSize: 12, fontWeight: '800', color: open ? '#14286E' : '#AEBBEA' }}>{season.done}/{season.total}</Text>
      </View>
      <View style={{ alignSelf: 'center', marginTop: 8, width: boxW, height: H * k }}>
        <Svg width={boxW} height={H * k} viewBox={`0 0 ${W} ${H}`}>
          <Path d={pathD} fill="none" stroke="#000" strokeOpacity={0.18} strokeWidth={30} strokeLinecap="round" />
          <Path d={pathD} fill="none" stroke="#FFE08A" strokeWidth={4} strokeDasharray="2 12" strokeLinecap="round" />
        </Svg>
        {nodes.filter((_, i) => i % 5 === 1).map((n, j) => (
          <RoadMascot key={`rm-${n.ep}`} who={j % 2 === 0 ? 'lexo' : 'lexa'} pose={n.state === 'locked' ? 'uykulu' : n.state === 'active' ? 'dusunuyor' : 'mutlu'} size={52} variant={j} style={{ left: j % 2 === 0 ? 0 : boxW - 52, top: (n.y + STEP / 2) * k - 26 }} />
        ))}
        {walk && <WalkMascotC nodes={nodes} walk={walk} k={k} d={R * 2 * k} onDone={onWalkDone} />}
        {nodes.map((n) => {
          const st = STYLE[n.state];
          const id = idByEp.get(`${season.season}-${n.ep}`);
          const d = R * 2 * k;
          const cx = n.x * k;
          const cy = n.y * k;
          const lab = `${t.episode} ${n.ep}`;
          const common = { position: 'absolute' as const, left: cx - d / 2, top: cy - d / 2, width: d, height: d, borderRadius: d / 2, alignItems: 'center' as const, justifyContent: 'center' as const, backgroundColor: st.bg, borderBottomWidth: 5, borderBottomColor: st.shadow };
          const icon =
            n.state === 'done' ? <Check size={d * 0.5} color="#9A4CF0" strokeWidth={3.8} /> :
            n.state === 'perfect' ? <Star size={d * 0.5} color="#fff" fill="#fff" /> :
            n.state === 'active' ? <Play size={d * 0.45} color="#fff" fill="#fff" /> :
            <Lock size={d * 0.4} color="#AEBBEA" />;
          return (
            <React.Fragment key={n.ep}>
              {(n.state === 'done' || n.state === 'perfect') && (
                <View pointerEvents="none" style={{ position: 'absolute', left: cx - 40, top: cy - d / 2 - 22 * k, width: 80, alignItems: 'center', zIndex: 2 }}>
                  <StarRow count={n.state === 'perfect' ? 3 : 2} size={15} />
                </View>
              )}
              {n.state === 'active' && <Ping size={d + 14 * k} left={cx} top={cy} />}
              {n.state === 'active' && <RoadMascot who="lexo" pose="merhaba" size={46} variant={0} style={{ left: cx - 23, top: cy - d / 2 - 50 * k, zIndex: 4 }} />}
              {n.state === 'locked' ? (
                <Pressable accessibilityRole="button" accessibilityLabel={`${lab} — ${t.soon}`} onPress={() => playKid('locked')} style={common}>{icon}</Pressable>
              ) : (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={lab}
                  onPress={() => { playKid('pop'); setKidTint('#7A2BC0'); router.push((id ? { pathname: '/(app)/lexo-lexa', params: { ep: id } } : '/(app)/lexo-lexa') as Parameters<typeof router.push>[0]); }}
                  style={[common, { zIndex: 3 }]}
                >
                  {icon}
                </Pressable>
              )}
            </React.Fragment>
          );
        })}
      </View>
    </View>
  );
}

export default function KidsCartoonScreen() {
  useResetKidTint();
  const { locale } = useLocale();
  const t = kidT(locale);
  const tt = kidTourT(locale);
  const { width } = useWindowDimensions();
  const boxW = Math.min(width - 32, W);
  const k = boxW / W;
  const scrollRef = useRef<ScrollView>(null);
  const blockY = useRef<Record<string, number>>({});
  const scrolled = useRef(false);

  const roadmap = useQuery({ queryKey: ['cartoon-roadmap'], queryFn: cartoonApi.roadmap, staleTime: 0 });
  const [walk, setWalk] = useState<{ key: string; info: WalkInfo } | null>(null);
  // Bölümden dönünce ilerleme tazelensin; yeni aktif bölüm açıldıysa maskot oraya yürür.
  useFocusEffect(useCallback(() => { roadmap.refetch(); episodes.refetch(); // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []));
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

  // Sırayla açılma: hikâye ancak öncekinin tüm bölümleri bitince, sezon ancak önceki sezon bitince açılır.
  const storyOpen = (i: number) => i === 0 || stories[i - 1].done >= stories[i - 1].total;
  const seasonOpen = (st: RoadmapStory, i: number) => i === 0 || st.seasons[i - 1].done >= st.seasons[i - 1].total;
  const activeKey = useMemo(() => {
    for (let si = 0; si < stories.length; si++) {
      const st = stories[si];
      if (st.published === 0 || !storyOpen(si)) continue;
      for (let i = 0; i < st.seasons.length; i++) {
        const se = st.seasons[i];
        if (seasonOpen(st, i) && se.published > 0 && se.done < se.total) return `${st.story}-${se.season}`;
      }
    }
    return undefined;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stories]);

  useEffect(() => {
    if (!activeKey) return;
    const se = stories.flatMap((st) => st.seasons.map((x) => ({ key: `${st.story}-${x.season}`, x }))).find((o) => o.key === activeKey)?.x;
    if (!se) return;
    const ep = buildNodes(se, true).find((n) => n.state === 'active')?.ep;
    if (!ep) return;
    const prev = lastActive[activeKey];
    lastActive[activeKey] = ep;
    if (prev !== undefined && prev < ep) {
      setWalk({ key: activeKey, info: { from: prev, to: ep } });
      const y = blockY.current[activeKey];
      if (y !== undefined) scrollRef.current?.scrollTo({ y: Math.max(0, y - 20), animated: true });
    }
  }, [stories, activeKey]);

  const maybeScroll = () => {
    if (scrolled.current || !activeKey || blockY.current[activeKey] === undefined) return;
    scrolled.current = true;
    setTimeout(() => scrollRef.current?.scrollTo({ y: Math.max(0, blockY.current[activeKey] - 20), animated: true }), 250);
  };

  const streak = (stats.data as { current_streak?: number } | undefined)?.current_streak;

  return (
    <LinearGradient colors={['#14286E', '#7A2BC0', '#E0457B']} style={{ flex: 1 }}>
    <SafeAreaView style={{ flex: 1 }} edges={['top']}>
      <ScrollView ref={scrollRef} contentContainerStyle={{ padding: 16, paddingBottom: 32 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <Text accessibilityRole="header" style={{ flex: 1, fontSize: 24, fontWeight: '800', color: '#fff' }}>{tt.menuCartoon}</Text>
          {typeof streak === 'number' && (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, borderRadius: 999, backgroundColor: '#1F3A8F', paddingHorizontal: 12, paddingVertical: 6 }}>
              <Flame size={16} color="#FF8A3D" />
              <Text style={{ color: '#fff', fontWeight: '700', fontSize: 14 }}>{streak} {t.days}</Text>
            </View>
          )}
        </View>

        {(roadmap.isLoading || episodes.isLoading) && <ActivityIndicator color="#AEBBEA" style={{ marginTop: 24 }} />}
        {roadmap.isError && <Text accessibilityRole="alert" style={{ marginTop: 24, color: '#FCA5A5' }}>{t.loadError}</Text>}

        {stories.map((st, si) => {
          const sOpen = storyOpen(si) && st.published > 0;
          return (
            <React.Fragment key={st.story}>
              <View style={{ marginTop: 28 }}>
                <StoryCard story={st} season={st.seasons[0]} title={titleOf(st)} t={t} locked={!sOpen} />
              </View>
              {st.published === 0 && <Text style={{ marginTop: 8, textAlign: 'center', fontSize: 14, color: '#AEBBEA' }}>{t.storySoon}</Text>}
              {st.published > 0 && st.seasons.map((se, i) => {
                const open = storyOpen(si) && seasonOpen(st, i);
                const key = `${st.story}-${se.season}`;
                return (
                  <View key={key} onLayout={(e) => { blockY.current[key] = e.nativeEvent.layout.y; if (key === activeKey) maybeScroll(); }}>
                    <SeasonPath season={se} open={open} idByEp={idByEp} boxW={boxW} k={k} t={t} label={`${t.season} ${se.local_season ?? se.season}`} walk={walk?.key === key ? walk.info : undefined} onWalkDone={() => setWalk(null)} />
                  </View>
                );
              })}
            </React.Fragment>
          );
        })}

        <View style={{ marginTop: 24, flexDirection: 'row', justifyContent: 'center', gap: 4 }}>
          <LexoLexaMascot who="lexo" pose="merhaba" size={64} />
          <LexoLexaMascot who="lexa" pose="merhaba" size={64} />
        </View>
      </ScrollView>
    </SafeAreaView>
    </LinearGradient>
  );
}
