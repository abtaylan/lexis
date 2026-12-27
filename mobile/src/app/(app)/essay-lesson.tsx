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
import { Chip, Loading, LoadError, MiniMarkdown, useEssayT } from '@/components/essay/common';
import { PRACTICE_SIZE, STAGES, extraT, lessonUnits, partT, pathNext, pathPosition, pathT } from '@/lib/essayPath';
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
  const { part: asked } = useLocalSearchParams<{ part?: string }>();
  const [finished, setFinished] = useState(false);
  const s = lesson.steps;
  const { uiLocale } = useLocale();
  const pos = pathPosition(lesson.slug);
  const nextSlug = pos ? pathNext(lesson.slug) : lesson.next_slug;
  const task = lesson.writing_task;
  const x = extraT(uiLocale);
  const color = pos ? STAGES[pos.s - 1].color : '#378ADD';
  const models = s.models ?? [];
  const mistakes = [...(s.mistake ? [s.mistake] : []), ...(s.mistakes ?? [])];

  const topics = [...(s.rule ? [s.rule] : []), ...(s.sections ?? [])];
  const units = lessonUnits(s, !!task);
  const total = units.length;
  const [at, setAt] = useState(() => {
    if (asked === 'practice') return Math.max(0, units.findIndex((u) => u.kind === 'practice'));
    return lesson.completed ? 0 : Math.min(total - 1, Math.max(0, (lesson.step || 1) - 1));
  });
  const [reached, setReached] = useState(() => (lesson.completed ? total : lesson.step || 0));
  const [open, setOpen] = useState(() => at === 0);
  const unit = units[at];
  const p = partT(uiLocale);
  const titleOf = (u: (typeof units)[number]) => {
    const many = units.filter((v) => v.kind === u.kind).length > 1 ? ` ${u.i + 1}` : '';
    if (u.kind === 'topic') return topics[u.i].title_tr;
    if (u.kind === 'vocab') return x.vocab;
    if (u.kind === 'example') return t.sExample;
    if (u.kind === 'model') return `${x.model}${many}`;
    if (u.kind === 'mistakes') return t.sMistake;
    if (u.kind === 'practice') return `${x.practice}${many}`;
    return t.writingTask;
  };

  const report = (n: number, completed: boolean) => {
    essayApi
      .progress(lesson.slug, n, completed)
      .then(() => qc.invalidateQueries({ queryKey: ['essay-tracks'] }))
      .catch(() => {});
  };
  const go = (i: number) => { setAt(i); setReached(Math.max(reached, i + 1)); setOpen(false); report(i + 1, false); };

  return (
    <>
      <View style={{ borderRadius: 24, padding: spacing.lg, backgroundColor: '#16214D', marginBottom: spacing.md }}>
        {pos ? <Text style={{ fontSize: 11, fontWeight: '700', color: '#FFFFFF80', letterSpacing: 1.5 }}>{fill(pathT(uiLocale).at, pos)}</Text> : null}
        <Text accessibilityRole="header" style={{ fontSize: 22, fontWeight: '800', color: '#FFFFFF', marginTop: 4 }}>{lesson.title_tr}</Text>
        <Text style={{ fontSize: 13, lineHeight: 19, color: '#FFFFFFB3', marginTop: 6 }}>{lesson.summary_tr}</Text>
        <View style={{ flexDirection: 'row', gap: spacing.sm, marginTop: spacing.md }}>
          {[[lesson.level.toUpperCase(), x.level], [String(total), p.parts], [String((s.exercises ?? []).length), x.practice]].map(([v, l]) => (
            <View key={l} style={{ flex: 1, borderRadius: radius.md, backgroundColor: '#FFFFFF1A', paddingVertical: 10, alignItems: 'center' }}>
              <Text style={{ fontSize: 18, fontWeight: '800', color: '#FFFFFF' }}>{v}</Text>
              <Text style={{ fontSize: 10, color: '#FFFFFF99' }}>{l}</Text>
            </View>
          ))}
        </View>
      </View>
      <Card style={{ gap: spacing.sm, marginBottom: spacing.sm }}>
        <Pressable accessibilityRole="button" accessibilityState={{ expanded: open }} onPress={() => setOpen(!open)} style={{ minHeight: 44, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Text style={{ color: c.text, fontSize: 14, fontWeight: '800' }}>{p.contents}</Text>
          <Text style={{ color: c.textMuted, fontSize: 12, fontWeight: '700' }}>{p.part} {at + 1}/{total} {open ? '▲' : '▼'}</Text>
        </Pressable>
        <View style={{ height: 6, borderRadius: 3, backgroundColor: c.border, overflow: 'hidden' }}>
          <View style={{ height: 6, borderRadius: 3, backgroundColor: c.primary, width: `${((at + 1) / total) * 100}%` }} />
        </View>
        {open
          ? units.map((u, i) => (
              <Pressable key={i} accessibilityRole="button" accessibilityState={{ selected: i === at }} onPress={() => { setAt(i); setOpen(false); }} style={{ minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
                <View style={{ width: 28, height: 28, borderRadius: 8, backgroundColor: color, alignItems: 'center', justifyContent: 'center' }}>
                  <Text style={{ color: '#FFFFFF', fontSize: 12, fontWeight: '800' }}>{i + 1}</Text>
                </View>
                <Text style={{ flex: 1, color: c.text, fontSize: 14, fontWeight: i === at ? '800' : '400' }}>{titleOf(u)}</Text>
                {i < reached - 1 || lesson.completed ? <Text style={{ color: c.success }}>✓</Text> : null}
              </Pressable>
            ))
          : null}
      </Card>

      {unit?.kind === 'topic' ? (
        <Card style={{ gap: spacing.sm }}>
          <Text style={{ color: c.text, fontSize: 17, fontWeight: '800' }}>{topics[unit.i].title_tr}</Text>
          <MiniMarkdown source={topics[unit.i].body_md} color={c.text} />
        </Card>
      ) : null}

      {unit?.kind === 'vocab' ? (
        <View>
          {s.vocab?.length ? (
            <Card style={{ gap: spacing.sm }}>
              <Text style={{ color: c.text, fontSize: 17, fontWeight: '800' }}>{x.vocab}</Text>
              {s.vocab.map((v) => (
                <View key={v.term} style={{ borderBottomWidth: 1, borderBottomColor: c.border, paddingBottom: spacing.sm }}>
                  <Text style={{ color: c.text, fontSize: 14, fontWeight: '800' }}>{v.term}</Text>
                  <Text style={{ color: c.textSecondary, fontSize: 13 }}>{v.meaning_tr}</Text>
                  <Text style={{ color: c.text, fontSize: 13, fontStyle: 'italic', marginTop: 2 }}>{v.example}</Text>
                </View>
              ))}
            </Card>
          ) : null}
        </View>
      ) : null}

      {unit?.kind === 'example' || unit?.kind === 'model' ? (
        <View style={{ gap: spacing.sm }}>
          {unit.kind === 'example' && s.example?.intro_tr ? <Text style={{ color: c.textSecondary, fontSize: 14 }}>{s.example.intro_tr}</Text> : null}
          {[
            ...(unit.kind === 'example'
              ? [{ title_tr: '', prompt_en: '', comment_tr: '', segments: (s.example?.segments ?? []).map((g) => ({ ...g, note_tr: '' })) }]
              : models.slice(unit.i, unit.i + 1)),
          ].map((m, j) => (
            <View key={j} style={{ gap: spacing.sm }}>
              {m.title_tr ? (
                <Card style={{ gap: 4, marginTop: spacing.sm }}>
                  <Text style={{ color: c.textMuted, fontSize: 11, fontWeight: '800' }}>{x.model}</Text>
                  <Text style={{ color: c.text, fontSize: 17, fontWeight: '800' }}>{m.title_tr}</Text>
                  <Text style={{ color: c.textSecondary, fontSize: 14, fontStyle: 'italic' }}>{m.prompt_en}</Text>
                </Card>
              ) : null}
              {m.segments.map((seg, i) => {
                const k = categoryColor(seg.category);
                return (
                  <View key={i} style={{ borderRadius: radius.md, padding: spacing.md, backgroundColor: k.bg }}>
                    {seg.label_tr ? <Text style={{ color: k.ink, fontSize: 12, fontWeight: '800', marginBottom: 4 }}>{seg.label_tr}</Text> : null}
                    <Text style={{ color: k.ink, fontSize: 15, lineHeight: 23 }}>{seg.text}</Text>
                    {seg.note_tr ? <Text style={{ color: k.ink, fontSize: 13, lineHeight: 19, marginTop: spacing.sm, opacity: 0.85 }}>{seg.note_tr}</Text> : null}
                  </View>
                );
              })}
              {m.comment_tr ? <Card><Text style={{ color: c.textSecondary, fontSize: 14, lineHeight: 20 }}>{m.comment_tr}</Text></Card> : null}
            </View>
          ))}
        </View>
      ) : null}

      {unit?.kind === 'mistakes' ? (
        <View style={{ gap: spacing.sm }}>
          {mistakes.map((m, i) => (
            <View key={i} style={{ borderRadius: radius.lg, padding: spacing.lg, backgroundColor: '#FFE3C2', gap: spacing.sm }}>
              <Text style={{ color: '#5C2E00', fontWeight: '800', fontSize: 14 }}>{t.sMistake} {mistakes.length > 1 ? i + 1 : ''}</Text>
              <Text style={{ color: '#8A1C1C', fontSize: 15, lineHeight: 22 }}>✗ {m.wrong}</Text>
              <Text style={{ color: '#0F4A2A', fontSize: 15, lineHeight: 22, fontWeight: '700' }}>✓ {m.correct}</Text>
              {m.note_tr ? <Text style={{ color: '#5C2E00', fontSize: 13, lineHeight: 19 }}>{m.note_tr}</Text> : null}
            </View>
          ))}
        </View>
      ) : null}

      {unit?.kind === 'practice' || unit?.kind === 'task' ? (
        <View style={{ gap: spacing.md }}>
          {unit.kind === 'practice'
            ? (s.exercises ?? []).slice(unit.i * PRACTICE_SIZE, (unit.i + 1) * PRACTICE_SIZE).map((ex, i) => (
                <Exercise key={unit.i * PRACTICE_SIZE + i} ex={ex} />
              ))
            : null}
          {unit.kind === 'task' && task ? (
            <Card style={{ gap: spacing.sm }}>
              <Text style={{ color: c.text, fontWeight: '800', fontSize: 15 }}>{t.writingTask}</Text>
              {task.instructions_tr ? <Text style={{ color: c.textSecondary, fontSize: 14, lineHeight: 20 }}>{task.instructions_tr}</Text> : null}
              {task.prompt_en ? <Text style={{ color: c.text, fontSize: 15, lineHeight: 22 }}>{task.prompt_en}</Text> : null}
              {task.checklist_tr?.length ? (
                <View style={{ gap: 4 }}>
                  <Text style={{ color: c.text, fontWeight: '800', fontSize: 14 }}>{x.checklist}</Text>
                  {task.checklist_tr.map((i) => <Text key={i} style={{ color: c.textSecondary, fontSize: 13 }}>☐ {i}</Text>)}
                </View>
              ) : null}
              {task.extra_prompts_en?.length ? (
                <View style={{ gap: 4 }}>
                  <Text style={{ color: c.text, fontWeight: '800', fontSize: 14 }}>{x.moreTasks}</Text>
                  {task.extra_prompts_en.map((i) => <Text key={i} style={{ color: c.textSecondary, fontSize: 13 }}>• {i}</Text>)}
                </View>
              ) : null}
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
        {at > 0 && !finished ? <Button title={p.prev} variant="secondary" onPress={() => setAt(at - 1)} /> : null}
        {at < total - 1 ? (
          <Button title={t.next} onPress={() => go(at + 1)} />
        ) : !finished ? (
          <Button title={t.finish} onPress={() => { setFinished(true); report(total, true); }} />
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
  const { slug, part } = useLocalSearchParams<{ slug: string; part?: string }>();
  const q = useQuery({ queryKey: ['essay-lesson', slug], queryFn: () => essayApi.lesson(slug), enabled: !!slug });
  return (
    <ScreenContainer>
      {q.isLoading ? <Loading /> : q.data ? <Lesson key={`${q.data.slug}-${part ?? ''}`} lesson={q.data} /> : <LoadError onRetry={() => q.refetch()} />}
    </ScreenContainer>
  );
}
