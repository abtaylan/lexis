// src/app/(app)/essay-lesson.tsx — Ders ekranı: kural → renkli örnek → sık hata → alıştırma.
import React, { useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { essayApi } from '@/api/essay';
import { useThemeColors } from '@/hooks/useThemeColors';
import { radius, spacing } from '@/constants/theme';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Chip, Heading, Loading, LoadError, MiniMarkdown, useEssayT } from '@/components/essay/common';
import { pathNext, pathPosition, pathT } from '@/lib/essayPath';
import { useLocale } from '@/i18n';
import { fill } from '@/i18n/essayStrings';
import { CATEGORIES, categoryColor, type EssayCategory, type EssayExercise, type EssayLessonDetail } from '@/lib/essayTypes';

const CAT_KEY = { opening: 'catOpening', transition: 'catTransition', counter: 'catCounter', recommend: 'catRecommend', conclusion: 'catConclusion' } as const;
const norm = (s: string) => s.trim().toLowerCase().replace(/[’]/g, "'").replace(/[.,!?]+$/g, '');

function Exercise({ ex }: { ex: EssayExercise }) {
  const t = useEssayT();
  const c = useThemeColors();
  const [picked, setPicked] = useState<number | string | null>(null);
  const [order, setOrder] = useState<number[]>([]);
  const [typed, setTyped] = useState('');
  const [checked, setChecked] = useState(false);

  let correct = false;
  if (ex.type === 'choice') correct = picked === ex.answer;
  if (ex.type === 'label') correct = picked === ex.answer;
  if (ex.type === 'order') correct = JSON.stringify(order) === JSON.stringify(ex.answer);
  if (ex.type === 'fill') correct = (ex.answers ?? []).some((a) => norm(a) === norm(typed));

  const ready =
    ex.type === 'choice' || ex.type === 'label' ? picked !== null : ex.type === 'order' ? order.length === (ex.items?.length ?? 0) : !!typed.trim();

  const option = (key: string | number, label: string, selected: boolean, onPress: () => void) => (
    <Pressable
      key={key}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      style={{ minHeight: 44, justifyContent: 'center', borderRadius: radius.md, borderWidth: selected ? 2 : 1, borderColor: selected ? c.primary : c.border, paddingHorizontal: spacing.md, paddingVertical: spacing.sm }}
    >
      <Text style={{ color: c.text, fontSize: 14 }}>{label}</Text>
    </Pressable>
  );
  const input = (
    <TextInput
      value={typed}
      onChangeText={(v) => { setTyped(v); setChecked(false); }}
      multiline={ex.type === 'rewrite'}
      autoCapitalize="none"
      style={{ minHeight: 44, borderWidth: 1, borderColor: c.border, borderRadius: radius.md, padding: spacing.md, color: c.text, fontSize: 15 }}
    />
  );
  const choose = (v: number | string) => () => { setPicked(v); setChecked(false); };

  return (
    <Card style={{ gap: spacing.sm }}>
      <Text style={{ color: c.text, fontWeight: '700', fontSize: 15 }}>{ex.prompt_tr}</Text>
      {ex.sentence || ex.text ? <Text style={{ color: c.textSecondary, fontSize: 15, lineHeight: 22 }}>{ex.sentence || ex.text}</Text> : null}
      {ex.type === 'choice' ? (ex.options ?? []).map((o, i) => option(i, o, picked === i, choose(i))) : null}
      {ex.type === 'label' ? (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
          {(ex.options ?? []).map((o) => {
            const k = categoryColor(o);
            const label = CATEGORIES.includes(o as EssayCategory) ? t[CAT_KEY[o as EssayCategory]] : o;
            return <Chip key={o} label={label} active={picked === o} bg={k.bg} ink={k.ink} onPress={choose(o)} />;
          })}
        </View>
      ) : null}
      {ex.type === 'order' ? (
        <>
          {order.map((i, n) => (
            <Text key={i} style={{ color: c.text, fontSize: 14 }}>{n + 1}. {ex.items?.[i]}</Text>
          ))}
          {(ex.items ?? []).map((item, i) => (order.includes(i) ? null : option(i, item, false, () => { setOrder([...order, i]); setChecked(false); })))}
          {order.length ? <Button title={t.reset} variant="ghost" onPress={() => { setOrder([]); setChecked(false); }} /> : null}
        </>
      ) : null}
      {ex.type === 'fill' || ex.type === 'rewrite' ? input : null}
      {ex.type === 'rewrite' ? (
        checked ? <Text style={{ color: c.success, fontSize: 15, lineHeight: 22 }}>{ex.sample_answer}</Text> : <Button title={t.showSample} variant="secondary" onPress={() => setChecked(true)} />
      ) : (
        <Button title={t.check} variant="secondary" disabled={!ready} onPress={() => setChecked(true)} />
      )}
      {checked && ex.type !== 'rewrite' ? (
        <Text accessibilityLiveRegion="polite" style={{ color: correct ? c.success : c.danger, fontWeight: '700' }}>{correct ? t.correct : t.incorrect}</Text>
      ) : null}
      {checked && ex.explain_tr ? <Text style={{ color: c.textSecondary, fontSize: 13, lineHeight: 19 }}>{ex.explain_tr}</Text> : null}
    </Card>
  );
}

