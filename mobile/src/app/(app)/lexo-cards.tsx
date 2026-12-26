// src/app/(app)/lexo-cards.tsx — "Kelime Destesi Savaşı" (E1, 26 Aralık 2026). Web: web/src/app/(app)/lexo-games/cards/page.tsx
import React, { useEffect, useMemo, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useQuery } from '@tanstack/react-query';
import { useLocale } from '@/i18n';
import { cardFill, cardT } from '@/i18n/cardBattleStrings';
import { useThemeColors } from '@/hooks/useThemeColors';
import { radius, spacing } from '@/constants/theme';
import { gamesT, lexoGamesApi } from '@/api/lexoGames';
import { GameFrame, ResultCard, BigButton, PromptCard } from '@/components/lexo/GameFrame';
import { Card } from '@/components/ui/Card';
import { withSource } from '@/components/lexo/SourcePicker';
import { gameSourceParam } from '@/store/gameSource';
import { HERO_HP, MAX_STARS, answerCard, cardPower, cardPrompt, foeEmoji, foeHit, newBattle, pickCard, type Battle, type CardKind } from '@/lib/cardBattle';

const COLOR = '#9F1239';
const STORE = 'lexis_cards_stage';
const LOOK: Record<CardKind, { emoji: string; color: string }> = {
  attack: { emoji: '⚔️', color: '#B91C1C' }, strong: { emoji: '🔥', color: '#C2410C' },
  shield: { emoji: '🛡️', color: '#1D4ED8' }, heal: { emoji: '💚', color: '#047857' },
};

function Bar({ label, value, max, color }: { label: string; value: number; max: number; color: string }) {
  const c = useThemeColors();
  return (
    <View style={{ alignSelf: 'stretch', gap: 3 }}>
      <Text style={{ color: c.text, fontWeight: '800', fontSize: 12 }}>{label} · {value}/{max}</Text>
      <View style={{ height: 10, borderRadius: radius.full, backgroundColor: c.border, overflow: 'hidden' }}>
        <View style={{ width: `${(100 * value) / max}%`, height: 10, backgroundColor: color }} />
      </View>
    </View>
  );
}

