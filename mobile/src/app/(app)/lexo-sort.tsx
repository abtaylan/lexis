// src/app/(app)/lexo-sort.tsx — "Sepet Atölyesi" (C5, 26 Aralık 2026): sepete sürükle ya da seviyeye göre sırala.
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, PanResponder, Pressable, Text, View } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { useLocale } from '@/i18n';
import { useThemeColors } from '@/hooks/useThemeColors';
import { radius, spacing } from '@/constants/theme';
import { gamesT, lexoGamesApi, type SortMode, type SortWord } from '@/api/lexoGames';
import { GameFrame, ResultCard, BigButton, PromptCard } from '@/components/lexo/GameFrame';
import { AnimatedMascot } from '@/components/lexo/AnimatedMascot';
import { withSource } from '@/components/lexo/SourcePicker';
import { gameSourceParam } from '@/store/gameSource';
import { BASKETS, SORT_SECONDS, buildOrderRounds, orderScore } from '@/lib/sortGame';

/** Sürüklenebilir kart; bırakılan ekran noktası `onDrop`'a verilir. */
function DragCard({ text, onDrop }: { text: string; onDrop: (x: number, y: number) => void }) {
  const pos = useRef(new Animated.ValueXY()).current;
  const drop = useRef(onDrop);
  useEffect(() => { drop.current = onDrop; }, [onDrop]);
  const pan = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onPanResponderTerminationRequest: () => false,
      onPanResponderMove: Animated.event([null, { dx: pos.x, dy: pos.y }], { useNativeDriver: false }),
      onPanResponderRelease: (_, gesture) => {
        Animated.spring(pos, { toValue: { x: 0, y: 0 }, useNativeDriver: false }).start();
        drop.current(gesture.moveX, gesture.moveY);
      },
    }),
  ).current;
  return (
    <Animated.View {...pan.panHandlers} style={{ alignSelf: 'center', zIndex: 10, transform: pos.getTranslateTransform(), backgroundColor: '#FFFBEB', borderColor: '#D97706', borderWidth: 2, borderRadius: radius.lg, paddingHorizontal: 28, paddingVertical: 20 }}>
      <Text style={{ color: '#111827', fontSize: 24, fontWeight: '800' }}>{text}</Text>
    </Animated.View>
  );
}

