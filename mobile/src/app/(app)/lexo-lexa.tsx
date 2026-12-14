// src/app/(app)/lexo-lexa.tsx — "Lexo & Lexa" bölüm ekranı (3 Aralık 2026).
// Web karşılığı: web/src/app/(app)/lexo-lexa/page.tsx. Liste -> bölüm detayı
// (YouTube uygulamasına yönlendirir, kelimeler + "listeme ekle", mini quiz).
import React, { useState } from 'react';
import { ActivityIndicator, Alert, Linking, Modal, Pressable, ScrollView, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useLocale } from '@/i18n';
import { cartoonApi, cartoonT, cartoonStoryT, storyTitle, storyOfSeason, SEASONS_PER_STORY, STORY_COUNT, type CartoonEpisode, type CartoonQuizResult } from '@/api/cartoon';
import { useThemeColors } from '@/hooks/useThemeColors';
import { radius, spacing } from '@/constants/theme';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { BackBar } from '@/components/lexo/BackBar';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { LexoLexaMascot as Mascot } from '@/components/LexoLexaMascot';

export default function LexoLexaScreen() {
  const { locale } = useLocale();
  const s = cartoonT(locale);
  const c = useThemeColors();
  // Çocuk modu yolundan (kids) gelen ?ep=<id> ile bölüm doğrudan açılır; geri 'kids' ekranına döner.
  const { ep } = useLocalSearchParams<{ ep?: string }>();
  const [openId, setOpenId] = useState<string | null>(typeof ep === 'string' && ep ? ep : null);
  const fromKids = typeof ep === 'string' && !!ep;
  const st = cartoonStoryT(locale);
  const [storySel, setStorySel] = useState<number | null>(null);
  const [seasonSel, setSeasonSel] = useState<number | null>(null);
  const list = useQuery({ queryKey: ['cartoon-episodes'], queryFn: cartoonApi.list });

  if (openId) return <EpisodeView id={openId} onBack={() => (fromKids ? router.replace('/(app)/kids-cartoon' as Parameters<typeof router.replace>[0]) : setOpenId(null))} />;
  const items = list.data?.items ?? [];
  // Hikâye (1: S1–S9, 2: S10–S18) -> sezon sekmeleri (hepsi gösterilir, yayında olmayanlar soluk) -> bölümler.
  const published = new Set(items.map((e) => e.season));
  const story = storySel ?? (items[0] ? storyOfSeason(items[0].season) : 0);
  const storyStart = story * SEASONS_PER_STORY + 1;
  const storySeasons = Array.from({ length: SEASONS_PER_STORY }, (_, k) => storyStart + k);
  const newestInStory = [...storySeasons].reverse().find((n) => published.has(n));
  const season = seasonSel !== null && storySeasons.includes(seasonSel) ? seasonSel : (newestInStory ?? storyStart);
  const seasonItems = items.filter((e) => e.season === season);
  const storyHasEpisodes = storySeasons.some((n) => published.has(n));
  const storyHas = (i: number) => i === 0 || items.some((e) => storyOfSeason(e.season) === i);
  const pickStory = (i: number) => { setStorySel(i); setSeasonSel(null); };

  return (
    <ScreenContainer>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
        <View style={{ flexDirection: 'row' }}>
          <Mascot who="lexo" pose="merhaba" size={56} />
          <Mascot who="lexa" pose="mutlu" size={56} style={{ marginLeft: -12 }} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={{ fontSize: 20, fontWeight: '800', color: c.text }}>{s.title}</Text>
          <Text style={{ fontSize: 12, color: c.textMuted }}>{s.subtitle}</Text>
        </View>
      </View>

      {list.isLoading ? (
        <ActivityIndicator color={c.primary} style={{ marginTop: spacing.xxl }} />
      ) : list.isError ? (
        <Text style={{ color: c.danger, marginTop: spacing.lg }}>{s.error}</Text>
      ) : items.length === 0 ? (
        <View style={{ alignItems: 'center', marginTop: spacing.xxl }}>
          <Mascot who="lexo" pose="uykulu" size={110} />
          <Text style={{ color: c.textMuted, marginTop: spacing.md, textAlign: 'center' }}>{s.empty}</Text>
        </View>
      ) : (
        <View style={{ marginTop: spacing.lg }}>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
            {Array.from({ length: STORY_COUNT }, (_, i) => i).map((i) => {
              const active = story === i;
              const hasEps = storyHas(i);
              return (
                <Pressable
                  key={i}
                  onPress={() => pickStory(i)}
                  style={{
                    flexGrow: 1, flexBasis: '30%', padding: spacing.md, borderRadius: radius.lg, borderWidth: 1,
                    borderColor: active ? c.primary : c.border, backgroundColor: active ? c.primary : c.surface,
                  }}
                >
                  <Text style={{ fontSize: 10, fontWeight: '700', letterSpacing: 0.6, color: active ? '#FFFFFFCC' : c.textMuted }}>
                    {st.storyWord} {i + 1}{hasEps ? '' : ` · ${st.soon}`}
                  </Text>
                  <Text style={{ fontSize: 15, fontWeight: '800', marginTop: 2, color: active ? '#FFFFFF' : c.text }}>{storyTitle(st, i)}</Text>
                  <Text style={{ fontSize: 11, marginTop: 2, color: active ? '#FFFFFFCC' : c.textMuted }}>{st.meta}</Text>
                </Pressable>
              );
            })}
          </View>

          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: spacing.sm }} style={{ marginTop: spacing.md }}>
            {storySeasons.map((n) => {
              const active = n === season;
              const has = published.has(n);
              return (
                <Pressable
                  key={n}
                  disabled={!has}
                  onPress={() => setSeasonSel(n)}
                  accessibilityLabel={`${s.season} ${n}`}
                  style={{
                    minWidth: 46, alignItems: 'center', paddingHorizontal: spacing.md, paddingVertical: 8, borderRadius: radius.full, borderWidth: 1,
                    borderStyle: has ? 'solid' : 'dashed', opacity: has ? 1 : 0.45,
                    borderColor: active ? c.primary : c.border, backgroundColor: active ? c.primary : c.surface,
                  }}
                >
                  <Text style={{ color: active ? '#FFFFFF' : c.textSecondary, fontWeight: '700', fontSize: 13 }}>S{n}</Text>
                </Pressable>
              );
            })}
          </ScrollView>

          {storyHasEpisodes ? (
            <>
              <Text style={{ fontSize: 12, color: c.textMuted, marginTop: spacing.sm, marginBottom: spacing.sm }}>
                {s.season} {season} · {seasonItems.length} {s.ep.toLowerCase()}
              </Text>
              <View style={{ gap: spacing.sm }}>
                {seasonItems.map((ep) => (
                  <EpisodeRow key={ep.id} ep={ep} s={s} latest={ep.id === items[0]?.id} onOpen={() => setOpenId(ep.id)} />
                ))}
              </View>
            </>
          ) : (
            <View style={{ alignItems: 'center', marginTop: spacing.lg, padding: spacing.lg, borderRadius: radius.lg, borderWidth: 1, borderStyle: 'dashed', borderColor: c.border }}>
              <Mascot who="lexa" pose="mutlu" size={90} />
              <Text style={{ fontWeight: '700', color: c.text, marginTop: spacing.sm }}>{storyTitle(st, story)}</Text>
              <Text style={{ color: c.textMuted, marginTop: 4, textAlign: 'center' }}>{st.soonStory}</Text>
            </View>
          )}
        </View>
      )}
      <BackBar fallback="/(app)/lexo-lexa-hub" />
    </ScreenContainer>
  );
}

