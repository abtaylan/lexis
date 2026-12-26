// src/app/(app)/lexo-loan.tsx — "Ödünç Kelime Dedektifi" (D4, 26 Aralık 2026). Web: web/src/app/(app)/lexo-games/loan/page.tsx
import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { useLocale } from '@/i18n';
import { loanT } from '@/i18n/loanStrings';
import { langName } from '@/lib/whichLang';
import { useThemeColors } from '@/hooks/useThemeColors';
import { radius, spacing } from '@/constants/theme';
import { gamesT, lexoGamesApi } from '@/api/lexoGames';
import { GameFrame, ResultCard, BigButton, PromptCard } from '@/components/lexo/GameFrame';

const COLOR = '#854D0E';

export default function LoanScreen() {
  const { locale } = useLocale();
  const g = gamesT(locale);
  const t = loanT(locale);
  const c = useThemeColors();
  const [session, setSession] = useState(0);
  const [index, setIndex] = useState(0);
  const [origin, setOrigin] = useState<string | null>(null);
  const [answer, setAnswer] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);
  const q = useQuery({ queryKey: ['lexo-game', 'loan', locale, session], queryFn: () => lexoGamesApi.loan(locale), staleTime: Infinity, gcTime: 0 });
  const rounds = q.data?.rounds ?? [];
  const r = rounds[index];
  const chooseOrigin = (value: string) => {
    if (!r || origin) return;
    setOrigin(value);
    if (value === r.origin) setScore((s) => s + 1);
  };
  const chooseAnswer = (value: string) => {
    if (!r || !origin || answer) return;
    setAnswer(value);
    if (value === r.answer) setScore((s) => s + 1);
  };
  const next = () => {
    if (index + 1 >= rounds.length) { setDone(true); return; }
    setIndex(index + 1); setOrigin(null); setAnswer(null);
  };
  const again = () => { setSession((s) => s + 1); setIndex(0); setOrigin(null); setAnswer(null); setScore(0); setDone(false); };
  const originName = (code: string) => t[code as 'ar'] ?? code;

  const choices = (list: string[], label: (v: string) => string, chosen: string | null, right: string, choose: (v: string) => void) => (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 8 }}>
      {list.map((v) => {
        const tone = !chosen ? null : v === right ? '#16A34A' : v === chosen ? '#DC2626' : null;
        return (
          <Pressable key={v} accessibilityRole="button" disabled={!!chosen} onPress={() => choose(v)}
            style={{ width: '48.5%', minHeight: 52, borderRadius: radius.lg, borderWidth: 1.5, borderColor: tone ?? c.border, backgroundColor: tone ?? c.surface, alignItems: 'center', justifyContent: 'center', padding: 8 }}>
            <Text style={{ color: tone ? '#FFFFFF' : c.text, fontWeight: '700', textAlign: 'center' }}>{label(v)}</Text>
          </Pressable>
        );
      })}
    </View>
  );

  return (
    <GameFrame g={g} emoji="🕵️" title={g.loanName} noSource loading={q.isLoading} error={q.isError} empty={!q.isLoading && !q.isError && rounds.length === 0} emptyText={g.empty}>
      {done ? (
        <ResultCard g={g} emoji="🔍" title={g.loanDone} lines={[`${score}/${rounds.length * 2}`]} color={COLOR} onAgain={again} game="loan" score={score} total={rounds.length * 2} />
      ) : r ? (
        <View style={{ gap: spacing.md }}>
          {index === 0 && !origin ? <Text style={{ color: c.textMuted }}>{t.intro}</Text> : null}
          <PromptCard>
            <Text style={{ color: c.textMuted, fontSize: 12 }}>{index + 1}/{rounds.length} · ⭐ {score}</Text>
            <Text style={{ fontSize: 30, fontWeight: '800', color: c.text, textAlign: 'center' }}>{r.word}</Text>
            {locale !== 'tr' && r.meaning ? <Text style={{ color: c.textMuted }}>{r.meaning}</Text> : null}
            {origin ? <Text style={{ color: COLOR, fontWeight: '800', marginTop: 4 }}>{t.original.replace('{x}', `${originName(r.origin)} · ${r.source}`)}</Text> : null}
          </PromptCard>
          <Text style={{ color: c.text, fontWeight: '800' }}>{t.qOrigin}</Text>
          {choices(r.origins, originName, origin, r.origin, chooseOrigin)}
          {origin ? (
            <>
              <Text style={{ color: c.text, fontWeight: '800' }}>{t.qTarget.replace('{lang}', langName(q.data?.lang ?? 'en', locale))}</Text>
              {choices(r.options, (v) => v, answer, r.answer, chooseAnswer)}
            </>
          ) : null}
          {answer ? <BigButton label={index + 1 >= rounds.length ? t.finish : t.next} color={COLOR} onPress={next} /> : null}
        </View>
      ) : null}
    </GameFrame>
  );
}
