// src/app/(app)/lexo-tabu.tsx — "Anlat Bakalım" (B5, 26 Aralık 2026): tek telefonda takımlı Tabu. Web: web/src/app/(app)/lexo-games/tabu/page.tsx
import React, { useEffect, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { useLocale } from '@/i18n';
import { tabuT } from '@/i18n/tabuStrings';
import { useThemeColors } from '@/hooks/useThemeColors';
import { radius, spacing } from '@/constants/theme';
import { gamesT, lexoGamesApi } from '@/api/lexoGames';
import { GameFrame, ResultCard, BigButton, PromptCard } from '@/components/lexo/GameFrame';

const COLOR = '#9D174D';
const PASS_LIMIT = 3;
type Phase = 'setup' | 'ready' | 'play' | 'turnEnd' | 'done';

export default function TabuScreen() {
  const { locale } = useLocale();
  const g = gamesT(locale);
  const t = tabuT(locale);
  const c = useThemeColors();
  const [phase, setPhase] = useState<Phase>('setup');
  const [teams, setTeams] = useState(2);
  const [seconds, setSeconds] = useState(60);
  const [turns, setTurns] = useState(2);
  const [level, setLevel] = useState('beginner');
  const [session, setSession] = useState(0);
  const [turn, setTurn] = useState(0);
  const [card, setCard] = useState(0);
  const [scores, setScores] = useState<number[]>([]);
  const [turnScore, setTurnScore] = useState(0);
  const [passes, setPasses] = useState(0);
  const [left, setLeft] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [shown, setShown] = useState(false);
  const q = useQuery({ queryKey: ['lexo-game', 'tabu', level, session], queryFn: () => lexoGamesApi.tabu(level), enabled: phase !== 'setup', staleTime: Infinity, gcTime: 0 });
  const cards = q.data?.cards ?? [];
  const cur = cards.length ? cards[card % cards.length] : undefined;
  const team = turn % teams;

  useEffect(() => {
    if (phase !== 'play') return;
    const id = setTimeout(() => {
      if (left <= 1) { setLeft(0); setPhase('turnEnd'); }
      else setLeft(left - 1);
    }, 1000);
    return () => clearTimeout(id);
  }, [phase, left]);

  const begin = () => { setTurn(0); setCard(0); setCorrect(0); setScores(Array(teams).fill(0)); setSession((s) => s + 1); setPhase('ready'); };
  const startTurn = () => { setTurnScore(0); setPasses(0); setShown(false); setLeft(seconds); setPhase('play'); };
  const answer = (delta: number) => {
    setTurnScore((s) => s + delta);
    setScores((all) => all.map((v, i) => (i === team ? v + delta : v)));
    if (delta > 0) setCorrect((n) => n + 1);
    setCard((n) => n + 1);
    setShown(false);
  };
  const skip = () => { setPasses((n) => n + 1); setCard((n) => n + 1); setShown(false); };
  const endTurn = () => {
    if (turn + 1 >= teams * turns) { setPhase('done'); return; }
    setTurn(turn + 1); setCard((n) => n + 1); setPhase('ready');
  };

  const top = scores.reduce((a, b) => Math.max(a, b), -999);
  const winners = scores.filter((v) => v === top).length;
  const winner = scores.indexOf(top);
  const scoreLines = scores.map((v, i) => `${t.team} ${i + 1}: ${v}`);

  const chips = (label: string, value: string | number, options: [string | number, string][], set: (v: never) => void) => (
    <View style={{ gap: 6 }}>
      <Text style={{ color: c.textMuted, fontSize: 11, fontWeight: '800' }}>{label}</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
        {options.map(([v, text]) => (
          <Pressable key={String(v)} accessibilityRole="button" accessibilityState={{ selected: v === value }} onPress={() => set(v as never)}
            style={{ paddingVertical: 8, paddingHorizontal: 14, borderRadius: radius.full, borderWidth: 1.5, borderColor: v === value ? COLOR : c.border, backgroundColor: v === value ? COLOR : c.surface }}>
            <Text style={{ color: v === value ? '#FFFFFF' : c.text, fontWeight: '700' }}>{text}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );

  return (
    <GameFrame g={g} emoji="🤐" title={g.tabuName} noSource loading={phase !== 'setup' && q.isLoading} error={q.isError} empty={phase !== 'setup' && !q.isLoading && !q.isError && cards.length < 5} emptyText={g.empty}>
      {phase === 'setup' ? (
        <View style={{ gap: spacing.md }}>
          <Text style={{ color: c.textMuted }}>{t.intro}</Text>
          {chips(t.teams, teams, [[2, '2'], [3, '3'], [4, '4']], setTeams as (v: never) => void)}
          {chips(t.seconds, seconds, [[60, '60'], [90, '90'], [120, '120']], setSeconds as (v: never) => void)}
          {chips(t.turns, turns, [[1, '1'], [2, '2'], [3, '3']], setTurns as (v: never) => void)}
          {chips(t.level, level, [['beginner', t.levelA], ['intermediate', t.levelB], ['advanced', t.levelC]], setLevel as (v: never) => void)}
          <BigButton label={t.start} color={COLOR} onPress={begin} />
        </View>
      ) : phase === 'ready' ? (
        <View style={{ gap: spacing.md }}>
          <PromptCard>
            <Text style={{ color: c.text, fontSize: 22, fontWeight: '800', textAlign: 'center' }}>{t.passTo.replace('{n}', String(team + 1))}</Text>
            {scoreLines.map((l) => <Text key={l} style={{ color: c.textMuted, marginTop: 4 }}>{l}</Text>)}
          </PromptCard>
          <BigButton label={t.ready} color={COLOR} onPress={startTurn} />
        </View>
      ) : phase === 'play' && cur ? (
        <View style={{ gap: spacing.md }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Text style={{ color: c.text, fontWeight: '800' }}>{t.team} {team + 1}: {turnScore}</Text>
            <Text style={{ color: left <= 10 ? '#DC2626' : c.text, fontWeight: '800', fontSize: 18 }}>⏱ {left}</Text>
          </View>
          <PromptCard>
            <Text style={{ color: c.textMuted, fontSize: 12 }}>{t.explain}</Text>
            <Text style={{ color: c.text, fontSize: 30, fontWeight: '800', textAlign: 'center', marginVertical: spacing.sm }}>{cur.word}</Text>
            <Pressable onPress={() => setShown((v) => !v)} accessibilityRole="button">
              <Text style={{ color: c.textMuted, textAlign: 'center' }}>{shown ? cur.meaning : `👁 ${t.meaning}`}</Text>
            </Pressable>
            <Text style={{ color: '#DC2626', fontSize: 11, fontWeight: '800', marginTop: spacing.md }}>🚫 {t.forbidden}</Text>
            {cur.forbidden.map((w) => <Text key={w} style={{ color: c.text, fontSize: 18, fontWeight: '700', marginTop: 4 }}>{w}</Text>)}
          </PromptCard>
          <BigButton label={`✓ ${t.correct}`} color="#15803D" onPress={() => answer(1)} />
          <BigButton label={`✗ ${t.taboo}`} color="#DC2626" onPress={() => answer(-1)} />
          <BigButton label={`⏭ ${t.pass} (${PASS_LIMIT - passes})`} color="#64748B" disabled={passes >= PASS_LIMIT} onPress={skip} />
        </View>
      ) : phase === 'turnEnd' ? (
        <View style={{ gap: spacing.md }}>
          <PromptCard>
            <Text style={{ color: c.text, fontSize: 20, fontWeight: '800' }}>⏰ {t.turnOver}</Text>
            <Text style={{ color: c.textMuted, marginTop: 6 }}>{t.points.replace('{n}', String(turnScore))}</Text>
          </PromptCard>
          <BigButton label={t.next} color={COLOR} onPress={endTurn} />
        </View>
      ) : phase === 'done' ? (
        <ResultCard g={g} emoji="🏆" title={winners > 1 ? t.draw : t.winner.replace('{n}', String(winner + 1))} lines={scoreLines} color={COLOR} onAgain={() => setPhase('setup')} game="tabu" score={correct} total={Math.max(card, correct, 1)} />
      ) : null}
    </GameFrame>
  );
}
