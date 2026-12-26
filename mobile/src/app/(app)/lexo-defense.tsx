// src/app/(app)/lexo-defense.tsx — "Kule Savunma" (E4, 26 Aralık 2026). Web: web/src/app/(app)/lexo-games/defense/page.tsx
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { useLocale } from '@/i18n';
import { defenseFill, defenseT } from '@/i18n/defenseStrings';
import { useThemeColors } from '@/hooks/useThemeColors';
import { radius, spacing } from '@/constants/theme';
import { gamesT, lexoGamesApi, shuffle, type PoolWord } from '@/api/lexoGames';
import { GameFrame, ResultCard, BigButton, PromptCard } from '@/components/lexo/GameFrame';
import { LexoLexaMascot } from '@/components/LexoLexaMascot';
import { withSource } from '@/components/lexo/SourcePicker';
import { gameSourceParam } from '@/store/gameSource';
import { LIVES, SLOTS, TICK, WAVES, build, buildSlot, isLost, isWon, newDefense, step, wavesCleared, type Defense, type TowerKind } from '@/lib/towerDefense';

const COLOR = '#166534';
const ICON: Record<TowerKind, string> = { archer: '🏹', ice: '❄️' };
const FIELD_H = 130;

function question(words: PoolWord[], n: number) {
  const word = words[n % words.length];
  const others = shuffle(words.map((w) => w.definition).filter((d) => d !== word.definition)).slice(0, 3);
  return { word, options: shuffle([word.definition, ...others]) };
}