function SortScreen() {
  const { locale } = useLocale();
  const g = gamesT(locale);
  const c = useThemeColors();
  const [session, setSession] = useState(0);
  const [mode, setMode] = useState<SortMode>('type');
  const custom = !!gameSourceParam();
  const active: SortMode = custom && mode !== 'type' ? 'type' : mode;
  const q = useQuery({ queryKey: ['lexo-game', 'sort', active, session, gameSourceParam() ?? 'system'], queryFn: () => lexoGamesApi.sort(active), staleTime: Infinity, gcTime: 0 });
  const words = useMemo(() => q.data ?? [], [q.data]);
  const rounds = useMemo(() => (active === 'order' ? buildOrderRounds(words) : []), [words, active]);
  const [phase, setPhase] = useState<'ready' | 'play' | 'over'>('ready');
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [left, setLeft] = useState(SORT_SECONDS);
  const [miss, setMiss] = useState<{ word: string; category: string } | null>(null);
  const [picked, setPicked] = useState<SortWord[]>([]);

  useEffect(() => {
    if (phase !== 'play' || active === 'order') return;
    const end = Date.now() + SORT_SECONDS * 1000;
    const id = setInterval(() => {
      const s = Math.max(0, Math.ceil((end - Date.now()) / 1000));
      setLeft(s);
      if (s === 0) setPhase('over');
    }, 250);
    return () => clearInterval(id);
  }, [phase, active]);

  const cur = words.length ? words[idx % words.length] : null;
  const baskets = BASKETS[active === 'level' ? 'level' : 'type'];
  const label = (b: string) => (b === 'noun' ? g.catNoun : b === 'verb' ? g.catVerb : b === 'adjective' ? g.catAdj : `${b}1–${b}2`);
  const start = () => { setIdx(0); setScore(0); setLeft(SORT_SECONDS); setMiss(null); setPicked([]); setPhase('play'); };
  const drop = (basket: string) => {
    if (!cur || phase !== 'play') return;
    if (basket === cur.category) { setScore((s) => s + 1); setMiss(null); } else setMiss({ word: cur.word, category: cur.category });
    setIdx((i) => i + 1);
  };
  const round = rounds[idx] ?? [];
  const full = round.length > 0 && picked.length === round.length;
  const pick = (w: SortWord) => { if (!picked.some((p) => p.id === w.id)) setPicked((p) => [...p, w]); };
  const nextRound = () => {
    setScore((s) => s + orderScore(picked));
    setPicked([]);
    if (idx + 1 >= rounds.length) setPhase('over'); else setIdx((i) => i + 1);
  };
  const again = () => { setPhase('ready'); setSession((s) => s + 1); };
  const modes: [SortMode, string][] = [['type', g.sortByType], ['level', g.sortByLevel], ['order', g.sortOrder]];
  const done = active === 'order' ? { score, total: rounds.reduce((n, r) => n + r.length, 0) } : { score: Math.min(score, 20), total: 20 };
  const refs = useRef<Record<string, View | null>>({});
  const onDrop = (x: number, y: number) => {
    baskets.forEach((b) => {
      refs.current[b]?.measureInWindow((bx, by, w, h) => {
        if (x >= bx && x <= bx + w && y >= by && y <= by + h) drop(b);
      });
    });
  };

  return (
    <GameFrame g={g} emoji="🧺" title={g.sortName} loading={q.isLoading} error={q.isError} empty={!q.isLoading && words.length < 6}>
      {phase === 'ready' ? (
        <PromptCard>
          <AnimatedMascot who="lexa" pose="mutlu" size={90} anim="idle" />
          <Text style={{ color: c.textMuted, marginVertical: spacing.sm, textAlign: 'center' }}>{g.sortDesc}</Text>
          <View style={{ alignSelf: 'stretch', gap: spacing.sm, marginBottom: spacing.sm }}>
            {modes.map(([id, text]) => {
              const off = custom && id !== 'type';
              return (
                <Pressable key={id} disabled={off} onPress={() => setMode(id)} accessibilityState={{ selected: active === id }}
                  style={{ borderWidth: 1.5, borderColor: active === id ? '#D97706' : c.border, borderRadius: radius.lg, padding: 10, alignItems: 'center', opacity: off ? 0.45 : 1 }}>
                  <Text style={{ color: c.text, fontWeight: '700' }}>{text}</Text>
                </Pressable>
              );
            })}
            <Text style={{ color: c.textMuted, fontSize: 12, textAlign: 'center' }}>{g.sortTheme} — {g.soon}</Text>
            {custom ? <Text style={{ color: c.textMuted, fontSize: 12, textAlign: 'center' }}>{g.sortSystemOnly}</Text> : null}
          </View>
          <BigButton label={`${g.start} ▶`} color="#92400E" onPress={start} style={{ alignSelf: 'stretch' }} />
        </PromptCard>
      ) : null}

      {phase === 'play' && active !== 'order' && cur ? (
        <View style={{ gap: spacing.md }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Text style={{ color: c.text, fontWeight: '800' }}>✅ {score}</Text>
            <Text style={{ color: c.text, fontWeight: '800' }}>⏱ {left} {g.seconds}</Text>
          </View>
          <Text style={{ color: c.textMuted, fontSize: 12, textAlign: 'center' }}>{g.sortHint}</Text>
          <DragCard key={idx} text={cur.word} onDrop={onDrop} />
          <Text style={{ color: '#DC2626', fontSize: 12, textAlign: 'center', minHeight: 18 }}>{miss ? `❌ ${miss.word} → ${label(miss.category)}` : ''}</Text>
          <View style={{ flexDirection: 'row', gap: spacing.sm, marginTop: spacing.lg }}>
            {baskets.map((b) => (
              <View key={b} ref={(el) => { refs.current[b] = el; }} collapsable={false} style={{ flex: 1 }}>
                <Pressable onPress={() => drop(b)} style={{ minHeight: 110, alignItems: 'center', justifyContent: 'center', borderRadius: radius.lg, borderWidth: 2, borderStyle: 'dashed', borderColor: '#D97706', backgroundColor: c.surface }}>
                  <Text style={{ fontSize: 30 }}>🧺</Text>
                  <Text style={{ color: c.text, fontWeight: '800', textAlign: 'center' }}>{label(b)}</Text>
                </Pressable>
              </View>
            ))}
          </View>
        </View>
      ) : null}

      {phase === 'play' && active === 'order' ? (
        <View style={{ gap: spacing.sm }}>
          <Text style={{ color: c.textMuted, fontSize: 12, textAlign: 'center' }}>{g.round} {idx + 1}/{rounds.length} · {g.orderHint}</Text>
          {round.map((w) => {
            const n = picked.findIndex((p) => p.id === w.id);
            const ok = full && [...picked].map((p) => p.category).sort()[n] === w.category;
            return (
              <Pressable key={w.id} onPress={() => pick(w)} style={{ flexDirection: 'row', justifyContent: 'space-between', borderWidth: 2, borderRadius: radius.lg, padding: spacing.md, backgroundColor: c.surface, borderColor: full ? (ok ? '#22C55E' : '#EF4444') : n >= 0 ? '#D97706' : c.border }}>
                <Text style={{ color: c.text, fontSize: 17, fontWeight: '700' }}>{w.word}</Text>
                <Text style={{ color: c.textMuted, fontWeight: '800' }}>{n >= 0 ? n + 1 : ''}{full ? ` · ${w.category}` : ''}</Text>
              </Pressable>
            );
          })}
          {full ? <BigButton label={idx + 1 >= rounds.length ? g.finish : g.next} color="#92400E" onPress={nextRound} />
            : <BigButton label={g.reset} color="#6B7280" onPress={() => setPicked([])} />}
        </View>
      ) : null}

      {phase === 'over' ? (
        <ResultCard g={g} emoji="🧺" title={g.sortDone} lines={[`${g.gameOver} ✅ ${score}`]} color="#92400E" onAgain={again} game="sort" score={done.score} total={done.total} />
      ) : null}
    </GameFrame>
  );
}

export default withSource(SortScreen);
