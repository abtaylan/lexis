// src/app/(app)/essay-write.tsx — Yazma ekranı (tasarım D3) + süreli mod + "Kendimi kontrol et".
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import { useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { essayApi } from '@/api/essay';
import { useThemeColors } from '@/hooks/useThemeColors';
import { radius, spacing } from '@/constants/theme';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Chip, Heading, Loading, LoadError, PhraseText, useEssayT } from '@/components/essay/common';
import { fill } from '@/i18n/essayStrings';
import { CATEGORIES, categoryColor, type EssayCategory, type EssayDraft, type EssayPhrase, type EssayTemplate } from '@/lib/essayTypes';
import { EXAM_CRITERIA, countWords, insertPhrase, runChecks, type CheckItem } from '@/lib/essayCheck';

const CAT_KEY = { opening: 'catOpening', transition: 'catTransition', counter: 'catCounter', recommend: 'catRecommend', conclusion: 'catConclusion' } as const;

function Editor({ tpl, phrases, draft }: { tpl: EssayTemplate; phrases: EssayPhrase[]; draft: EssayDraft | null }) {
  const t = useEssayT();
  const c = useThemeColors();
  const qc = useQueryClient();
  const [contents, setContents] = useState<Record<string, string>>(() => Object.fromEntries((draft?.blocks_content ?? []).map((b) => [b.key, b.text])));
  const [active, setActive] = useState(0);
  const [category, setCategory] = useState<EssayCategory | null>(null);
  const [checks, setChecks] = useState<CheckItem[] | null>(null);
  const [saveState, setSaveState] = useState<'idle' | 'saved' | 'error'>('idle');
  const [endsAt, setEndsAt] = useState<number | null>(null);
  const [left, setLeft] = useState<number | null>(null);
  const [rating, setRating] = useState<Record<string, number>>({});
  const [showModel, setShowModel] = useState(false);
  const cursor = useRef<Record<string, number>>({});
  const [forced, setForced] = useState<{ start: number; end: number } | undefined>(undefined);

  // ── Kayıt: istekler sırayla gider (ilk kayıt iki kez oluşturulmasın). ──
  const contentsRef = useRef(contents);
  contentsRef.current = contents;
  const draftId = useRef<string | null>(draft?.id ?? null);
  const dirty = useRef(false);
  const chain = useRef<Promise<void>>(Promise.resolve());
  const save = useCallback(() => {
    chain.current = chain.current.then(async () => {
      if (!dirty.current) return;
      const blocks_content = tpl.blocks.map((b) => ({ key: b.key, text: contentsRef.current[b.key] ?? '' }));
      if (!draftId.current && !blocks_content.some((b) => b.text.trim())) return;
      dirty.current = false;
      try {
        if (draftId.current) await essayApi.updateDraft(draftId.current, { blocks_content });
        else draftId.current = (await essayApi.createDraft({ template_slug: tpl.slug, title: tpl.title_tr, blocks_content })).id;
        setSaveState('saved');
        qc.invalidateQueries({ queryKey: ['essay-drafts'] });
      } catch {
        dirty.current = true;
        setSaveState('error');
      }
    });
  }, [qc, tpl]);

  useEffect(() => {
    if (!dirty.current) return;
    const timer = setTimeout(save, 3000);
    return () => clearTimeout(timer);
  }, [contents, save]);
  // Sekme düzeninde ekran kapanmaz; ayrılırken kaydet.
  useFocusEffect(useCallback(() => () => save(), [save]));

  useEffect(() => {
    if (!endsAt) return;
    const tick = () => {
      const s = Math.max(0, Math.round((endsAt - Date.now()) / 1000));
      setLeft(s);
      if (s === 0) { setEndsAt(null); save(); }
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [endsAt, save]);

  const setText = (key: string, value: string) => {
    dirty.current = true;
    setSaveState('idle');
    setChecks(null);
    setContents((p) => ({ ...p, [key]: value }));
  };

  const block = tpl.blocks[Math.min(active, tpl.blocks.length - 1)];
  const insert = (phrase: string) => {
    const current = contents[block.key] ?? '';
    const r = insertPhrase(current, phrase, cursor.current[block.key] ?? current.length);
    cursor.current[block.key] = r.cursor;
    setForced({ start: r.cursor, end: r.cursor });
    setText(block.key, r.text);
  };

  const cats = category ? [category] : (block.categories as EssayCategory[]);
  const forCats = phrases.filter((p) => cats.includes(p.category));
  const fitting = forCats.filter((p) => p.blocks.includes(block.type) && p.tracks.includes(tpl.track_slug));
  const suggestions = (fitting.length >= 4 ? fitting : forCats).slice(0, 8);
  const total = countWords(tpl.blocks.map((b) => contents[b.key] ?? '').join('\n'));
  const criteria = tpl.exam ? EXAM_CRITERIA[tpl.exam] : undefined;
  const timeUp = left === 0;

  return (
    <>
      <Heading title={tpl.title_tr} />
      {tpl.sample_prompt ? (
        <Card>
          <Text style={{ color: c.text, fontSize: 14, lineHeight: 21 }}>{tpl.sample_prompt}</Text>
        </Card>
      ) : null}

      <Text style={{ color: c.textSecondary, fontSize: 13, fontWeight: '700', marginTop: spacing.md }}>{fill(t.wordsN, { n: total, t: tpl.word_target })}</Text>
      <View style={{ height: 8, borderRadius: 4, marginTop: 6, flexDirection: 'row', overflow: 'hidden', backgroundColor: c.border }}>
        {tpl.blocks.map((b) => (
          <View key={b.key} style={{ width: `${(countWords(contents[b.key] ?? '') / Math.max(tpl.word_target, total)) * 100}%`, backgroundColor: categoryColor(b.color).line }} />
        ))}
      </View>

      {tpl.time_limit_minutes ? (
        <View style={{ marginTop: spacing.md }}>
          {endsAt && left !== null ? (
            <Text style={{ color: c.warning, fontWeight: '800', fontSize: 18, textAlign: 'center' }}>{Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}</Text>
          ) : timeUp ? (
            <Text accessibilityLiveRegion="assertive" style={{ color: c.warning, fontWeight: '800', textAlign: 'center' }}>{t.timeUp}</Text>
          ) : (
            <Button title={fill(t.timer, { n: tpl.time_limit_minutes })} variant="secondary" onPress={() => setEndsAt(Date.now() + (tpl.time_limit_minutes as number) * 60000)} />
          )}
        </View>
      ) : null}

      <View style={{ marginTop: spacing.md, gap: spacing.sm }}>
        {tpl.blocks.map((b, i) => {
          const k = categoryColor(b.color);
          const isActive = i === active;
          const value = contents[b.key] ?? '';
          return (
            <Pressable key={b.key} disabled={isActive} onPress={() => { setActive(i); setCategory(null); setForced(undefined); }}>
              <View style={{ borderRadius: radius.md, borderWidth: isActive ? 2 : 1, borderColor: isActive ? k.line : c.border, borderLeftWidth: 5, borderLeftColor: k.line, padding: spacing.md, backgroundColor: c.surface, gap: 6 }}>
                <Text style={{ color: c.text, fontSize: 13, fontWeight: '800' }}>{b.name_tr} · {countWords(value)}/{b.word_target}</Text>
                {isActive ? (
                  <>
                    <Text style={{ color: c.textSecondary, fontSize: 12, lineHeight: 18 }}>{b.hint_tr}</Text>
                    <TextInput
                      value={value}
                      onChangeText={(v) => { setForced(undefined); setText(b.key, v); }}
                      onSelectionChange={(e) => { cursor.current[b.key] = e.nativeEvent.selection.start; if (forced) setForced(undefined); }}
                      selection={forced}
                      multiline
                      maxLength={6000}
                      textAlignVertical="top"
                      accessibilityLabel={b.name_tr}
                      style={{ minHeight: 110, color: c.text, fontSize: 15, lineHeight: 23 }}
                    />
                    {value ? <PhraseText text={value} phrases={phrases} color={c.textMuted} /> : null}
                  </>
                ) : value ? (
                  <PhraseText text={value} phrases={phrases} color={c.text} />
                ) : null}
              </View>
            </Pressable>
          );
        })}
      </View>

      <Text style={{ color: c.text, fontSize: 14, fontWeight: '800', marginTop: spacing.lg, marginBottom: spacing.sm }}>{t.suggestions}</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
        {CATEGORIES.map((cat) => {
          const k = categoryColor(cat);
          return <Chip key={cat} label={t[CAT_KEY[cat]]} active={category === cat} bg={k.bg} ink={k.ink} onPress={() => setCategory(category === cat ? null : cat)} />;
        })}
      </View>
      <View style={{ gap: 6, marginTop: spacing.sm }}>
        {suggestions.map((p) => {
          const k = categoryColor(p.category);
          return (
            <Pressable key={p.id} accessibilityRole="button" accessibilityHint={p.meaning_tr} onPress={() => insert(p.text)}>
              <View style={{ minHeight: 44, borderRadius: radius.md, padding: spacing.sm, backgroundColor: k.bg }}>
                <Text style={{ color: k.ink, fontWeight: '700', fontSize: 14 }}>{p.text}</Text>
                <Text style={{ color: k.ink, fontSize: 12 }}>{p.meaning_tr}</Text>
              </View>
            </Pressable>
          );
        })}
      </View>

      <View style={{ marginTop: spacing.lg, gap: spacing.sm }}>
        <Button title={t.selfCheck} onPress={() => { setChecks(runChecks(tpl.blocks, contents, phrases, tpl.word_target)); save(); }} />
        {active < tpl.blocks.length - 1 ? (
          <Button title={`${t.next}: ${tpl.blocks[active + 1].name_tr}`} variant="secondary" onPress={() => { setActive(active + 1); setCategory(null); setForced(undefined); }} />
        ) : null}
        <Button title={saveState === 'saved' ? t.saved : t.save} variant="ghost" onPress={() => { dirty.current = true; save(); }} />
        {saveState === 'error' ? <Text style={{ color: c.danger, textAlign: 'center' }}>{t.saveError}</Text> : null}
      </View>

      {checks ? (
        <Card style={{ marginTop: spacing.md, gap: spacing.sm }}>
          {checks.map((item) => (
            <Text key={item.id} style={{ color: item.ok ? c.success : c.warning, fontSize: 14, lineHeight: 20 }}>
              {item.ok ? '✓' : '!'} {fill(t[item.id], item.vars)}
            </Text>
          ))}
        </Card>
      ) : null}

      {criteria && (checks || timeUp) ? (
        <Card style={{ marginTop: spacing.md, gap: spacing.md }}>
          <Text style={{ color: c.text, fontWeight: '800', fontSize: 15 }}>{t.selfScore}</Text>
          <Text style={{ color: c.textMuted, fontSize: 12 }}>{t.scoreHint}</Text>
          {criteria.map((cr) => (
            <View key={cr.name} style={{ gap: 4 }}>
              <Text style={{ color: c.text, fontWeight: '700', fontSize: 14 }}>{cr.name}</Text>
              <Text style={{ color: c.textSecondary, fontSize: 12, lineHeight: 18 }}>{t[cr.key]}</Text>
              <View style={{ flexDirection: 'row' }}>
                {[1, 2, 3, 4, 5].map((n) => (
                  <Pressable key={n} accessibilityRole="button" accessibilityLabel={`${cr.name} ${n}/5`} onPress={() => setRating((p) => ({ ...p, [cr.name]: n }))} style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}>
                    <Text style={{ fontSize: 26, color: n <= (rating[cr.name] ?? 0) ? c.amber : c.textMuted }}>{n <= (rating[cr.name] ?? 0) ? '★' : '☆'}</Text>
                  </Pressable>
                ))}
              </View>
            </View>
          ))}
        </Card>
      ) : null}

      {tpl.model_essay && (checks || timeUp) ? (
        <View style={{ marginTop: spacing.md, gap: spacing.sm }}>
          {!showModel ? (
            <Button title={t.model} variant="secondary" onPress={() => setShowModel(true)} />
          ) : (
            tpl.model_essay.segments.map((seg, i) => {
              const k = categoryColor(seg.category);
              return (
                <View key={i} style={{ borderRadius: radius.md, padding: spacing.md, backgroundColor: k.bg }}>
                  <Text style={{ color: k.ink, fontSize: 15, lineHeight: 23 }}>{seg.text}</Text>
                </View>
              );
            })
          )}
        </View>
      ) : null}
    </>
  );
}

export default function EssayWriteScreen() {
  const { template, draft, n } = useLocalSearchParams<{ template?: string; draft?: string; n?: string }>();
  const templates = useQuery({ queryKey: ['essay-templates'], queryFn: essayApi.templates });
  const phrases = useQuery({ queryKey: ['essay-phrases'], queryFn: essayApi.phrases });
  const saved = useQuery({ queryKey: ['essay-draft', draft, n], queryFn: () => essayApi.draft(draft as string), enabled: !!draft, staleTime: Infinity, gcTime: 0 });
  const tpl = templates.data?.find((x) => x.slug === (template || saved.data?.template_slug));
  const loading = templates.isLoading || phrases.isLoading || (!!draft && saved.isLoading);
  const failed = !loading && (!tpl || !phrases.data || (!!draft && !saved.data));

  return (
    <ScreenContainer>
      {loading ? (
        <Loading />
      ) : failed ? (
        <LoadError onRetry={() => { templates.refetch(); phrases.refetch(); if (draft) saved.refetch(); }} />
      ) : (
        <Editor key={`${tpl!.slug}:${draft ?? ''}:${n ?? ''}`} tpl={tpl!} phrases={phrases.data!} draft={draft ? saved.data! : null} />
      )}
    </ScreenContainer>
  );
}
