// src/app/(app)/lexo-spell.tsx — "Yazım Ustası": anlamı oku, kelimeyi doğru yaz (ipucu harf açar).
import React, { useMemo, useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { useLocale } from '@/i18n';
import { useThemeColors } from '@/hooks/useThemeColors';
import { radius, spacing } from '@/constants/theme';
import { gamesT, lexoGamesApi } from '@/api/lexoGames';
import { GameFrame, ResultCard, BigButton, PromptCard } from '@/components/lexo/GameFrame';
import { AnimatedMascot } from '@/components/lexo/AnimatedMascot';
import { withSource } from '@/components/lexo/SourcePicker';
import { gameSourceParam } from '@/store/gameSource';
import { lowerL, upperL, playable } from '@/lib/gameText';

const ROUNDS = 5;

function SpellScreen() {
  const { locale } = useLocale();
  const g = gamesT(locale);
  const c = useThemeColors();
  const [session, setSession] = useState(0);
  const q = useQuery({ queryKey: ['lexo-game', 'spell', session, gameSourceParam() ?? 'system'], queryFn: () => lexoGamesApi.pool(14), staleTime: Infinity, gcTime: 0 });
  const words = useMemo(() => (q.data ?? []).filter((w) => playable(w.word, 2, gameSourceParam() ? 24 : 12, !!gameSourceParam())).slice(0, ROUNDS), [q.data]);
  const [idx, setIdx] = useState(0);
  const [text, setText] = useState('');
  const [hints, setHints] = useState(0);
  const [wrong, setWrong] = useState(0);
  const [state, setState] = useState<'idle' | 'ok' | 'fail'>('idle');
  const [score, setScore] = useState(0);
  const [hintTotal, setHintTotal] = useState(0);
  const [tick, setTick] = useState(0);

  const cur = words[idx];
  const word = cur ? lowerL(cur.word, cur.lang) : '';
  const over = words.length > 0 && idx >= words.length;
  const pattern = word.split('').map((ch, i) => (ch === ' ' ? '·' : i < hints || state !== 'idle' ? upperL(ch, cur?.lang) : '_')).join(' ');

  const check = () => {
    if (!cur || state !== 'idle' || !text.trim()) return;
    if (lowerL(text.trim(), cur.lang) === word) { setState('ok'); setScore((s) => s + 1); return; }
    const w = wrong + 1; setWrong(w); setTick((t) => t + 1);
    if (w >= 3) setState('fail');
  };
  const hint = () => { if (state === 'idle' && hints < word.length - 1) { setHints((h) => h + 1); setHintTotal((h) => h + 1); } };
  const next = () => { setIdx((i) => i + 1); setText(''); setHints(0); setWrong(0); setState('idle'); };
  const again = () => { setIdx(0); setText(''); setHints(0); setWrong(0); setState('idle'); setScore(0); setHintTotal(0); setSession((s) => s + 1); };

  return (
    <GameFrame g={g} emoji="⌨️" title={g.spellName} loading={q.isLoading} error={q.isError} empty={!q.isLoading && words.length < 3}>
      {!over && cur ? (
        <View style={{ gap: spacing.md }}>
          <PromptCard>
            <Text style={{ fontSize: 11, fontWeight: '700', color: c.textMuted, letterSpacing: 1 }}>{g.round} {idx + 1}/{words.length}</Text>
            <AnimatedMascot who="lexa" pose={state === 'ok' ? 'mutlu' : state === 'fail' || wrong > 0 ? 'saskin' : 'dusunuyor'} size={80}
              anim={state === 'ok' ? 'bounce' : state === 'fail' || wrong > 0 ? 'shake' : 'idle'} trigger={`${idx}-${wrong}-${state}`} />
            <Text style={{ fontSize: 16, fontWeight: '600', color: c.text, textAlign: 'center', marginTop: 4 }}>“{cur.definition}”</Text>
            <Text style={{ fontSize: 11, color: c.textMuted, marginTop: 4 }}>{word.length} {g.lettersCount}{cur.type ? ` · ${cur.type}` : ''}</Text>
            <Text style={{ fontSize: 24, fontWeight: '800', letterSpacing: 6, color: '#4D7C0F', marginTop: spacing.sm, textTransform: 'uppercase' }}>{pattern}</Text>
          </PromptCard>
          {state === 'idle' ? (
            <View style={{ gap: spacing.sm }}>
              <TextInput value={text} onChangeText={setText} onSubmitEditing={check} placeholder={g.typeIt} placeholderTextColor={c.textMuted}
                autoCapitalize="none" autoCorrect={false} returnKeyType="done"
                style={{ borderWidth: 1.5, borderColor: wrong > 0 ? '#EF4444' : c.border, borderRadius: radius.lg, paddingHorizontal: spacing.md, paddingVertical: 12, fontSize: 18, fontWeight: '700', color: c.text, backgroundColor: c.surface }} />
              <View style={{ flexDirection: 'row', gap: spacing.sm }}>
                <Pressable onPress={hint} style={{ flex: 1, borderWidth: 1.5, borderColor: c.border, borderRadius: radius.lg, paddingVertical: 12, alignItems: 'center' }}>
                  <Text style={{ color: c.textSecondary, fontWeight: '700' }}>💡 {g.hintBtn}</Text>
                </Pressable>
                <BigButton label={g.check} color="#4D7C0F" onPress={check} style={{ flex: 2, paddingVertical: 12 }} />
              </View>
              {wrong > 0 ? <Text style={{ textAlign: 'center', fontSize: 12, color: '#DC2626' }}>{g.tryAgain} ({wrong}/3)</Text> : null}
            </View>
          ) : (
            <View style={{ gap: spacing.sm }}>
              <Text style={{ textAlign: 'center', fontWeight: '700', color: state === 'ok' ? '#3B6D11' : '#DC2626' }}>{state === 'ok' ? g.correct : `${g.wordWas}: ${word}`}</Text>
              <BigButton label={idx + 1 >= words.length ? g.finish : g.next} color="#4D7C0F" onPress={next} />
            </View>
          )}
        </View>
      ) : (
        <ResultCard g={g} emoji="🏅" title={g.spellDone} lines={[g.score.replace('{c}', String(score)).replace('{t}', String(words.length)), `💡 ${hintTotal} ${g.hintsUsed}`]} color="#4D7C0F" onAgain={again} game="spell" score={score} total={words.length} />
      )}
    </GameFrame>
  );
}

export default withSource(SpellScreen);
