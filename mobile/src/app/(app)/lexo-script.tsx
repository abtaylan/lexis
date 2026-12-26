// src/app/(app)/lexo-script.tsx — "Yazı Sistemi Atölyesi" (E3, 26 Aralık 2026). Web: web/src/app/(app)/lexo-games/script/page.tsx
import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useLocale } from '@/i18n';
import { scriptGloss, scriptT } from '@/i18n/scriptStrings';
import { useAuth } from '@/store/auth';
import { useThemeColors } from '@/hooks/useThemeColors';
import { radius, spacing } from '@/constants/theme';
import { gamesT } from '@/api/lexoGames';
import { GameFrame, ResultCard, BigButton, PromptCard } from '@/components/lexo/GameFrame';
import { Card } from '@/components/ui/Card';
import { SCRIPTS, scriptPreview, scriptRounds, type Script, type ScriptRound } from '@/lib/scriptWorkshop';

const COLOR = '#0F766E';

export default function ScriptScreen() {
  const { locale } = useLocale();
  const g = gamesT(locale);
  const t = scriptT(locale);
  const c = useThemeColors();
  const { user } = useAuth();
  const own = SCRIPTS.find((s) => s.id === user?.learning_lang)?.id;
  const [script, setScript] = useState<Script | null>(null);
  const [rounds, setRounds] = useState<ScriptRound[]>([]);
  const [index, setIndex] = useState(0);
  const [used, setUsed] = useState<number[]>([]);
  const [wrong, setWrong] = useState<number | null>(null);
  const [slip, setSlip] = useState(false);
  const [hint, setHint] = useState(false);
  const [clean, setClean] = useState(0);
  const selected = script ?? own ?? 'ko';
  const round = rounds[index];
  const solved = !!round && used.length === round.item.parts.length;

  const reset = () => { setUsed([]); setWrong(null); setSlip(false); setHint(false); };
  const start = () => { setRounds(scriptRounds(selected)); setIndex(0); setClean(0); reset(); };
  const tap = (i: number) => {
    if (!round || solved || used.includes(i)) return;
    if (round.tiles[i] !== round.item.parts[used.length]) { setWrong(i); setSlip(true); return; }
    setWrong(null);
    setUsed([...used, i]);
    if (used.length + 1 === round.item.parts.length && !slip) setClean((n) => n + 1);
  };
  const next = () => { setIndex((i) => i + 1); reset(); };

  return (
    <GameFrame g={g} emoji="✍️" title={g.scriptName} noSource>
      {rounds.length === 0 ? (
        <PromptCard>
          <Text style={{ color: c.textMuted, textAlign: 'center', marginBottom: spacing.md }}>{g.scriptDesc}</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, justifyContent: 'center', marginBottom: spacing.md }}>
            {SCRIPTS.map((s) => (
              <Pressable key={s.id} accessibilityRole="button" accessibilityState={{ selected: selected === s.id }} onPress={() => setScript(s.id)}
                style={{ paddingVertical: 10, paddingHorizontal: 18, borderRadius: radius.full, borderWidth: 1.5, borderColor: selected === s.id ? COLOR : c.border, backgroundColor: selected === s.id ? COLOR : c.surface }}>
                <Text style={{ color: selected === s.id ? '#FFFFFF' : c.text, fontWeight: '800', fontSize: 16 }}>{s.label}</Text>
              </Pressable>
            ))}
          </View>
          <BigButton label={`${g.start} ▶`} color={COLOR} onPress={start} style={{ alignSelf: 'stretch' }} />
        </PromptCard>
      ) : !round ? (
        <ResultCard g={g} emoji="🖌️" title={g.scriptDone} lines={[t.result.replace('{n}', String(clean)).replace('{total}', String(rounds.length))]} color={COLOR} onAgain={() => setRounds([])} game="script" score={clean} total={rounds.length} />
      ) : (
        <View style={{ gap: spacing.md }}>
          <Card style={{ alignItems: 'center', gap: spacing.sm }}>
            <Text style={{ color: c.textMuted, fontSize: 12 }}>{index + 1}/{rounds.length} · {t.build}</Text>
            <Text style={{ color: c.text, fontSize: 22, fontWeight: '800', textAlign: 'center' }}>{scriptGloss(locale, round.item.concept)}</Text>
            <Text style={{ color: c.textMuted, fontStyle: 'italic' }}>{round.item.reading}</Text>
            <Text style={{ color: solved ? '#10B981' : c.text, fontSize: 48, fontWeight: '800', minHeight: 66, textAlign: 'center' }}>{scriptPreview(round.item, used.length) || '▢'}</Text>
            {hint && !solved ? <Text style={{ color: c.textMuted, fontSize: 32, opacity: 0.5 }}>{round.item.target}</Text> : null}
          </Card>
          {solved ? (
            <>
              <Text style={{ color: '#10B981', fontWeight: '800', textAlign: 'center' }}>{t.right} {round.item.parts.join(' + ')} = {round.item.target}</Text>
              <BigButton label={t.next} color={COLOR} onPress={next} />
            </>
          ) : (
            <>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, justifyContent: 'center' }}>
                {round.tiles.map((tile, i) => (
                  <Pressable key={i} accessibilityRole="button" disabled={used.includes(i)} onPress={() => tap(i)}
                    style={{ minWidth: 62, height: 62, paddingHorizontal: 10, borderRadius: radius.lg, borderWidth: 2, alignItems: 'center', justifyContent: 'center', borderColor: wrong === i ? c.danger : c.border, backgroundColor: c.surface, opacity: used.includes(i) ? 0.25 : 1 }}>
                    <Text style={{ color: wrong === i ? c.danger : c.text, fontSize: 28, fontWeight: '700' }}>{tile}</Text>
                  </Pressable>
                ))}
              </View>
              {hint ? null : (
                <Pressable accessibilityRole="button" onPress={() => { setHint(true); setSlip(true); }} style={{ alignSelf: 'center', padding: spacing.sm }}>
                  <Text style={{ color: c.textMuted, fontWeight: '700' }}>💡 {t.hint}</Text>
                </Pressable>
              )}
            </>
          )}
        </View>
      )}
    </GameFrame>
  );
}
