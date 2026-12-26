// src/app/(app)/lexo-search.tsx — "Kelime Avı": harf tablosunda saklanan kelimeleri bul
// (ilk ve son harfe dokun). Bulunan kelimenin anlamı gösterilir.
import React, { useMemo, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { useLocale } from '@/i18n';
import { useThemeColors } from '@/hooks/useThemeColors';
import { radius, spacing } from '@/constants/theme';
import { buildGrid, gamesT, lexoGamesApi, lineCells } from '@/api/lexoGames';
import { GameFrame, ResultCard } from '@/components/lexo/GameFrame';
import { withSource } from '@/components/lexo/SourcePicker';
import { gameSourceParam } from '@/store/gameSource';
import { upperL, playable } from '@/lib/gameText';

const key = (r: number, c: number) => `${r}-${c}`;

function SearchScreen() {
  const { locale } = useLocale();
  const g = gamesT(locale);
  const c = useThemeColors();
  const [session, setSession] = useState(0);
  const q = useQuery({ queryKey: ['lexo-game', 'search', session, gameSourceParam() ?? 'system'], queryFn: () => lexoGamesApi.pool(20), staleTime: Infinity, gcTime: 0 });
  const data = useMemo(() => {
    const picks = (q.data ?? []).filter((w) => playable(w.word, 3, 8)).slice(0, 5);
    if (picks.length < 4) return null;
    const { grid, placed } = buildGrid(picks.map((p) => p.word), 9, picks[0].lang);
    const words = placed.map((pl) => ({ ...pl, definition: picks.find((p) => p.word === pl.word)?.definition ?? '' }));
    return words.length >= 3 ? { grid, words, lang: picks[0].lang } : null;
  }, [q.data]);
  const [first, setFirst] = useState<[number, number] | null>(null);
  const [found, setFound] = useState<string[]>([]);
  const [bad, setBad] = useState(false);

  const foundCells = new Set((data?.words ?? []).filter((w) => found.includes(w.word)).flatMap((w) => w.cells.map(([r, cc]) => key(r, cc))));
  const done = !!data && found.length === data.words.length;

  const tap = (r: number, cc: number) => {
    if (!data || done) return;
    if (!first) { setFirst([r, cc]); return; }
    const line = lineCells(first, [r, cc]);
    setFirst(null);
    if (line) {
      const s = line.map(([a, b]) => data.grid[a][b]).join('');
      const rev = s.split('').reverse().join('');
      const hit = data.words.find((w) => !found.includes(w.word) && (upperL(w.word, data.lang) === s || upperL(w.word, data.lang) === rev));
      if (hit) { setFound((f) => [...f, hit.word]); return; }
    }
    setBad(true); setTimeout(() => setBad(false), 350);
  };
  const again = () => { setFound([]); setFirst(null); setSession((s) => s + 1); };

  return (
    <GameFrame g={g} emoji="🔎" title={g.searchName} loading={q.isLoading} error={q.isError} empty={!q.isLoading && !data}>
      {data && !done ? (
        <View style={{ gap: spacing.md }}>
          <Text style={{ color: c.textMuted, fontSize: 12 }}>{g.searchHint}</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 3, padding: bad ? 0 : 0, borderWidth: bad ? 2 : 0, borderColor: '#EF4444', borderRadius: radius.md }}>
            {data.grid.map((row, r) => row.map((ch, cc) => {
              const isFirst = !!first && first[0] === r && first[1] === cc;
              const isFound = foundCells.has(key(r, cc));
              return (
                <Pressable key={key(r, cc)} onPress={() => tap(r, cc)}
                  style={{ width: '10.6%', aspectRatio: 1, borderRadius: 8, alignItems: 'center', justifyContent: 'center', borderWidth: 1,
                    backgroundColor: isFound ? '#22C55E' : isFirst ? '#0EA5E9' : c.surface, borderColor: isFound || isFirst ? 'transparent' : c.border }}>
                  <Text style={{ fontWeight: '800', fontSize: 15, color: isFound || isFirst ? '#FFFFFF' : c.text }}>{ch}</Text>
                </Pressable>
              );
            }))}
          </View>
          <View style={{ gap: 6 }}>
            {data.words.map((w) => {
              const ok = found.includes(w.word);
              return (
                <View key={w.word} style={{ borderWidth: 1, borderRadius: radius.md, paddingHorizontal: spacing.sm, paddingVertical: 8, backgroundColor: ok ? '#EAF3DE' : c.surface, borderColor: ok ? '#3B6D11' : c.border }}>
                  <Text style={{ color: ok ? '#166534' : c.text, fontSize: 13 }}>
                    <Text style={{ fontWeight: '800', textTransform: 'uppercase' }}>{upperL(w.word, data.lang)}</Text>
                    {ok ? <Text style={{ color: '#4B5563' }}> — {w.definition}</Text> : null}
                  </Text>
                </View>
              );
            })}
          </View>
        </View>
      ) : null}
      {done && data ? <ResultCard g={g} emoji="🔎" title={g.searchDone} lines={[`${found.length}/${data.words.length}`]} color="#0369A1" onAgain={again} game="search" score={found.length} total={data.words.length} /> : null}
    </GameFrame>
  );
}

export default withSource(SearchScreen);
