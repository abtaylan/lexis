// src/app/(app)/mock.tsx — YDS / YÖKDİL deneme sınavı (web: app/(app)/mock/[type]/page.tsx ile aynı akış).
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, ScrollView, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useLocale } from '@/i18n';
import { isExamLocale } from '@/i18n/examSoon';
import { ComingSoon } from '@/components/exams/ComingSoon';
import { mockT } from '@/i18n/mockStrings';
import { liveApi, mockApi, workshopApi, type MockResult, type MockSessionPayload } from '@/api/mock';
import { useThemeColors } from '@/hooks/useThemeColors';
import { spacing } from '@/constants/theme';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { ScreenNavBar } from '@/components/ui/ScreenNavBar';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import ExamAnalysisPanel from '@/components/exams/ExamAnalysisPanel';

type Stage = 'list' | 'playing' | 'result';
// Sınav dilleri (16 Aralık 2026): YDS beş dilde, YÖKDİL İngilizce/Almanca/Arapça (web ile aynı). Hazır deneme olmayan alan sekmeleri gizlenir.
const EXAM_LANGS: Record<string, string[]> = { yds: ['en', 'de', 'fr', 'ru', 'ar'], yokdil: ['en', 'de', 'ar'] };
const LANG_NAMES: Record<string, Record<string, string>> = {
  tr: { en: 'İngilizce', de: 'Almanca', fr: 'Fransızca', ru: 'Rusça', ar: 'Arapça' },
  en: { en: 'English', de: 'German', fr: 'French', ru: 'Russian', ar: 'Arabic' },
};
const rtl = (s?: string | null) => (s && /[\u0600-\u06FF]/.test(s) ? ({ writingDirection: 'rtl', textAlign: 'right' } as const) : null);
const LET: Record<string, string> = { a: 'A', b: 'B', c: 'C', d: 'D', e: 'E' };
const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.max(0, s % 60)).padStart(2, '0')}`;

function MockScreenInner() {
  const { locale } = useLocale();
  const t = mockT(locale);
  const c = useThemeColors();
  const { type: typeParam, live: liveId, daily: dailyP, short: shortP, cat: catParam, ws: wsP, status: statusP, sim: simP, ids: idsP, lang: langP } = useLocalSearchParams<{ type?: string; live?: string; daily?: string; short?: string; cat?: string; ws?: string; status?: string; sim?: string; ids?: string; lang?: string }>();
  const wsMode = wsP === '1';
  const dailyMode = dailyP === '1' || !!catParam || wsMode;
  const shortNo = Number(shortP) || 0;
  const autoStart = !!liveId || dailyMode || shortNo > 0;
  const exitTo = liveId ? '/(app)/live-exams' : wsMode ? '/(app)/error-workshop' : '/(app)/exam-results';
  const type = typeParam === 'yokdil' ? 'yokdil' : 'yds';
  const langs = EXAM_LANGS[type] ?? ['en'];
  const [lang, setLangState] = useState('en');
  useEffect(() => { AsyncStorage.getItem('mock_lang').then((v) => { if (v && langs.includes(v)) setLangState(v); }).catch(() => {}); }, [type]); // eslint-disable-line react-hooks/exhaustive-deps
  const setLang = (l: string) => { setLangState(l); AsyncStorage.setItem('mock_lang', l).catch(() => {}); };
  const { data: catalog, isLoading } = useQuery({ queryKey: ['mock-catalog', lang], queryFn: () => mockApi.catalog(lang) });
  const [field, setField] = useState('fen');
  const fieldTabs = (() => {
    const all = ['fen', 'saglik', 'sosyal'] as const;
    if (lang === 'en' || !catalog) return [...all];
    const ok = all.filter((f) => (catalog.groups.find((g) => g.exam_type === 'yokdil' && g.field === f)?.ready_count ?? 0) > 0);
    return ok.length ? ok : [...all];
  })();
  useEffect(() => { if (!(fieldTabs as readonly string[]).includes(field)) setField(fieldTabs[0]); }, [fieldTabs.join(','), field]); // eslint-disable-line react-hooks/exhaustive-deps
  const [stage, setStage] = useState<Stage>('list');
  const [sess, setSess] = useState<MockSessionPayload | null>(null);
  const [answers, setAnswers] = useState<Record<string, string | null>>({});
  const [cur, setCur] = useState(0);
  const [left, setLeft] = useState(0);
  const [result, setResult] = useState<MockResult | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const offset = useRef(0);
  const finishing = useRef(false);

  const group = catalog?.groups.find((g) => g.exam_type === type && (type === 'yds' ? g.field === null : g.field === field));

  const finish = useCallback(async (s: MockSessionPayload, a: Record<string, string | null>) => {
    if (finishing.current) return;
    finishing.current = true;
    setBusy(true);
    try {
      const r = await mockApi.finish(s.session_id, a);
      AsyncStorage.removeItem(`mock_${s.session_id}`).catch(() => {});
      setResult(r);
      setStage('result');
    } catch {
      setErr(t.error);
      finishing.current = false;
    } finally {
      setBusy(false);
    }
  }, [t.error]);

  const joined = useRef(false);
  useEffect(() => {
    if (!autoStart || joined.current) return;
    joined.current = true;
    (liveId ? liveApi.join(liveId) : shortNo ? mockApi.start({ exam_type: 'yds', lang, field: null, mock_no: shortNo, kind: 'short' }) : wsMode ? workshopApi.start({ lang: langP || lang, status: statusP || 'pending', category: catParam, exam_type: type, similar_to: simP || undefined, question_ids: idsP ? idsP.split(',') : undefined }) : catParam ? mockApi.categoryStart(catParam, type, langP || lang) : mockApi.dailyStart(langP || lang)).then(async (s) => {
      offset.current = new Date(s.server_now).getTime() - Date.now();
      let saved: Record<string, string | null> = {};
      try { saved = JSON.parse((await AsyncStorage.getItem(`mock_${s.session_id}`)) || '{}'); } catch { /* yok say */ }
      setAnswers(saved); setSess(s); setCur(0); finishing.current = false; setStage('playing');
    }).catch((e: unknown) => {
      const detail = (e as { response?: { data?: { detail?: string } } })?.response?.data?.detail;
      setErr(detail ?? t.liveErr);
    });
  }, [autoStart, liveId, shortNo, t.liveErr]);

  async function start(mock_no: number, kind: 'short' | 'full') {
    setBusy(true);
    setErr(null);
    try {
      const s = await mockApi.start({ exam_type: type, lang, field: type === 'yokdil' ? field : null, mock_no, kind });
      offset.current = new Date(s.server_now).getTime() - Date.now();
      let saved: Record<string, string | null> = {};
      try { saved = JSON.parse((await AsyncStorage.getItem(`mock_${s.session_id}`)) || '{}'); } catch { /* yok say */ }
      setAnswers(saved);
      setSess(s);
      setCur(0);
      finishing.current = false;
      setStage('playing');
    } catch (e: unknown) {
      const status = (e as { response?: { status?: number } })?.response?.status;
      setErr(status === 402 ? t.premium : t.error);
    } finally {
      setBusy(false);
    }
  }

  useEffect(() => {
    if (stage !== 'playing' || !sess) return;
    const tick = () => {
      const rem = Math.round((new Date(sess.ends_at).getTime() - (Date.now() + offset.current)) / 1000);
      setLeft(rem);
      if (rem <= 0) void finish(sess, answers);
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [stage, sess, answers, finish]);

  function pick(qid: string, opt: string) {
    if (!sess) return;
    const next = { ...answers, [qid]: answers[qid] === opt ? null : opt };
    setAnswers(next);
    AsyncStorage.setItem(`mock_${sess.session_id}`, JSON.stringify(next)).catch(() => {});
  }

  if (autoStart && stage === 'list') {
    return (
      <ScreenContainer>
        {err ? (
          <View style={{ marginTop: 60, alignItems: 'center', gap: 12 }}>
            <Text style={{ color: c.danger, textAlign: 'center', fontWeight: '700' }}>{err}</Text>
            <Button title={t.liveBack} onPress={() => router.replace(exitTo as never)} />
          </View>
        ) : <ActivityIndicator style={{ marginTop: 60 }} />}
      </ScreenContainer>
    );
  }

  if (isLoading) return <ScreenContainer><ActivityIndicator style={{ marginTop: 60 }} /></ScreenContainer>;

  if (stage === 'playing' && sess) {
    const q = sess.questions[cur];
    const answered = Object.values(answers).filter(Boolean).length;
    return (
      <ScreenContainer>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: spacing.md }}>
          <Text style={{ color: c.textSecondary, fontWeight: '700' }}>{t.q} {cur + 1}/{sess.questions.length} · {answered} ✓</Text>
          <Text style={{ color: left < 300 ? c.danger : c.warning, fontWeight: '800' }}>{t.left}: {fmt(left)}</Text>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: spacing.md }}>
          {sess.questions.map((x, i) => (
            <Pressable key={x.id} onPress={() => setCur(i)}
              style={{ width: 34, height: 34, borderRadius: 8, marginRight: 6, alignItems: 'center', justifyContent: 'center',
                backgroundColor: i === cur ? c.primary : answers[x.id] ? c.successSoft : c.surface, borderWidth: 1, borderColor: c.border }}>
              <Text style={{ color: i === cur ? '#fff' : c.text, fontWeight: '700', fontSize: 12 }}>{i + 1}</Text>
            </Pressable>
          ))}
        </ScrollView>
        <Card>
          <Text style={{ color: c.textMuted, fontSize: 11, fontWeight: '800', marginBottom: 8 }}>{(t.cats[q.category] ?? q.category).toUpperCase()}</Text>
          {q.passage ? <Text style={[{ color: c.text, backgroundColor: c.primarySoft, padding: 12, borderRadius: 10, marginBottom: 12, lineHeight: 20 }, rtl(q.passage)]}>{q.passage}</Text> : null}
          <Text style={[{ color: c.text, fontSize: 16, fontWeight: '700', marginBottom: 12 }, rtl(q.question_text)]}>{q.question_text}</Text>
          {q.options.map((o) => (
            <Pressable key={o.id} onPress={() => pick(q.id, o.id)}
              style={{ flexDirection: 'row', gap: 10, padding: 12, borderRadius: 12, marginBottom: 8, borderWidth: answers[q.id] === o.id ? 2 : 1,
                borderColor: answers[q.id] === o.id ? c.primary : c.border, backgroundColor: answers[q.id] === o.id ? c.primarySoft : 'transparent' }}>
              <Text style={{ color: c.text, fontWeight: '800' }}>{LET[o.id]}</Text>
              <Text style={[{ color: c.text, flex: 1 }, rtl(o.text)]}>{o.text}</Text>
            </Pressable>
          ))}
        </Card>
        <View style={{ flexDirection: 'row', gap: 8, marginTop: spacing.md }}>
          <View style={{ flex: 1 }}><Button title="‹" variant="secondary" disabled={cur === 0} onPress={() => setCur(cur - 1)} /></View>
          <View style={{ flex: 1 }}><Button title="›" variant="secondary" disabled={cur >= sess.questions.length - 1} onPress={() => setCur(cur + 1)} /></View>
        </View>
        <View style={{ marginTop: spacing.md }}>
          <Button title={t.finish} loading={busy} onPress={() => Alert.alert(t.finish, t.confirm, [{ text: t.no, style: 'cancel' }, { text: t.yes, onPress: () => void finish(sess, answers) }])} />
        </View>
        {err ? <Text style={{ color: c.danger, textAlign: 'center', marginTop: 8 }}>{err}</Text> : null}
      </ScreenContainer>
    );
  }

  if (stage === 'result' && result?.review_locked) {
    return (
      <ScreenContainer>
        <Card style={{ alignItems: 'center' }}>
          <Text style={{ color: c.text, fontSize: 40, fontWeight: '900' }}>{result.score}</Text>
          <Text style={{ color: c.textMuted }}>{t.score} / 100 · {result.correct}/{result.total}</Text>
          <Text style={{ color: c.textSecondary, textAlign: 'center', marginTop: 12 }}>{t.liveLocked}</Text>
        </Card>
        <View style={{ marginTop: spacing.md }}><Button title={t.liveBack} onPress={() => router.replace(exitTo as never)} /></View>
      </ScreenContainer>
    );
  }

  if (stage === 'result' && result) {
    const wrong = (result.review ?? []).filter((r) => !r.is_correct);
    return (
      <ScreenContainer>
        <ScreenNavBar />
        <Card style={{ alignItems: 'center' }}>
          <Text style={{ color: c.text, fontSize: 40, fontWeight: '900' }}>{result.score}</Text>
          <Text style={{ color: c.textMuted }}>{t.score} / 100</Text>
          <View style={{ flexDirection: 'row', gap: 24, marginTop: 12 }}>
            <View style={{ alignItems: 'center' }}><Text style={{ color: c.text, fontWeight: '800' }}>{result.correct}/{result.total}</Text><Text style={{ color: c.textMuted, fontSize: 12 }}>{t.correct}</Text></View>
            <View style={{ alignItems: 'center' }}><Text style={{ color: c.text, fontWeight: '800' }}>{fmt(result.elapsed_sec ?? 0)}</Text><Text style={{ color: c.textMuted, fontSize: 12 }}>{t.time}</Text></View>
            <View style={{ alignItems: 'center' }}><Text style={{ color: c.text, fontWeight: '800' }}>{result.rank ? `${result.rank}/${result.participants}` : '-'}</Text><Text style={{ color: c.textMuted, fontSize: 12 }}>{t.rank}</Text></View>
          </View>
        </Card>
        {result.by_category ? (
          <Card style={{ marginTop: spacing.md }}>
            <Text style={{ color: c.text, fontWeight: '800', marginBottom: 8 }}>{t.byCat}</Text>
            {Object.entries(result.by_category).map(([k, v]) => {
              const pct = v.total ? Math.round((100 * v.correct) / v.total) : 0;
              return (
                <View key={k} style={{ marginBottom: 8 }}>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}><Text style={{ color: c.text, fontSize: 12 }}>{t.cats[k] ?? k}</Text><Text style={{ color: c.text, fontSize: 12, fontWeight: '700' }}>{v.correct}/{v.total}</Text></View>
                  <View style={{ height: 6, borderRadius: 3, backgroundColor: c.border }}><View style={{ height: 6, borderRadius: 3, width: `${pct}%`, backgroundColor: pct >= 70 ? c.success : pct >= 40 ? c.warning : c.danger }} /></View>
                </View>
              );
            })}
          </Card>
        ) : null}
        {result.analysis ? <ExamAnalysisPanel a={result.analysis} /> : null}
        <View style={{ marginTop: spacing.md }}><Button title={t.analysis} onPress={() => router.push('/(app)/exam-results')} /></View>
        <Text style={{ color: c.text, fontWeight: '800', marginTop: spacing.lg, marginBottom: 8 }}>{t.review} ({wrong.length})</Text>
        {wrong.map((r) => (
          <Card key={r.id} style={{ marginBottom: 8 }}>
            {r.passage ? <Text style={[{ color: c.textSecondary, fontSize: 12, marginBottom: 6 }, rtl(r.passage)]}>{r.passage}</Text> : null}
            <Text style={[{ color: c.text, fontWeight: '700' }, rtl(r.question_text)]}>{r.position}. {r.question_text}</Text>
            <Text style={{ color: c.textSecondary, fontSize: 12, marginTop: 6 }}>{t.yours}: {r.selected ? LET[r.selected] : t.empty} · {t.right}: {LET[r.correct_option]}</Text>
            {r.explanation ? <Text style={{ color: c.textSecondary, fontSize: 12, marginTop: 4 }}>{r.explanation}</Text> : null}
          </Card>
        ))}
        <View style={{ marginTop: spacing.md }}><Button title={t.back} variant="secondary" onPress={() => { if (autoStart) { router.replace(exitTo as never); return; } setStage('list'); setResult(null); }} /></View>
      </ScreenContainer>
    );
  }

  const mocks = group?.mocks ?? [];
  const readyN = mocks.filter((m) => m.ready).length;
  const doneN = mocks.filter((m) => m.best_full != null || m.best_short != null).length;
  const bests = mocks.map((m) => m.best_full).filter((x): x is number => x != null);
  const bestAll = bests.length ? Math.max(...bests) : null;
  const hues = ['#378ADD', '#7B5CFA', '#10B981', '#F59E0B', '#EF4444', '#06B6D4', '#EC4899', '#84CC16', '#0EA5E9', '#A855F7', '#14B8A6', '#F97316'];
  const bp = catalog?.blueprint?.[type] ?? [];
  const bpTotal = bp.reduce((x, y) => x + y.count, 0) || 1;
  const Chip = ({ v, l }: { v: string; l: string }) => (
    <View style={{ width: '48%', backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 12, paddingVertical: 8, alignItems: 'center' }}>
      <Text style={{ color: '#fff', fontSize: 18, fontWeight: '900' }}>{v}</Text>
      <Text style={{ color: 'rgba(255,255,255,0.6)', fontSize: 10 }}>{l.toUpperCase()}</Text>
    </View>
  );
  return (
    <ScreenContainer>
      <ScreenNavBar />
      <View style={{ borderRadius: 24, padding: 18, backgroundColor: '#16214d' }}>
        <Text style={{ color: 'rgba(255,255,255,0.5)', fontSize: 10, fontWeight: '800', letterSpacing: 1 }}>ÖSYM · {type === 'yds' ? 'YABANCI DİL SINAVI' : 'YÖKDİL'}</Text>
        <Text style={{ color: '#fff', fontSize: 22, fontWeight: '900', marginTop: 4 }}>{type === 'yds' ? t.yds : t.yokdil}</Text>
        <Text style={{ color: 'rgba(255,255,255,0.7)', fontSize: 13, marginTop: 6 }}>{t.sub}</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 14, justifyContent: 'space-between' }}>
          <Chip v={String(catalog?.total ?? 80)} l={t.statQ} />
          <Chip v={`180 ${t.minU}`} l={t.statTime} />
          <Chip v="5" l={t.statOpts} />
          <Chip v="0" l={t.statPenalty} />
        </View>
      </View>
      {langs.length > 1 ? (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: spacing.md }}>
          {langs.map((l) => (
            <Pressable key={l} onPress={() => setLang(l)} style={{ paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999, backgroundColor: lang === l ? c.primary : c.border }}>
              <Text style={{ color: lang === l ? '#fff' : c.textMuted, fontWeight: '800' }}>{(LANG_NAMES[locale === 'tr' ? 'tr' : 'en'] ?? LANG_NAMES.en)[l]}</Text>
            </Pressable>
          ))}
        </View>
      ) : null}
      {type === 'yokdil' ? (
        <View style={{ flexDirection: 'row', gap: 6, marginTop: spacing.md, padding: 5, borderRadius: 16, backgroundColor: c.border }}>
          {fieldTabs.map((f) => (
            <Pressable key={f} onPress={() => setField(f)} style={{ flex: 1, paddingVertical: 10, borderRadius: 12, alignItems: 'center', backgroundColor: field === f ? c.surface : 'transparent' }}>
              <Text style={{ color: field === f ? c.primary : c.textMuted, fontWeight: '800' }}>{t.fields[f]}</Text>
            </Pressable>
          ))}
        </View>
      ) : null}
      <View style={{ flexDirection: 'row', gap: 8, marginTop: spacing.md }}>
        {[[`${readyN}/${mocks.length || 25}`, t.readyLabel], [String(doneN), t.doneLabel], [bestAll != null ? String(bestAll) : '-', t.best]].map(([v, l]) => (
          <Card key={l} style={{ flex: 1, alignItems: 'center' }}>
            <Text style={{ color: c.text, fontSize: 18, fontWeight: '900' }}>{v}</Text>
            <Text style={{ color: c.textMuted, fontSize: 10 }}>{l}</Text>
          </Card>
        ))}
      </View>
      {err ? <Text style={{ color: c.danger, marginTop: 8 }}>{err}</Text> : null}
      {group && group.ready_count === 0 ? <Text style={{ color: c.warning, marginTop: 12 }}>{t.noneReady}</Text> : null}
      <View style={{ marginTop: spacing.md, gap: 10 }}>
        {mocks.map((m) => (
          <Card key={m.mock_no} style={{ opacity: m.ready ? 1 : 0.55 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <View style={{ width: 46, height: 46, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: m.ready ? hues[(m.mock_no - 1) % hues.length] : '#9CA3AF' }}>
                <Text style={{ color: '#fff', fontSize: 18, fontWeight: '900' }}>{m.mock_no}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ color: c.text, fontWeight: '800' }}>{t.mock} {m.mock_no}</Text>
                <Text style={{ color: c.textMuted, fontSize: 11 }}>{t.mockMeta}</Text>
              </View>
              <Text style={{ color: m.ready ? (m.best_full != null ? c.success : c.primary) : c.textMuted, fontSize: 11, fontWeight: '800' }}>
                {!m.ready ? t.preparing : m.best_full != null ? `${t.best}: ${m.best_full}` : m.best_short != null ? `${t.short}: ${m.best_short}` : t.newLabel}
              </Text>
            </View>
            <View style={{ flexDirection: 'row', gap: 8, marginTop: 12 }}>
              <View style={{ flex: 1 }}><Button title={t.short} variant="secondary" disabled={!m.ready || busy} onPress={() => start(m.mock_no, 'short')} /></View>
              <View style={{ flex: 1 }}><Button title={`${catalog?.is_premium ? '' : '🔒 '}${t.full}`} disabled={!m.ready || busy} onPress={() => start(m.mock_no, 'full')} /></View>
            </View>
          </Card>
        ))}
      </View>
      {bp.length > 0 ? (
        <Card style={{ marginTop: spacing.lg }}>
          <Text style={{ color: c.text, fontWeight: '800' }}>{t.distTitle}</Text>
          <Text style={{ color: c.textMuted, fontSize: 11, marginTop: 2 }}>{t.distNote}</Text>
          <View style={{ flexDirection: 'row', height: 10, borderRadius: 5, overflow: 'hidden', marginTop: 10 }}>
            {bp.map((b, i) => <View key={b.category} style={{ width: `${(100 * b.count) / bpTotal}%`, backgroundColor: hues[i % hues.length] }} />)}
          </View>
          {bp.map((b, i) => (
            <View key={b.category} style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 6 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}><View style={{ width: 9, height: 9, borderRadius: 5, backgroundColor: hues[i % hues.length] }} /><Text style={{ color: c.text, fontSize: 12 }}>{t.cats[b.category] ?? b.category}</Text></View>
              <Text style={{ color: c.text, fontWeight: '800', fontSize: 12 }}>{b.count}</Text>
            </View>
          ))}
        </Card>
      ) : null}
    </ScreenContainer>
  );
}

export default function MockScreen() {
  const { locale } = useLocale();
  return isExamLocale(locale) ? <MockScreenInner /> : <ComingSoon name="YDS / YÖKDİL" />;
}
