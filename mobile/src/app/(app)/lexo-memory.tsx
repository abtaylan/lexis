// src/app/(app)/lexo-memory.tsx — "Hafıza Kartları": kelime kartını anlam kartıyla eşleştir.
import React, { useEffect, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { useLocale } from '@/i18n';
import { useThemeColors } from '@/hooks/useThemeColors';
import { radius, spacing } from '@/constants/theme';
import { gamesT, lexoGamesApi, shuffle } from '@/api/lexoGames';
import { GameFrame, ResultCard } from '@/components/lexo/GameFrame';
import { withSource } from '@/components/lexo/SourcePicker';
import { gameSourceParam } from '@/store/gameSource';

interface CardT { key: string; pair: string; kind: 'w' | 'd'; text: string }
const MAX_PAIRS = 6;

function MemoryScreen() {
  const { locale } = useLocale();
  const g = gamesT(locale);
  const c = useThemeColors();
  const [session, setSession] = useState(0);
  const q = useQuery({ queryKey: ['lexo-game', 'memory', session, gameSourceParam() ?? 'system'], queryFn: () => lexoGamesApi.pool(MAX_PAIRS), staleTime: Infinity, gcTime: 0 });
  const PAIRS = Math.max(4, Math.min(MAX_PAIRS, q.data?.length ?? MAX_PAIRS)); // küçük setlerde daha az çift
  const [cards, setCards] = useState<CardT[]>([]);
  const [open, setOpen] = useState<string[]>([]);
  const [matched, setMatched] = useState<string[]>([]);
  const [moves, setMoves] = useState(0);
  const [lock, setLock] = useState(false);

  useEffect(() => {
    if (!q.data || q.data.length < PAIRS) return;
    setCards(shuffle(q.data.slice(0, PAIRS).flatMap((w) => [
      { key: `${w.id}-w`, pair: w.id, kind: 'w' as const, text: w.word },
      { key: `${w.id}-d`, pair: w.id, kind: 'd' as const, text: w.definition },
    ])));
    setOpen([]); setMatched([]); setMoves(0); setLock(false);
  }, [q.data]);

  const flip = (card: CardT) => {
    if (lock || open.includes(card.key) || matched.includes(card.pair)) return;
    const next = [...open, card.key];
    setOpen(next);
    if (next.length === 2) {
      setMoves((m) => m + 1);
      const [a, b] = next.map((k) => cards.find((x) => x.key === k)!);
      if (a.pair === b.pair) { setMatched((m) => [...m, a.pair]); setOpen([]); }
      else { setLock(true); setTimeout(() => { setOpen([]); setLock(false); }, 900); }
    }
  };
  const done = cards.length > 0 && matched.length === PAIRS;
  const stars = moves <= PAIRS + 2 ? 3 : moves <= PAIRS * 2 ? 2 : 1;

  return (
    <GameFrame g={g} emoji="🃏" title={g.memoryName} loading={q.isLoading} error={q.isError} empty={!q.isLoading && (q.data?.length ?? 0) < PAIRS}>
      {!done ? (
        <View style={{ gap: spacing.md }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Text style={{ color: c.textMuted, fontSize: 12, flex: 1 }}>{g.memoryHint}</Text>
            <Text style={{ color: c.text, fontWeight: '800' }}>{g.moves}: {moves}</Text>
          </View>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
            {cards.map((card) => {
              const up = open.includes(card.key) || matched.includes(card.pair);
              const ok = matched.includes(card.pair);
              return (
                <Pressable key={card.key} onPress={() => flip(card)}
                  style={{ width: '31.5%', minHeight: 92, borderRadius: radius.lg, borderWidth: 2, padding: 6, alignItems: 'center', justifyContent: 'center',
                    backgroundColor: up ? (ok ? '#EAF3DE' : '#FFFBEB') : '#D97706', borderColor: up ? (ok ? '#3B6D11' : '#F59E0B') : '#D97706' }}>
                  {up
                    ? <Text style={{ textAlign: 'center', color: '#111827', fontSize: card.kind === 'w' ? 15 : 11, fontWeight: card.kind === 'w' ? '800' : '500' }}>{card.text}</Text>
                    : <Text style={{ fontSize: 28 }}>❓</Text>}
                </Pressable>
              );
            })}
          </View>
        </View>
      ) : (
        <ResultCard g={g} emoji={'⭐'.repeat(stars)} title={g.memoryDone} lines={[`${g.moves}: ${moves}`]} color="#D97706" onAgain={() => setSession((s) => s + 1)} game="memory" score={stars} total={3} />
      )}
    </GameFrame>
  );
}

export default withSource(MemoryScreen);
