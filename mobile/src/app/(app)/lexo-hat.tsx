// src/app/(app)/lexo-hat.tsx — "Sihirli Şapka": harfleri tahmin et, kelimeyi şapkadan çıkar.
import React, { useMemo, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { useLocale } from '@/i18n';
import { useThemeColors } from '@/hooks/useThemeColors';
import { spacing } from '@/constants/theme';
import { gamesT, lexoGamesApi } from '@/api/lexoGames';
import { GameFrame, ResultCard, BigButton, PromptCard } from '@/components/lexo/GameFrame';
import { AnimatedMascot } from '@/components/lexo/AnimatedMascot';
import { withSource } from '@/components/lexo/SourcePicker';
import { gameSourceParam } from '@/store/gameSource';
import { lowerL, upperL, playable, keyboardFor } from '@/lib/gameText';

const ROUNDS = 4;
const LIVES = 6;

function HatScreen() {
  const { locale } = useLocale();
  const g = gamesT(locale);
  const c = useThemeColors();
  const [session, setSession] = useState(0);
  const q = useQuery({ queryKey: ['lexo-game', 'hat', session, gameSourceParam() ?? 'system'], queryFn: () => lexoGamesApi.pool(20), staleTime: Infinity, gcTime: 0 });
  const words = useMemo(() => (q.data ?? []).filter((w) => playable(w.word, 3, 10)).slice(0, ROUNDS), [q.data]);
  const keys = useMemo(() => keyboardFor((q.data ?? []).filter((w) => playable(w.word, 3, 10)).map((w) => w.word), q.data?.[0]?.lang), [q.data]);
  const [idx, setIdx] = useState(0);
  const [guessed, setGuessed] = useState<string[]>([]);
  const [solved, setSolved] = useState(0);

  const cur = words[idx];
  const word = cur ? lowerL(cur.word, cur.lang) : '';
  const misses = guessed.filter((l) => !word.includes(l)).length;
  const complete = !!cur && word.split('').every((l) => guessed.includes(l));
  const dead = misses >= LIVES;
  const over = words.length > 0 && idx >= words.length;

  const guess = (l: string) => { if (!cur || complete || dead || guessed.includes(l)) return; setGuessed((x) => [...x, l]); };
  const next = () => { if (complete) setSolved((n) => n + 1); setIdx((i) => i + 1); setGuessed([]); };
  const again = () => { setIdx(0); setGuessed([]); setSolved(0); setSession((s) => s + 1); };

  return (
    <GameFrame g={g} emoji="🎩" title={g.hatName} loading={q.isLoading} error={q.isError} empty={!q.isLoading && words.length < 2}>
      {!over && cur ? (
        <View style={{ gap: spacing.md }}>
          <PromptCard>
            <Text style={{ fontSize: 11, fontWeight: '700', color: c.textMuted, letterSpacing: 1 }}>{g.round} {idx + 1}/{words.length}</Text>
            <AnimatedMascot who="lexa" pose={complete ? 'mutlu' : dead ? 'saskin' : 'dusunuyor'} size={84} anim={complete ? 'bounce' : dead ? 'shake' : 'idle'} trigger={`${idx}-${complete}-${dead}`} />
            <Text style={{ color: c.textSecondary, fontSize: 13, textAlign: 'center', marginTop: 4 }}>💡 {g.hatHint}: <Text style={{ fontWeight: '700', color: c.text }}>{cur.definition}</Text></Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 6, marginTop: spacing.md }}>
              {word.split('').map((l, i) => (
                <View key={i} style={{ width: 32, height: 40, borderRadius: 8, borderBottomWidth: 4, borderBottomColor: '#F472B6', backgroundColor: '#FDF2F8', alignItems: 'center', justifyContent: 'center' }}>
                  <Text style={{ fontSize: 18, fontWeight: '800', color: '#111827', textTransform: 'uppercase' }}>{guessed.includes(l) || dead ? upperL(l, cur.lang) : ''}</Text>
                </View>
              ))}
            </View>
            <Text style={{ fontSize: 16, marginTop: spacing.sm, letterSpacing: 3 }}>{'⭐'.repeat(LIVES - misses)}{'·'.repeat(misses)}</Text>
          </PromptCard>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 6 }}>
            {keys.map((l) => {
              const used = guessed.includes(l);
              const hit = used && word.includes(l);
              return (
                <Pressable key={l} disabled={used || complete || dead} onPress={() => guess(l)}
                  style={{ width: 38, height: 42, borderRadius: 8, alignItems: 'center', justifyContent: 'center', borderWidth: 1,
                    backgroundColor: used ? (hit ? '#22C55E' : c.border) : c.surface, borderColor: used ? 'transparent' : c.border }}>
                  <Text style={{ fontWeight: '800', textTransform: 'uppercase', color: used ? (hit ? '#FFFFFF' : c.textMuted) : c.text }}>{upperL(l, cur.lang)}</Text>
                </Pressable>
              );
            })}
          </View>
          {(complete || dead) ? (
            <View style={{ gap: spacing.sm }}>
              <Text style={{ textAlign: 'center', fontWeight: '700', color: complete ? '#3B6D11' : '#DC2626' }}>{complete ? g.correct : `${g.wordWas}: ${word}`}</Text>
              <BigButton label={idx + 1 >= words.length ? g.finish : g.next} color="#BE185D" onPress={next} />
            </View>
          ) : null}
        </View>
      ) : (
        <ResultCard g={g} emoji="🎩" title={g.hatDone} lines={[g.score.replace('{c}', String(solved)).replace('{t}', String(words.length))]} color="#BE185D" onAgain={again} game="hat" score={solved} total={words.length} />
      )}
    </GameFrame>
  );
}

export default withSource(HatScreen);
