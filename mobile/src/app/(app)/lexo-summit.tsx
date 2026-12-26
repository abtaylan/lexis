// src/app/(app)/lexo-summit.tsx — "Zirve Yarışı" (C3, 26 Aralık 2026). Web: web/src/app/(app)/lexo-games/summit/page.tsx
import React, { useEffect, useRef, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useQuery } from '@tanstack/react-query';
import { useLocale } from '@/i18n';
import { summitT } from '@/i18n/summitStrings';
import { useThemeColors } from '@/hooks/useThemeColors';
import { radius, spacing } from '@/constants/theme';
import { gamesT, lexoGamesApi } from '@/api/lexoGames';
import { GameFrame, BigButton, PromptCard, RewardLine } from '@/components/lexo/GameFrame';
import { Card } from '@/components/ui/Card';

const COLOR = '#4338CA';
const LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
const STEPS = 5;
const TOP = LEVELS.length * STEPS;
const STORE = 'lexis_summit'; // { [öğrenilen dil]: basamak }
const peakOf = (h: number) => Math.min(LEVELS.length - 1, Math.floor(h / STEPS));

async function readAll(): Promise<Record<string, number>> {
  try { return JSON.parse((await AsyncStorage.getItem(STORE)) ?? '{}') as Record<string, number>; } catch { return {}; }
}
async function writeHeight(lang: string, value: number) {
  try { await AsyncStorage.setItem(STORE, JSON.stringify({ ...(await readAll()), [lang]: value })); } catch { /* depolama kapalı */ }
}

export default function SummitScreen() {
  const { locale } = useLocale();
  const g = gamesT(locale);
  const t = summitT(locale);
  const c = useThemeColors();
  const [height, setHeight] = useState<number | null>(null);
  const [batch, setBatch] = useState(0);
  const [index, setIndex] = useState(0);
  const [chosen, setChosen] = useState<string | null>(null);
  const [tally, setTally] = useState({ right: 0, asked: 0 });
  // Bir zirveye varılınca o bölümün skoru burada tutulur (XP bildirimi için).
  const [summit, setSummit] = useState<{ peak: number; right: number; asked: number } | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const peak = height === null ? 0 : peakOf(height);
  const q = useQuery({ queryKey: ['lexo-game', 'summit', peak, batch], queryFn: () => lexoGamesApi.summit(peak), staleTime: Infinity, gcTime: 0 });
  const lang = q.data?.lang;
  const rounds = q.data?.rounds ?? [];
  const round = rounds[index];
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);

  const save = (value: number) => {
    setHeight(value);
    if (lang) void writeHeight(lang, value);
  };
  const answer = (option: string) => {
    if (chosen !== null || !round || height === null) return;
    setChosen(option);
    const right = option === round.answer;
    const next = right ? height + 1 : Math.max(peakOf(height) * STEPS, height - 2);
    const count = { right: tally.right + (right ? 1 : 0), asked: tally.asked + 1 };
    timer.current = setTimeout(() => {
      setChosen(null);
      if (right && next % STEPS === 0) {
        setSummit({ peak: next / STEPS - 1, ...count });
        setTally({ right: 0, asked: 0 });
        setIndex(0);
        setBatch((b) => b + 1);
      } else {
        setTally(count);
        if (index + 1 < rounds.length) setIndex(index + 1);
        else { setIndex(0); setBatch((b) => b + 1); }
      }
      save(next);
    }, right ? 600 : 1400);
  };
  const restart = () => { setSummit(null); setTally({ right: 0, asked: 0 }); setIndex(0); setBatch((b) => b + 1); save(0); };
  const done = height !== null && height >= TOP;

  useEffect(() => {
    if (!lang) return;
    let alive = true;
    void readAll().then((all) => { if (alive) setHeight(all[lang] ?? 0); });
    return () => { alive = false; };
  }, [lang]);

  return (
    <GameFrame g={g} emoji="🏔️" title={g.summitName} noSource loading={q.isLoading || (!!lang && height === null)} error={q.isError} empty={!q.isLoading && !q.isError && rounds.length === 0} emptyText={g.empty}>
      {height !== null ? (
        <View style={{ gap: spacing.md }}>
          <Card style={{ gap: 4 }}>
            {LEVELS.map((level, i) => ({ level, i })).reverse().map(({ level, i }) => (
              <View key={level} style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <Text style={{ width: 28, color: height >= (i + 1) * STEPS ? COLOR : c.textMuted, fontWeight: '800', fontSize: 12 }}>{level}</Text>
                {Array.from({ length: STEPS }, (_, step) => {
                  const spot = i * STEPS + step + 1;
                  return (
                    <View key={step} style={{ flex: 1, height: 18, borderRadius: 4, alignItems: 'center', justifyContent: 'center', backgroundColor: spot <= height ? COLOR : c.border }}>
                      {spot === height ? <Text style={{ fontSize: 13 }}>🧗</Text> : null}
                    </View>
                  );
                })}
                <Text style={{ fontSize: 13, opacity: height >= (i + 1) * STEPS ? 1 : 0.25 }}>🚩</Text>
              </View>
            ))}
          </Card>

          {summit || done ? (
            <Card style={{ alignItems: 'center', gap: spacing.sm }}>
              <Text style={{ fontSize: 48 }}>{done ? '🏆' : '🚩'}</Text>
              <Text style={{ color: c.text, fontSize: 20, fontWeight: '800', textAlign: 'center' }}>{done ? g.summitDone : t.reached.replace('{level}', LEVELS[summit!.peak])}</Text>
              {done ? <Text style={{ color: c.textMuted }}>{t.top}</Text> : null}
              {summit ? <RewardLine key={summit.peak} g={g} game="summit" score={summit.right} total={summit.asked} /> : null}
              <BigButton label={done ? t.restart : t.next} color={COLOR} onPress={done ? restart : () => setSummit(null)} style={{ alignSelf: 'stretch' }} />
            </Card>
          ) : round ? (
            <>
              <PromptCard>
                <Text style={{ color: c.textMuted, fontSize: 12 }}>{LEVELS[peak]} · {round.reverse ? t.reverse : t.question}</Text>
                <Text style={{ color: c.text, fontSize: 26, fontWeight: '800', textAlign: 'center', marginTop: spacing.sm }}>{round.prompt}</Text>
              </PromptCard>
              {round.options.map((option) => {
                const show = chosen !== null && (option === round.answer || option === chosen);
                return (
                  <Pressable key={option} onPress={() => answer(option)} style={{ padding: 14, borderRadius: radius.lg, borderWidth: 2, alignItems: 'center', backgroundColor: c.surface, borderColor: show ? (option === round.answer ? '#10B981' : c.danger) : c.border }}>
                    <Text style={{ color: c.text, fontWeight: '700', textAlign: 'center' }}>{option}</Text>
                  </Pressable>
                );
              })}
              <Text style={{ color: c.textMuted, fontSize: 12, textAlign: 'center' }}>{t.intro}</Text>
            </>
          ) : null}
        </View>
      ) : null}
    </GameFrame>
  );
}