function EpisodeRow({ ep, s, latest, onOpen }: { ep: CartoonEpisode; s: Record<string, string>; latest: boolean; onOpen: () => void }) {
  const c = useThemeColors();
  return (
    <Pressable onPress={onOpen}>
      <Card>
        <Text style={{ fontSize: 11, color: c.textMuted }}>
          {latest ? `${s.latest} · ` : ''}{s.season} {ep.season} · {s.ep} {ep.episode} · {ep.level}
        </Text>
        <Text style={{ fontSize: 15, fontWeight: '700', color: c.text, marginTop: 2 }}>{ep.title}</Text>
        {latest && ep.summary ? <Text style={{ fontSize: 12, color: c.textSecondary, marginTop: 4 }}>{ep.summary}</Text> : null}
        <Text style={{ fontSize: 12, color: c.textMuted, marginTop: 6 }}>
          {ep.word_count} {s.words}{ep.quiz_done ? `  ·  ✅ ${ep.quiz_score}/${ep.quiz_total}` : ''}
        </Text>
      </Card>
    </Pressable>
  );
}

function EpisodeView({ id, onBack }: { id: string; onBack: () => void }) {
  const { locale } = useLocale();
  const s = cartoonT(locale);
  const c = useThemeColors();
  const qc = useQueryClient();
  const [quizOpen, setQuizOpen] = useState(false);
  const q = useQuery({ queryKey: ['cartoon-episode', id], queryFn: () => cartoonApi.get(id) });
  const add = useMutation({
    mutationFn: (wordId: string) => cartoonApi.addWord(id, wordId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['cartoon-episode', id] });
      qc.invalidateQueries({ queryKey: ['words'] });
      Alert.alert(s.addedToast);
    },
  });

  if (q.isLoading) return <ScreenContainer><ActivityIndicator color={c.primary} style={{ marginTop: spacing.xxl }} /><BackBar fallback="/(app)/lexo-lexa-hub" /></ScreenContainer>;
  if (q.isError || !q.data) return <ScreenContainer><Text style={{ color: c.danger }}>{s.error}</Text><BackBar fallback="/(app)/lexo-lexa-hub" /></ScreenContainer>;
  const { episode, words, completion, can_add_words } = q.data;

  return (
    <ScreenContainer>
      <Text style={{ fontSize: 11, color: c.textMuted }}>{s.season} {episode.season} · {s.ep} {episode.episode} · {episode.level}</Text>
      <Text style={{ fontSize: 20, fontWeight: '800', color: c.text }}>{episode.title}</Text>
      {episode.summary ? <Text style={{ fontSize: 13, color: c.textSecondary, marginTop: 4 }}>{episode.summary}</Text> : null}

      {episode.youtube_url ? (
        <View style={{ marginTop: spacing.lg }}>
          <Button title={`▶  ${s.watch}`} onPress={() => Linking.openURL(episode.youtube_url!).catch(() => {})} />
        </View>
      ) : null}

      <Card style={{ marginTop: spacing.lg }}>
        <Text style={{ fontSize: 14, fontWeight: '700', color: c.text, marginBottom: spacing.sm }}>{s.wordsTitle}</Text>
        {words.map((w) => (
          <View key={w.id} style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingVertical: 8 }}>
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 15, fontWeight: '700', color: c.text }}>{w.word}</Text>
              <Text style={{ fontSize: 12, color: c.textMuted }}>{w.definition}</Text>
            </View>
            {can_add_words ? (
              w.in_my_list ? (
                <Text style={{ fontSize: 12, color: c.success }}>✓ {s.added}</Text>
              ) : (
                <Pressable
                  disabled={add.isPending}
                  onPress={() => add.mutate(w.id)}
                  style={{ backgroundColor: c.primary, paddingHorizontal: 12, paddingVertical: 7, borderRadius: radius.md, opacity: add.isPending ? 0.6 : 1 }}
                >
                  <Text style={{ color: '#fff', fontSize: 12, fontWeight: '600' }}>+ {s.addToList}</Text>
                </Pressable>
              )
            ) : null}
          </View>
        ))}
        {!can_add_words ? <Text style={{ fontSize: 11, color: c.textMuted, marginTop: spacing.sm }}>{s.enOnly}</Text> : null}
      </Card>

      <View style={{ marginTop: spacing.lg }}>
        <Button variant="secondary" title={completion ? `${s.retryQuiz} (${completion.score}/${completion.total})` : s.startQuiz} onPress={() => setQuizOpen(true)} />
      </View>

      <Modal visible={quizOpen} animationType="slide" transparent onRequestClose={() => setQuizOpen(false)}>
        <QuizSheet
          episodeId={id}
          onClose={() => {
            setQuizOpen(false);
            qc.invalidateQueries({ queryKey: ['cartoon-episode', id] });
            qc.invalidateQueries({ queryKey: ['cartoon-episodes'] });
            qc.invalidateQueries({ queryKey: ['xp-summary'] });
          }}
        />
      </Modal>
      <BackBar onPress={onBack} />
    </ScreenContainer>
  );
}

