// src/app/(app)/lexo-cloze.tsx — "Cümleyi Tamamla": bölüm metninden cümle, eksik kelimeyi bul.
import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { useLocale } from '@/i18n';
import { useThemeColors } from '@/hooks/useThemeColors';
import { radius, spacing } from '@/constants/theme';
import { gamesT, lexoGamesApi } from '@/api/lexoGames';
import { GameFrame, ResultCard, BigButton, PromptCard } from '@/components/lexo/GameFrame';
import { AnimatedMascot } from '@/components/lexo/AnimatedMascot';
import { gameSourceT } from '@/i18n/gameSourceStrings';
import { withSource } from '@/components/lexo/SourcePicker';
import { gameSourceParam } from '@/store/gameSource';

function ClozeScreen() {
  const { locale } = useLocale();
  const g = gamesT(locale);
  const c = useThemeColors();
  const [session, setSession] = useState(0);
  const q = useQuery({ queryKey: ['lexo-game', 'cloze', session, gameSourceParam() ?? 'system'], queryFn: () => lexoGamesApi.cloze(6), staleTime: Infinity, gcTime: 0 });
  const rounds = q.data ?? [];
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const round = rounds[idx];
  const done = rounds.length > 0 && idx >= rounds.length;
  const answered = picked !== null;
  const ok = answered && picked === round?.answer;

  const choose = (o: string) => { if (answered || !round) return; setPicked(o); if (o === round.answer) setScore((s) => s + 1); };
  const next = () => { setPicked(null); setIdx((i) => i + 1); };
  const again = () => { setIdx(0); setPicked(null); setScore(0); setSession((s) => s + 1); };

  return (
    <GameFrame g={g} emoji="✏️" title={g.clozeName} loading={q.isLoading} error={q.isError} empty={!q.isLoading && rounds.length === 0} emptyText={gameSourceParam() ? gameSourceT(locale).needExample : undefined}>
      {!done && round ? (
        <View style={{ gap: spacing.md }}>
          <PromptCard>
            <Text style={{ fontSize: 11, fontWeight: '700', color: c.textMuted, letterSpacing: 1 }}>{g.round} {idx + 1}/{rounds.length}</Text>
            <AnimatedMascot who="lexa" pose={!answered ? 'dusunuyor' : ok ? 'mutlu' : 'saskin'} size={80} anim={!answered ? 'idle' : ok ? 'bounce' : 'shake'} trigger={`${idx}-${picked}`} />
            <Text style={{ fontSize: 17, lineHeight: 25, fontWeight: '600', color: c.text, textAlign: 'center', marginTop: spacing.sm }}>{answered ? round.full : round.sentence}</Text>
            <Text style={{ fontSize: 11, color: c.textMuted, marginTop: spacing.sm }}>{g.pickWord}</Text>
          </PromptCard>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
            {round.options.map((o) => {
              const right = o === round.answer;
              const bg = answered && right ? '#EAF3DE' : answered && picked === o ? '#FEF2F2' : c.surface;
              const border = answered && right ? '#3B6D11' : answered && picked === o ? '#DC2626' : c.border;
              return (
                <Pressable key={o} disabled={answered} onPress={() => choose(o)}
                  style={{ width: '48.5%', backgroundColor: bg, borderColor: border, borderWidth: 1.5, borderRadius: radius.lg, paddingVertical: 14, alignItems: 'center' }}>
                  <Text style={{ fontSize: 15, fontWeight: '700', color: answered && (right || picked === o) ? '#111827' : c.text }}>{o}</Text>
                </Pressable>
              );
            })}
          </View>
          {answered ? (
            <View style={{ gap: spacing.sm }}>
              <Text style={{ textAlign: 'center', fontSize: 12, color: c.textMuted }}>{round.answer}: {round.definition}</Text>
              <Text style={{ textAlign: 'center', fontWeight: '700', color: ok ? '#3B6D11' : '#DC2626' }}>{ok ? g.correct : g.wrong}</Text>
              <BigButton label={idx + 1 >= rounds.length ? g.finish : g.next} color="#047857" onPress={next} />
            </View>
          ) : null}
        </View>
      ) : (
        <ResultCard g={g} emoji="📝" title={g.clozeDone} lines={[g.score.replace('{c}', String(score)).replace('{t}', String(rounds.length))]} color="#047857" onAgain={again} game="cloze" score={score} total={rounds.length} />
      )}
    </GameFrame>
  );
}

export default withSource(ClozeScreen);
