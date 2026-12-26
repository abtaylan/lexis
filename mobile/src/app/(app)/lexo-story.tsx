// src/app/(app)/lexo-story.tsx — "Hikâye Sırası": yayındaki bir bölümün cümlelerini doğru sıraya diz.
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

function StoryScreen() {
  const { locale } = useLocale();
  const g = gamesT(locale);
  const c = useThemeColors();
  const [session, setSession] = useState(0);
  const q = useQuery({ queryKey: ['lexo-game', 'story', session, gameSourceParam() ?? 'system'], queryFn: () => lexoGamesApi.story(), enabled: !gameSourceParam(), staleTime: Infinity, gcTime: 0 });
  const story = q.data ?? null;
  const [order, setOrder] = useState<string[]>([]);
  const [state, setState] = useState<'idle' | 'ok' | 'no' | 'shown'>('idle');

  const text = (id: string) => story?.items.find((i) => i.id === id)?.text ?? '';
  const toggle = (id: string) => {
    if (state === 'ok' || state === 'shown') return;
    setState('idle');
    setOrder((o) => (o.includes(id) ? o.filter((x) => x !== id) : [...o, id]));
  };
  const check = () => {
    if (!story) return;
    setState(order.length === story.answer.length && order.every((id, i) => id === story.answer[i]) ? 'ok' : 'no');
  };
  const show = () => { if (story) { setOrder(story.answer); setState('shown'); } };
  const again = () => { setOrder([]); setState('idle'); setSession((s) => s + 1); };
  const finished = state === 'ok' || state === 'shown';

  return (
    <GameFrame g={g} emoji="📖" title={g.storyName} loading={q.isLoading} error={q.isError} empty={!q.isLoading && !story} emptyText={gameSourceParam() ? gameSourceT(locale).storyOnly : g.noStory}>
      {story ? (
        <View style={{ gap: spacing.md }}>
          <PromptCard>
            <AnimatedMascot who="lexo" pose={state === 'ok' ? 'mutlu' : state === 'no' ? 'saskin' : 'dusunuyor'} size={72} anim={state === 'ok' ? 'bounce' : state === 'no' ? 'shake' : 'idle'} trigger={`${state}-${order.length}`} />
            <Text style={{ fontWeight: '800', color: c.text, fontSize: 16, textAlign: 'center' }}>{story.title}</Text>
            <Text style={{ fontSize: 11, color: c.textMuted, marginTop: 2 }}>S{String(story.season).padStart(2, '0')}E{String(story.episode).padStart(2, '0')} · {g.orderStory}</Text>
          </PromptCard>

          <View style={{ gap: spacing.sm }}>
            {story.answer.map((_, slot) => {
              const id = order[slot];
              const bg = !id ? 'transparent' : finished ? '#EAF3DE' : state === 'no' ? '#FEF2F2' : '#EDE9FE';
              const border = !id ? c.border : finished ? '#3B6D11' : state === 'no' ? '#FCA5A5' : '#8B5CF6';
              return (
                <Pressable key={slot} onPress={() => id && toggle(id)}
                  style={{ flexDirection: 'row', gap: spacing.sm, minHeight: 48, borderRadius: radius.lg, borderWidth: 1.5, borderStyle: id ? 'solid' : 'dashed', borderColor: border, backgroundColor: bg, padding: spacing.sm, alignItems: 'flex-start' }}>
                  <Text style={{ fontWeight: '800', color: '#7C3AED' }}>{slot + 1}</Text>
                  <Text style={{ flex: 1, color: id ? '#111827' : c.textMuted, fontSize: 13 }}>{id ? text(id) : '…'}</Text>
                </Pressable>
              );
            })}
          </View>

          {!finished ? (
            <View style={{ gap: spacing.sm }}>
              {story.items.filter((i) => !order.includes(i.id)).map((i) => (
                <Pressable key={i.id} onPress={() => toggle(i.id)} style={{ backgroundColor: c.surface, borderColor: c.border, borderWidth: 1.5, borderRadius: radius.lg, padding: spacing.sm }}>
                  <Text style={{ color: c.text, fontSize: 13 }}>{i.text}</Text>
                </Pressable>
              ))}
            </View>
          ) : null}

          {state === 'no' ? <Text style={{ textAlign: 'center', fontWeight: '700', color: '#DC2626' }}>{g.storyNo}</Text> : null}
          {state === 'ok' ? <Text style={{ textAlign: 'center', fontWeight: '700', color: '#3B6D11' }}>{g.storyOk}</Text> : null}

          {!finished ? (
            <View style={{ flexDirection: 'row', gap: spacing.sm }}>
              <Pressable onPress={() => { setOrder([]); setState('idle'); }} style={{ flex: 1, borderWidth: 1.5, borderColor: c.border, borderRadius: radius.lg, paddingVertical: 12, alignItems: 'center' }}><Text style={{ color: c.textSecondary, fontWeight: '700' }}>{g.reset}</Text></Pressable>
              <Pressable onPress={show} style={{ flex: 1, borderWidth: 1.5, borderColor: c.border, borderRadius: radius.lg, paddingVertical: 12, alignItems: 'center' }}><Text style={{ color: c.textSecondary, fontWeight: '700' }}>{g.showAnswer}</Text></Pressable>
              <BigButton label={g.check} color="#6D28D9" onPress={check} disabled={order.length !== story.answer.length} style={{ flex: 1, paddingVertical: 12 }} />
            </View>
          ) : (
            <ResultCard g={g} emoji={state === 'ok' ? '📖' : '👀'} title={state === 'ok' ? g.storyDone : g.showAnswer} lines={[]} color="#6D28D9" onAgain={again} game="story" score={state === 'ok' ? 1 : 0} total={1} />
          )}
        </View>
      ) : null}
    </GameFrame>
  );
}

export default withSource(StoryScreen);