function QuizSheet({ episodeId, onClose }: { episodeId: string; onClose: () => void }) {
  const { locale } = useLocale();
  const s = cartoonT(locale);
  const c = useThemeColors();
  const [idx, setIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [result, setResult] = useState<CartoonQuizResult | null>(null);
  const q = useQuery({ queryKey: ['cartoon-quiz', episodeId], queryFn: () => cartoonApi.quiz(episodeId), staleTime: 0, gcTime: 0 });
  const submit = useMutation({
    mutationFn: () => cartoonApi.submitQuiz(episodeId, Object.entries(answers).map(([word_id, definition]) => ({ word_id, definition }))),
    onSuccess: setResult,
  });
  const questions = q.data?.questions ?? [];
  const cur = questions[idx];

  return (
    <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'flex-end' }}>
      <View style={{ backgroundColor: c.surface, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: spacing.lg, maxHeight: '90%' }}>
        <ScrollView>
          {q.isLoading ? <ActivityIndicator color={c.primary} /> : null}
          {result ? (
            <View style={{ alignItems: 'center', gap: spacing.sm }}>
              <Mascot who={result.score === result.total ? 'lexa' : 'lexo'} pose={result.score === result.total ? 'mutlu' : 'dusunuyor'} size={100} />
              <Text style={{ fontSize: 22, fontWeight: '800', color: c.text }}>{s.score}: {result.score}/{result.total}</Text>
              {result.xp_gained > 0 ? <Text style={{ color: c.primary, fontWeight: '700' }}>+{result.xp_gained} {s.xpGained}</Text> : null}
              {result.new_badge ? <Text style={{ color: c.accent, fontWeight: '700' }}>🎬 {s.badgeGained}</Text> : null}
              <View style={{ alignSelf: 'stretch', gap: 4, marginVertical: spacing.sm }}>
                {questions.map((qq) => (
                  <Text key={qq.word_id} style={{ fontSize: 13, color: result.results[qq.word_id] ? c.success : c.danger }}>
                    {result.results[qq.word_id] ? '✓' : '✗'} {qq.word} — {result.correct_definitions[qq.word_id]}
                  </Text>
                ))}
              </View>
              <Button title={s.close} onPress={onClose} />
            </View>
          ) : cur ? (
            <View style={{ gap: spacing.md }}>
              <Text style={{ fontSize: 12, color: c.textMuted }}>{idx + 1}/{questions.length} · {s.quizTitle}</Text>
              <Text style={{ fontSize: 30, fontWeight: '800', color: c.text, textAlign: 'center' }}>{cur.word}</Text>
              {cur.options.map((o) => {
                const picked = answers[cur.word_id] === o;
                return (
                  <Pressable
                    key={o}
                    onPress={() => setAnswers((a) => ({ ...a, [cur.word_id]: o }))}
                    style={{ borderWidth: 2, borderColor: picked ? c.primary : c.border, backgroundColor: picked ? c.primarySoft : 'transparent', borderRadius: radius.md, padding: spacing.md }}
                  >
                    <Text style={{ color: c.text, fontSize: 14 }}>{o}</Text>
                  </Pressable>
                );
              })}
              <Button
                title={idx + 1 < questions.length ? s.next : s.finish}
                disabled={!answers[cur.word_id]}
                loading={submit.isPending}
                onPress={() => (idx + 1 < questions.length ? setIdx(idx + 1) : submit.mutate())}
              />
            </View>
          ) : null}
          {!result && <BackBar onPress={onClose} />}
        </ScrollView>
      </View>
    </View>
  );
}