function DefenseScreen() {
  const { locale } = useLocale();
  const g = gamesT(locale);
  const t = defenseT(locale);
  const c = useThemeColors();
  const [session, setSession] = useState(0);
  const q = useQuery({ queryKey: ['lexo-game', 'defense', session, gameSourceParam() ?? 'system'], queryFn: () => lexoGamesApi.pool(30), staleTime: Infinity, gcTime: 0 });
  const words = useMemo(() => shuffle(q.data ?? []), [q.data]);
  const [game, setGame] = useState<Defense | null>(null);
  const [kind, setKind] = useState<TowerKind>('archer');
  const [asked, setAsked] = useState(0);
  const [missed, setMissed] = useState<PoolWord | null>(null);
  const [focused, setFocused] = useState(true);
  const over = game !== null && (isWon(game) || isLost(game));
  const running = game !== null && !over && focused;
  const current = useMemo(() => (words.length >= 4 ? question(words, asked) : null), [words, asked]);

  // Sekme düzeninde ekran açık kalır; başka yere geçilince oyun durur.
  useFocusEffect(useCallback(() => { setFocused(true); return () => setFocused(false); }, []));
  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setGame((d) => (d ? step(d) : d)), TICK * 1000);
    return () => clearInterval(id);
  }, [running]);
  // Yanlışta doğru anlam kısa süre gösterilir, sonra yeni soru gelir.
  useEffect(() => {
    if (!missed) return;
    const id = setTimeout(() => { setMissed(null); setAsked((n) => n + 1); }, 2000);
    return () => clearTimeout(id);
  }, [missed]);

  const start = () => { setGame(newDefense()); setAsked(0); setMissed(null); };
  const answer = (option: string) => {
    if (!current || missed) return;
    if (option !== current.word.definition) { setMissed(current.word); return; }
    setGame((d) => (d ? build(d, kind) : d));
    setAsked((n) => n + 1);
  };
  const again = () => { setGame(null); setSession((s) => s + 1); };

  return (
    <GameFrame g={g} emoji="🏰" title={g.defenseName} loading={q.isLoading} error={q.isError} empty={!q.isLoading && words.length < 4}>
      {!game ? (
        <PromptCard>
          <Text style={{ fontSize: 56 }}>🏰</Text>
          <Text style={{ color: c.textMuted, marginVertical: spacing.sm, textAlign: 'center' }}>{g.defenseDesc}</Text>
          <BigButton label={`${g.start} ▶`} color={COLOR} onPress={start} style={{ alignSelf: 'stretch' }} />
        </PromptCard>
      ) : over ? (
        <ResultCard g={g} emoji={isWon(game) ? '🏆' : '🏚️'} title={isWon(game) ? t.won : t.lost} lines={[defenseFill(t.summary, { n: game.kills })]} color={COLOR} onAgain={again} game="defense" score={wavesCleared(game)} total={WAVES} />
      ) : (
        <View style={{ gap: spacing.md }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Text style={{ color: c.text, fontWeight: '800' }}>{defenseFill(t.wave, { n: game.wave, total: WAVES })}</Text>
            <Text>{'❤️'.repeat(game.lives)}{'🖤'.repeat(LIVES - game.lives)}</Text>
          </View>
          {/* Saha her dilde soldan sağa akar. */}
          <View style={{ height: FIELD_H, borderRadius: radius.lg, backgroundColor: '#14532D', overflow: 'hidden', direction: 'ltr' }}>
            <View style={{ position: 'absolute', left: 0, right: 0, top: 76, height: 30, backgroundColor: '#A16207' }} />
            {SLOTS.map((slot, i) => {
              const tower = game.towers[i];
              return (
                <View key={slot} style={{ position: 'absolute', left: `${slot * 86}%`, top: 14, width: 40, height: 56, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center', borderWidth: game.shots.includes(i) ? 2 : 1, borderColor: game.shots.includes(i) ? '#FDE047' : 'rgba(255,255,255,0.3)', borderStyle: tower ? 'solid' : 'dashed' }}>
                  {tower ? <><Text style={{ fontSize: 22 }}>{ICON[tower.kind]}</Text><Text style={{ color: '#FDE047', fontSize: 9 }}>{'★'.repeat(tower.level)}</Text></> : null}
                </View>
              );
            })}
            {game.foes.map((f) => (
              <View key={f.key} style={{ position: 'absolute', left: `${f.pos * 86}%`, top: f.boss ? 72 : 78, alignItems: 'center' }}>
                <Text style={{ fontSize: f.boss ? 30 : 20 }}>{f.boss ? '👹' : f.slow > 0 ? '🥶' : '👾'}</Text>
                <View style={{ width: 26, height: 3, backgroundColor: '#450A0A' }}>
                  <View style={{ width: `${Math.max(0, (100 * f.hp) / f.max)}%`, height: 3, backgroundColor: '#F87171' }} />
                </View>
              </View>
            ))}
            <View style={{ position: 'absolute', right: 0, top: 58, alignItems: 'center' }}>
              <LexoLexaMascot who="lexa" pose="mutlu" size={28} />
              <Text style={{ fontSize: 28 }}>🏰</Text>
            </View>
          </View>
          <View style={{ flexDirection: 'row', gap: spacing.sm }}>
            {(['archer', 'ice'] as TowerKind[]).map((k) => (
              <Pressable key={k} accessibilityRole="button" accessibilityState={{ selected: kind === k }} onPress={() => setKind(k)}
                style={{ flex: 1, paddingVertical: 8, borderRadius: radius.full, borderWidth: 1.5, alignItems: 'center', borderColor: kind === k ? COLOR : c.border, backgroundColor: kind === k ? COLOR : c.surface }}>
                <Text style={{ color: kind === k ? '#FFFFFF' : c.text, fontWeight: '800' }}>{ICON[k]} {t[k]}</Text>
              </Pressable>
            ))}
          </View>
          {current ? (
            <View style={{ gap: spacing.sm }}>
              <Text style={{ color: c.textMuted, fontSize: 12, textAlign: 'center' }}>{buildSlot(game) < 0 ? t.full : t.ask}</Text>
              <Text style={{ color: c.text, fontSize: 22, fontWeight: '800', textAlign: 'center' }}>{current.word.word}</Text>
              {missed ? (
                <Text style={{ color: c.danger, fontWeight: '800', textAlign: 'center' }}>{defenseFill(t.wrong, { word: missed.word, meaning: missed.definition })}</Text>
              ) : current.options.map((option) => (
                <Pressable key={option} accessibilityRole="button" onPress={() => answer(option)}
                  style={{ padding: 12, borderRadius: radius.lg, borderWidth: 2, borderColor: c.border, backgroundColor: c.surface, alignItems: 'center' }}>
                  <Text style={{ color: c.text, fontWeight: '700', textAlign: 'center' }}>{option}</Text>
                </Pressable>
              ))}
            </View>
          ) : null}
        </View>
      )}
    </GameFrame>
  );
}

export default withSource(DefenseScreen);