function CardsScreen() {
  const { locale } = useLocale();
  const g = gamesT(locale);
  const t = cardT(locale);
  const c = useThemeColors();
  const [session, setSession] = useState(0);
  const [stage, setStage] = useState(1);
  const [battle, setBattle] = useState<Battle | null>(null);
  const q = useQuery({ queryKey: ['lexo-game', 'cards', session, gameSourceParam() ?? 'system'], queryFn: () => lexoGamesApi.pool(30), staleTime: Infinity, gcTime: 0 });
  const words = useMemo(() => q.data ?? [], [q.data]);
  useEffect(() => {
    AsyncStorage.getItem(STORE).then((v) => setStage(Math.max(1, Number(v) || 1))).catch(() => {});
  }, []);

  const answer = (option: string) => {
    if (!battle) return;
    const next = answerCard(battle, option);
    setBattle(next);
    // Galibiyet bir sonraki canavarı açar.
    if (next.foe <= 0) AsyncStorage.setItem(STORE, String(next.stage + 1)).catch(() => {});
  };
  const again = () => {
    if (battle && battle.foe <= 0) setStage(battle.stage + 1);
    setBattle(null);
    setSession((s) => s + 1);
  };

  const over = battle !== null && (battle.foe <= 0 || battle.hp <= 0);
  const last = battle?.last;
  const card = battle && battle.picked !== null ? battle.hand[battle.picked] : null;
  const effect = !last ? '' : !last.ok ? cardFill(t.fizzle, { word: last.word, meaning: last.meaning })
    : cardFill(last.kind === 'shield' ? t.blocked : last.kind === 'heal' ? t.healed : t.dealt, { n: last.value });

  return (
    <GameFrame g={g} emoji="🃏" title={g.cardsName} loading={q.isLoading} error={q.isError} empty={!q.isLoading && words.length < 4}>
      {!battle ? (
        <PromptCard>
          <Text style={{ fontSize: 64 }}>{foeEmoji(stage)}</Text>
          <Text style={{ fontSize: 18, fontWeight: '800', color: c.text }}>{cardFill(t.foe, { n: stage })}</Text>
          <Text style={{ color: c.textMuted, marginVertical: spacing.sm, textAlign: 'center' }}>{g.cardsDesc}</Text>
          <BigButton label={`${g.start} ▶`} color={COLOR} onPress={() => setBattle(newBattle(words, stage))} style={{ alignSelf: 'stretch' }} />
        </PromptCard>
      ) : over ? (
        <ResultCard g={g} emoji={battle.foe <= 0 ? '🏆' : foeEmoji(battle.stage)} title={battle.foe <= 0 ? t.won : t.lost} lines={[cardFill(t.turns, { n: battle.right, turns: battle.turn })]} color={COLOR} onAgain={again} game="cards" score={Math.min(battle.right, 20)} total={Math.min(battle.turn, 20)} />
      ) : (
        <View style={{ gap: spacing.md }}>
          <Card style={{ alignItems: 'center', gap: spacing.sm }}>
            <Text style={{ fontSize: 56 }}>{foeEmoji(battle.stage)}</Text>
            <Bar label={cardFill(t.foe, { n: battle.stage })} value={battle.foe} max={battle.foeMax} color="#DC2626" />
            <Bar label={t.you} value={battle.hp} max={HERO_HP} color="#10B981" />
            <Text style={{ color: c.textMuted, fontSize: 12 }}>{cardFill(t.intent, { n: foeHit(battle) })}</Text>
          </Card>
          {last ? (
            <Text style={{ color: last.ok ? '#10B981' : c.danger, fontWeight: '800', textAlign: 'center' }}>
              {effect}{last.taken > 0 ? `\n${cardFill(t.taken, { n: last.taken })}` : ''}
            </Text>
          ) : null}
          {card ? (
            <Card style={{ gap: spacing.sm }}>
              <Text style={{ color: c.textMuted, fontSize: 12, textAlign: 'center' }}>{LOOK[card.kind].emoji} {t[card.kind]} · {cardPower(battle, card)}</Text>
              <Text style={{ color: c.text, fontSize: 22, fontWeight: '800', textAlign: 'center' }}>{cardPrompt(card)}</Text>
              {battle.options.map((option) => (
                <Pressable key={option} accessibilityRole="button" onPress={() => answer(option)}
                  style={{ padding: 14, borderRadius: radius.lg, borderWidth: 2, borderColor: c.border, backgroundColor: c.surface, alignItems: 'center' }}>
                  <Text style={{ color: c.text, fontWeight: '700', textAlign: 'center' }}>{option}</Text>
                </Pressable>
              ))}
            </Card>
          ) : (
            <View style={{ gap: spacing.sm }}>
              <Text style={{ color: c.textMuted, textAlign: 'center', fontWeight: '700' }}>{t.pick}</Text>
              <View style={{ flexDirection: 'row', gap: spacing.sm }}>
                {battle.hand.map((h, i) => (
                  <Pressable key={h.word.id} accessibilityRole="button" onPress={() => setBattle(pickCard(battle, i))}
                    style={{ flex: 1, minHeight: 150, borderRadius: radius.lg, padding: spacing.sm, backgroundColor: LOOK[h.kind].color, alignItems: 'center', justifyContent: 'space-between' }}>
                    <Text style={{ fontSize: 24 }}>{LOOK[h.kind].emoji}</Text>
                    {/* Güçlü kartta kelime cevaptır; önceden gösterilmez. */}
                    <Text numberOfLines={3} style={{ color: '#FFFFFF', fontWeight: '800', textAlign: 'center' }}>{h.kind === 'strong' ? '❓' : h.word.word}</Text>
                    <Text style={{ color: '#FFFFFF', fontSize: 11, textAlign: 'center' }}>{t[h.kind]} {cardPower(battle, h)}{'\n'}{'⭐'.repeat(Math.min(MAX_STARS, battle.stars[h.word.id] ?? 0))}</Text>
                  </Pressable>
                ))}
              </View>
            </View>
          )}
        </View>
      )}
    </GameFrame>
  );
}

export default withSource(CardsScreen);