function Lesson({ lesson }: { lesson: EssayLessonDetail }) {
  const t = useEssayT();
  const c = useThemeColors();
  const qc = useQueryClient();
  const [step, setStep] = useState(lesson.completed ? 1 : Math.min(4, Math.max(1, lesson.step || 1)));
  const [finished, setFinished] = useState(false);
  const s = lesson.steps;
  const { uiLocale } = useLocale();
  const pos = pathPosition(lesson.slug);
  const nextSlug = pos ? pathNext(lesson.slug) : lesson.next_slug;
  const titles = [t.sRule, t.sExample, t.sMistake, t.sPractice];
  const task = lesson.writing_task;

  const report = (n: number, completed: boolean) => {
    essayApi
      .progress(lesson.slug, n, completed)
      .then(() => qc.invalidateQueries({ queryKey: ['essay-tracks'] }))
      .catch(() => {});
  };
  const go = (n: number) => { setStep(n); report(n, false); };

  return (
    <>
      {pos ? <Text style={{ fontSize: 12, fontWeight: '800', color: c.primary, marginBottom: 4 }}>{fill(pathT(uiLocale).at, pos)}</Text> : null}
      <Heading title={lesson.title_tr} subtitle={lesson.summary_tr} />
      <View style={{ flexDirection: 'row', gap: 6 }}>
        {titles.map((title, i) => (
          <Pressable key={title} accessibilityRole="button" accessibilityLabel={title} onPress={() => setStep(i + 1)} style={{ flex: 1, minHeight: 44, justifyContent: 'center' }}>
            <View style={{ height: 6, borderRadius: 3, backgroundColor: i < step ? c.primary : c.border }} />
          </Pressable>
        ))}
      </View>
      <Text style={{ color: c.textMuted, fontSize: 12, fontWeight: '800', marginBottom: spacing.sm }}>
        {fill(t.stepN, { n: step })} · {titles[step - 1]}
      </Text>

      {step === 1 && s.rule ? (
        <Card style={{ gap: spacing.sm }}>
          <Text style={{ color: c.text, fontSize: 17, fontWeight: '800' }}>{s.rule.title_tr}</Text>
          <MiniMarkdown source={s.rule.body_md} color={c.text} />
        </Card>
      ) : null}

      {step === 2 && s.example ? (
        <View style={{ gap: spacing.sm }}>
          {s.example.intro_tr ? <Text style={{ color: c.textSecondary, fontSize: 14 }}>{s.example.intro_tr}</Text> : null}
          {s.example.segments.map((seg, i) => {
            const k = categoryColor(seg.category);
            return (
              <View key={i} style={{ borderRadius: radius.md, padding: spacing.md, backgroundColor: k.bg }}>
                {seg.label_tr ? <Text style={{ color: k.ink, fontSize: 12, fontWeight: '800', marginBottom: 4 }}>{seg.label_tr}</Text> : null}
                <Text style={{ color: k.ink, fontSize: 15, lineHeight: 23 }}>{seg.text}</Text>
              </View>
            );
          })}
        </View>
      ) : null}

      {step === 3 && s.mistake ? (
        <View style={{ borderRadius: radius.lg, padding: spacing.lg, backgroundColor: '#FFE3C2', gap: spacing.sm }}>
          <Text style={{ color: '#5C2E00', fontWeight: '800', fontSize: 14 }}>{t.sMistake}</Text>
          <Text style={{ color: '#8A1C1C', fontSize: 15, lineHeight: 22 }}>✗ {s.mistake.wrong}</Text>
          <Text style={{ color: '#0F4A2A', fontSize: 15, lineHeight: 22, fontWeight: '700' }}>✓ {s.mistake.correct}</Text>
          {s.mistake.note_tr ? <Text style={{ color: '#5C2E00', fontSize: 13, lineHeight: 19 }}>{s.mistake.note_tr}</Text> : null}
        </View>
      ) : null}

      {step === 4 ? (
        <View style={{ gap: spacing.md }}>
          {(s.exercises ?? []).map((ex, i) => (
            <Exercise key={i} ex={ex} />
          ))}
          {task ? (
            <Card style={{ gap: spacing.sm }}>
              <Text style={{ color: c.text, fontWeight: '800', fontSize: 15 }}>{t.writingTask}</Text>
              {task.instructions_tr ? <Text style={{ color: c.textSecondary, fontSize: 14, lineHeight: 20 }}>{task.instructions_tr}</Text> : null}
              {task.prompt_en ? <Text style={{ color: c.text, fontSize: 15, lineHeight: 22 }}>{task.prompt_en}</Text> : null}
              {task.template_slug ? (
                <Button
                  title={t.startWriting}
                  variant="secondary"
                  onPress={() => router.push({ pathname: '/(app)/essay-write', params: { template: task.template_slug as string, n: String(Date.now()) } })}
                />
              ) : null}
            </Card>
          ) : null}
        </View>
      ) : null}

      <View style={{ marginTop: spacing.lg, gap: spacing.sm }}>
        {step < 4 ? (
          <Button title={t.next} onPress={() => go(step + 1)} />
        ) : !finished ? (
          <Button title={t.finish} onPress={() => { setFinished(true); report(4, true); }} />
        ) : (
          <>
            <Text style={{ color: c.success, fontWeight: '800', textAlign: 'center' }}>✓ {t.done}</Text>
            {nextSlug ? <Button title={t.nextLesson} onPress={() => router.push({ pathname: '/(app)/essay-lesson', params: { slug: nextSlug } })} /> : null}
          </>
        )}
      </View>
    </>
  );
}

export default function EssayLessonScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const q = useQuery({ queryKey: ['essay-lesson', slug], queryFn: () => essayApi.lesson(slug), enabled: !!slug });
  return (
    <ScreenContainer>
      {q.isLoading ? <Loading /> : q.data ? <Lesson key={q.data.slug} lesson={q.data} /> : <LoadError onRetry={() => q.refetch()} />}
    </ScreenContainer>
  );
}
