// src/app/(app)/cert-mock.tsx — Diğer Sınavlar tam deneme (IELTS / TOEFL), web: app/(app)/cert-mock/[exam]/page.tsx ile aynı akış.
// Bölümler sırayla açılır, her bölümün süresi ayrıdır; dinleme metni cihazın sesli okumasıyla (expo-speech) çalınır.
// Yazma bölümü yapay zekâ ile puanlanmaz: sonuçta model cevap ve kriter listesiyle kendini değerlendirme yapılır.
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import * as Speech from 'expo-speech';
import { useQuery } from '@tanstack/react-query';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useLocale } from '@/i18n';
import { isExamLocale } from '@/i18n/examSoon';
import { ttsLang } from '@/lib/gameText';
import { ComingSoon } from '@/components/exams/ComingSoon';
import ExamAnalysisPanel from '@/components/exams/ExamAnalysisPanel';
import { certMockApi, type CertQuestion, type CertResult, type CertSessionPayload } from '@/api/mock';
import { useThemeColors } from '@/hooks/useThemeColors';
import { spacing } from '@/constants/theme';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { ScreenNavBar } from '@/components/ui/ScreenNavBar';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';

type Stage = 'list' | 'playing' | 'result';
type SecKey = 'reading' | 'listening' | 'writing';

// Tam denemesi olan sınavlar ve dilleri (sesli okuma dili için)
const CERT_LANG: Record<string, string> = { ielts: 'en', toefl: 'en', goethe: 'de', testdaf: 'de', dele: 'es', siele: 'es', delf: 'fr', tcf: 'fr', celi: 'it', cils: 'it', jlpt: 'ja', hsk: 'zh', topik: 'ko', nt2: 'nl', caple: 'pt', celpe_bras: 'pt', torfl: 'ru', arabic_prof: 'ar' };

const S = {
  tr: {
    sub: 'Gerçek sınav düzeninde: bölümler sırayla açılır, her bölümün süresi ayrıdır, geri dönüş yoktur. Konuşma bölümü yoktur.',
    kicker: 'Uluslararası sertifika sınavı · Tam deneme', readyL: 'Hazır deneme', startedL: 'Başladığın', dist: 'Sınav bölümleri', mock: 'Deneme', best: 'En iyi', preparing: 'Hazırlanıyor', newL: 'Yeni', start: 'Başla', min: 'dk', items: 'madde',
    premium: 'Bu deneme premium üyelere açıktır.', none: 'Henüz hazır deneme yok; hazırlandıkça burada görünecek.',
    err: 'Bir sorun oluştu, tekrar dene.', left: 'Bölüm süresi', sec: 'Bölüm', nextSec: 'Sonraki bölüme geç', finish: 'Sınavı bitir',
    confirmNext: 'Sonraki bölüme geçince bu bölüme geri dönemezsin. Devam edilsin mi?', confirmFinish: 'Sınavı bitirmek istiyor musun?',
    yes: 'Evet', no: 'Hayır', timeUp: 'Süre doldu, sonraki bölüme geçildi.',
    play: 'Dinle', playing: 'Çalıyor…', stop: 'Durdur', playsLeft: 'Kalan dinleme hakkı', listenHint: 'Metin gerçek sınavdaki gibi gizlidir. Çalma hakkın sınırlıdır.',
    words: 'kelime', minWords: 'En az', writeHere: 'Cevabını buraya yaz…', locked: 'Süre bitti, bu bölüm kilitlendi.',
    score: 'Puan', correct: 'Doğru', time: 'Süre', writingNote: 'Yazma bölümü puana dahil değildir.',
    review: 'Soru soru inceleme', onlyWrong: 'Sadece yanlışlar', all: 'Tümü', yours: 'Cevabın', right: 'Doğru', empty: 'Boş', expl: 'Açıklama',
    transcript: 'Dinleme metni', writingTitle: 'Yazma değerlendirmesi', yourText: 'Senin metnin', criteria: 'Kendini değerlendir: kriterleri işaretle',
    model: 'Örnek cevap', showModel: 'Örnek cevabı göster', hideModel: 'Örnek cevabı gizle', crit: 'kriter sağlandı',
    modelHint: 'Önce kendi metnini kriterlere göre değerlendir, sonra örnek cevaba bak. Örnek cevap tek doğru değildir; yapıya ve dile bak.',
    again: 'Denemelere dön', cats: { reading: 'Okuma', listening: 'Dinleme', writing: 'Yazma', structure: 'Cümle kurma' } as Record<string, string>,
  },
  en: {
    sub: 'Real exam order: sections open one by one, each has its own timer, and you cannot go back. There is no speaking section.',
    kicker: 'International certificate exam · Full mock', readyL: 'Ready mocks', startedL: 'Started', dist: 'Exam sections', mock: 'Mock', best: 'Best', preparing: 'Being prepared', newL: 'New', start: 'Start', min: 'min', items: 'items',
    premium: 'This mock is for premium members.', none: 'No mock is ready yet; they will appear here as they are prepared.',
    err: 'Something went wrong, try again.', left: 'Section time', sec: 'Section', nextSec: 'Go to next section', finish: 'Finish exam',
    confirmNext: 'You cannot return to this section after moving on. Continue?', confirmFinish: 'Finish the exam?',
    yes: 'Yes', no: 'No', timeUp: 'Time is up, moved to the next section.',
    play: 'Play', playing: 'Playing…', stop: 'Stop', playsLeft: 'Plays left', listenHint: 'The transcript is hidden, as in the real exam. Plays are limited.',
    words: 'words', minWords: 'At least', writeHere: 'Write your answer here…', locked: 'Time is up, this section is locked.',
    score: 'Score', correct: 'Correct', time: 'Time', writingNote: 'The writing section is not included in the score.',
    review: 'Question review', onlyWrong: 'Wrong only', all: 'All', yours: 'Your answer', right: 'Correct', empty: 'Blank', expl: 'Explanation',
    transcript: 'Transcript', writingTitle: 'Writing review', yourText: 'Your text', criteria: 'Self-check: tick the criteria you met',
    model: 'Model answer', showModel: 'Show model answer', hideModel: 'Hide model answer', crit: 'criteria met',
    modelHint: 'Check your own text against the criteria first, then read the model. It is not the only correct answer; look at structure and language.',
    again: 'Back to mocks', cats: { reading: 'Reading', listening: 'Listening', writing: 'Writing', structure: 'Sentence building' } as Record<string, string>,
  },
};

const LET: Record<string, string> = { a: 'A', b: 'B', c: 'C', d: 'D', e: 'E' };
const fmt = (sec: number) => `${Math.floor(Math.max(0, sec) / 60)}:${String(Math.max(0, sec) % 60).padStart(2, '0')}`;
const secOf = (cat: string): SecKey => (cat === 'listening' ? 'listening' : cat === 'writing' || cat === 'structure' ? 'writing' : 'reading');
const MAX_PLAYS = 2;
const isMcq = (o: CertQuestion['options']): o is { id: string; text: string }[] => Array.isArray(o);

// "Konuşmacı: metin" satırlarındaki konuşmacı adını sesli okumadan çıkar; cümlelere böl.
function speechChunks(text: string): string[] {
  const clean = text.split('\n').map((l) => l.replace(/^[A-Z][A-Za-z ]{0,20}:\s+/, '')).join(' ');
  return clean.split(/(?<=[.!?])\s+/).map((x) => x.trim()).filter(Boolean);
}

function TableText({ text, color, border }: { text: string; color: string; border: string }) {
  const lines = text.split('\n');
  const rows = lines.filter((l) => l.includes(' | ')).map((l) => l.split(' | ').map((x) => x.trim()));
  if (rows.length < 2) return <Text style={{ color, lineHeight: 20 }}>{text}</Text>;
  const title = lines.find((l) => l.trim() && !l.includes(' | '));
  return (
    <View>
      {title ? <Text style={{ color, fontWeight: '700', marginBottom: 6 }}>{title}</Text> : null}
      {rows.map((r, i) => (
        <View key={i} style={{ flexDirection: 'row', borderWidth: 1, borderColor: border, borderTopWidth: i === 0 ? 1 : 0 }}>
          {r.map((x, j) => <Text key={j} style={{ flex: 1, color, padding: 6, fontSize: 12, fontWeight: i === 0 ? '800' : '400' }}>{x}</Text>)}
        </View>
      ))}
    </View>
  );
}

function CertScreenInner() {
  const { exam: examParam } = useLocalSearchParams<{ exam?: string }>();
  const exam = examParam && examParam in CERT_LANG ? examParam : 'ielts';
  const { locale } = useLocale();
  const t = locale === 'tr' ? S.tr : S.en;
  const c = useThemeColors();
  const { data: catalog, isLoading } = useQuery({ queryKey: ['cert-catalog'], queryFn: () => certMockApi.catalog() });
  const info = catalog?.exams.find((e) => e.exam === exam);
  const [stage, setStage] = useState<Stage>('list');
  const [sess, setSess] = useState<CertSessionPayload | null>(null);
  const [answers, setAnswers] = useState<Record<string, string | null>>({});
  const [secIdx, setSecIdx] = useState(0);
  const [secStart, setSecStart] = useState(0);
  const [cur, setCur] = useState(0);
  const [left, setLeft] = useState(0);
  const [result, setResult] = useState<CertResult | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [wrongOnly, setWrongOnly] = useState(true);
  const [ticks, setTicks] = useState<Record<string, boolean>>({});
  const [showModel, setShowModel] = useState<Record<string, boolean>>({});
  const [playingKey, setPlayingKey] = useState<string | null>(null);
  const [plays, setPlays] = useState<Record<string, number>>({});
  const offset = useRef(0);
  const finishing = useRef(false);
  const stateKey = (sid: string) => `cert_${sid}`;

  const saveState = useCallback((sid: string, a: Record<string, string | null>, idx: number, start: number) => {
    AsyncStorage.setItem(stateKey(sid), JSON.stringify({ a, idx, start })).catch(() => {});
  }, []);

  const stopPlay = useCallback(() => { Speech.stop(); setPlayingKey(null); }, []);
  useEffect(() => () => { Speech.stop(); }, []);

  const finish = useCallback(async (s: CertSessionPayload, a: Record<string, string | null>) => {
    if (finishing.current) return;
    finishing.current = true;
    setBusy(true);
    try {
      Speech.stop();
      const r = await certMockApi.finish(s.session_id, a);
      AsyncStorage.removeItem(stateKey(s.session_id)).catch(() => {});
      setResult(r);
      setStage('result');
    } catch {
      setErr(t.err);
      finishing.current = false;
    } finally {
      setBusy(false);
    }
  }, [t.err]);

  async function startMock(no: number) {
    setBusy(true);
    setErr(null);
    try {
      const s = await certMockApi.start({ exam, mock_no: no });
      offset.current = new Date(s.server_now).getTime() - Date.now();
      let saved: { a?: Record<string, string | null>; idx?: number; start?: number } = {};
      try { saved = JSON.parse((await AsyncStorage.getItem(stateKey(s.session_id))) || '{}'); } catch { /* yok say */ }
      setAnswers(saved.a ?? {});
      setSecIdx(saved.idx ?? 0);
      setSecStart(saved.start ?? new Date(s.server_now).getTime());
      setCur(0);
      setSess(s);
      setNotice(null);
      finishing.current = false;
      setStage('playing');
    } catch (e: unknown) {
      const status = (e as { response?: { status?: number } })?.response?.status;
      setErr(status === 402 ? t.premium : t.err);
    } finally {
      setBusy(false);
    }
  }

  const secQs = useMemo(() => {
    if (!sess) return [] as CertQuestion[];
    const key = sess.sections[secIdx]?.key;
    return sess.questions.filter((q) => secOf(q.category) === key).sort((a, b) => a.position - b.position);
  }, [sess, secIdx]);

  const advance = useCallback((auto: boolean) => {
    if (!sess) return;
    Speech.stop();
    setPlayingKey(null);
    if (secIdx >= sess.sections.length - 1) { void finish(sess, answers); return; }
    const idx = secIdx + 1;
    const start = Date.now() + offset.current;
    setSecIdx(idx);
    setSecStart(start);
    setCur(0);
    setNotice(auto ? t.timeUp : null);
    saveState(sess.session_id, answers, idx, start);
  }, [sess, secIdx, answers, finish, saveState, t.timeUp]);

  useEffect(() => {
    if (stage !== 'playing' || !sess) return;
    const sec = sess.sections[secIdx];
    const tick = () => {
      const now = Date.now() + offset.current;
      const rem = Math.round((secStart + sec.minutes * 60000 - now) / 1000);
      setLeft(rem);
      if (now >= new Date(sess.ends_at).getTime()) { void finish(sess, answers); return; }
      if (rem <= 0) advance(true);
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [stage, sess, secIdx, secStart, answers, finish, advance]);

  function setAns(qid: string, v: string | null) {
    if (!sess) return;
    const next = { ...answers, [qid]: v };
    setAnswers(next);
    saveState(sess.session_id, next, secIdx, secStart);
  }

  function play(groupKey: string, text: string) {
    Speech.stop();
    const chunks = speechChunks(text);
    setPlays((p) => ({ ...p, [groupKey]: (p[groupKey] ?? 0) + 1 }));
    setPlayingKey(groupKey);
    chunks.forEach((ch, i) => {
      Speech.speak(ch, { language: CERT_LANG[exam] === 'en' ? 'en-GB' : ttsLang(CERT_LANG[exam]), rate: 0.95, onDone: i === chunks.length - 1 ? () => setPlayingKey(null) : undefined, onStopped: () => setPlayingKey(null), onError: () => setPlayingKey(null) });
    });
  }

  if (isLoading) return <ScreenContainer><ActivityIndicator style={{ marginTop: 60 }} /></ScreenContainer>;

  // ── Sınav ──
  if (stage === 'playing' && sess) {
    const sec = sess.sections[secIdx];
    const q = secQs[cur];
    const isLast = secIdx >= sess.sections.length - 1;
    const locked = left <= 0;
    const gk = q?.group_key ?? q?.id ?? '';
    const used = plays[gk] ?? 0;
    const o = q ? q.options : [];
    return (
      <ScreenContainer>
        <View style={{ padding: 12, borderRadius: 14, backgroundColor: '#16214d', marginBottom: spacing.md }}>
          <Text style={{ color: '#fff', fontWeight: '800' }}>{t.sec} {secIdx + 1}/{sess.sections.length}: {sec.label}</Text>
          <Text style={{ color: left < 120 ? '#FCA5A5' : 'rgba(255,255,255,0.8)', fontWeight: '800', marginTop: 4 }}>{t.left}: {fmt(left)}</Text>
        </View>
        {notice ? <Text style={{ color: c.warning, marginBottom: 8 }}>{notice}</Text> : null}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: spacing.md }}>
          {secQs.map((x, i) => (
            <Pressable key={x.id} onPress={() => setCur(i)}
              style={{ width: 34, height: 34, borderRadius: 8, marginRight: 6, alignItems: 'center', justifyContent: 'center',
                backgroundColor: i === cur ? c.primary : answers[x.id] ? c.successSoft : c.surface, borderWidth: 1, borderColor: c.border }}>
              <Text style={{ color: i === cur ? '#fff' : c.text, fontWeight: '700', fontSize: 12 }}>{i + 1}</Text>
            </Pressable>
          ))}
        </ScrollView>
        {q ? (
          <Card>
            {sec.key === 'reading' && q.passage ? <Text style={{ color: c.text, backgroundColor: c.primarySoft, padding: 12, borderRadius: 10, marginBottom: 12, lineHeight: 20 }}>{q.passage}</Text> : null}
            {sec.key === 'listening' && q.passage ? (
              <View style={{ padding: 12, borderRadius: 12, backgroundColor: c.primarySoft, marginBottom: 12 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                  {playingKey === gk
                    ? <Button title={t.stop} variant="secondary" onPress={stopPlay} />
                    : <Button title={`▶ ${t.play}`} disabled={used >= MAX_PLAYS} onPress={() => play(gk, q.passage!)} />}
                  <Text style={{ color: c.textSecondary, fontSize: 12, flex: 1 }}>{playingKey === gk ? t.playing : `${t.playsLeft}: ${Math.max(0, MAX_PLAYS - used)}`}</Text>
                </View>
                <Text style={{ color: c.textMuted, fontSize: 11, marginTop: 8 }}>{t.listenHint}</Text>
              </View>
            ) : null}
            {sec.key === 'writing' && !isMcq(o) ? (
              <>
                <Text style={{ color: c.text, fontWeight: '700', marginBottom: 10 }}>{q.question_text}</Text>
                {q.passage ? <View style={{ padding: 10, borderRadius: 10, backgroundColor: c.primarySoft, marginBottom: 10 }}><TableText text={q.passage} color={c.text} border={c.border} /></View> : null}
                {(() => {
                  const mw = (o as { min_words?: number }).min_words;
                  const txt = answers[q.id] ?? '';
                  const wc = (txt.match(/[\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af]/g) || []).length + (txt.replace(/[\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af]/g, ' ').trim() ? txt.replace(/[\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af]/g, ' ').trim().split(/\s+/).length : 0);
                  return (
                    <>
                      <TextInput multiline editable={!locked} value={txt} onChangeText={(v) => setAns(q.id, v)} placeholder={t.writeHere} placeholderTextColor={c.textMuted}
                        textAlignVertical="top" style={{ minHeight: 260, borderWidth: 1, borderColor: c.border, borderRadius: 12, padding: 12, color: c.text, backgroundColor: locked ? c.border : 'transparent' }} />
                      <Text style={{ color: mw && wc < mw ? c.warning : c.success, fontSize: 12, marginTop: 4 }}>{wc} {t.words}{mw ? ` · ${t.minWords} ${mw}` : ''}{locked ? ` · ${t.locked}` : ''}</Text>
                    </>
                  );
                })()}
              </>
            ) : (
              <>
                <Text style={{ color: c.textMuted, fontSize: 11, fontWeight: '800', marginBottom: 8 }}>{(t.cats[q.category] ?? q.category).toUpperCase()}</Text>
                {sec.key === 'writing' && q.passage ? <Text style={{ color: c.text, backgroundColor: c.primarySoft, padding: 12, borderRadius: 10, marginBottom: 12 }}>{q.passage}</Text> : null}
                <Text style={{ color: c.text, fontSize: 16, fontWeight: '700', marginBottom: 12 }}>{q.question_text}</Text>
                {isMcq(o) && o.map((op) => (
                  <Pressable key={op.id} onPress={() => setAns(q.id, answers[q.id] === op.id ? null : op.id)}
                    style={{ flexDirection: 'row', gap: 10, padding: 12, borderRadius: 12, marginBottom: 8, borderWidth: answers[q.id] === op.id ? 2 : 1,
                      borderColor: answers[q.id] === op.id ? c.primary : c.border, backgroundColor: answers[q.id] === op.id ? c.primarySoft : 'transparent' }}>
                    <Text style={{ color: c.text, fontWeight: '800' }}>{LET[op.id]}</Text>
                    <Text style={{ color: c.text, flex: 1 }}>{op.text}</Text>
                  </Pressable>
                ))}
              </>
            )}
          </Card>
        ) : null}
        <View style={{ flexDirection: 'row', gap: 8, marginTop: spacing.md }}>
          <View style={{ flex: 1 }}><Button title="‹" variant="secondary" disabled={cur === 0} onPress={() => setCur(cur - 1)} /></View>
          <View style={{ flex: 1 }}><Button title="›" variant="secondary" disabled={cur >= secQs.length - 1} onPress={() => setCur(cur + 1)} /></View>
        </View>
        <View style={{ marginTop: spacing.md }}>
          <Button title={isLast ? t.finish : t.nextSec} loading={busy}
            onPress={() => Alert.alert(isLast ? t.finish : t.nextSec, isLast ? t.confirmFinish : t.confirmNext, [{ text: t.no, style: 'cancel' }, { text: t.yes, onPress: () => advance(false) }])} />
        </View>
        {err ? <Text style={{ color: c.danger, textAlign: 'center', marginTop: 8 }}>{err}</Text> : null}
      </ScreenContainer>
    );
  }

  // ── Sonuç ──
  if (stage === 'result' && result) {
    const rev = result.review.filter((r) => !wrongOnly || !r.is_correct);
    return (
      <ScreenContainer>
        <ScreenNavBar />
        <Card style={{ alignItems: 'center' }}>
          <Text style={{ color: c.text, fontSize: 40, fontWeight: '900' }}>{result.score}</Text>
          <Text style={{ color: c.textMuted }}>{t.score} / 100</Text>
          <View style={{ flexDirection: 'row', gap: 24, marginTop: 12 }}>
            <View style={{ alignItems: 'center' }}><Text style={{ color: c.text, fontWeight: '800' }}>{result.correct}/{result.total}</Text><Text style={{ color: c.textMuted, fontSize: 12 }}>{t.correct}</Text></View>
            <View style={{ alignItems: 'center' }}><Text style={{ color: c.text, fontWeight: '800' }}>{fmt(result.elapsed_sec ?? 0)}</Text><Text style={{ color: c.textMuted, fontSize: 12 }}>{t.time}</Text></View>
          </View>
          {result.writing.length > 0 ? <Text style={{ color: c.textMuted, fontSize: 11, marginTop: 10 }}>{t.writingNote}</Text> : null}
        </Card>
        {result.analysis ? <ExamAnalysisPanel a={result.analysis} /> : null}

        {result.writing.length > 0 ? (
          <Card style={{ marginTop: spacing.md }}>
            <Text style={{ color: c.text, fontWeight: '800' }}>{t.writingTitle}</Text>
            <Text style={{ color: c.textMuted, fontSize: 11, marginTop: 2, marginBottom: 10 }}>{t.modelHint}</Text>
            {result.writing.map((w) => {
              const done = w.rubric.filter((_, i) => ticks[`${w.id}-${i}`]).length;
              return (
                <View key={w.id} style={{ marginBottom: 18 }}>
                  <Text style={{ color: c.text, fontWeight: '700', marginBottom: 6 }}>{w.prompt}</Text>
                  {w.data ? <View style={{ padding: 10, borderRadius: 10, backgroundColor: c.primarySoft, marginBottom: 8 }}><TableText text={w.data} color={c.text} border={c.border} /></View> : null}
                  <Text style={{ color: c.textMuted, fontSize: 11, fontWeight: '800' }}>{t.yourText} · {w.word_count} {t.words}{w.min_words ? ` / ${w.min_words}` : ''}</Text>
                  <Text style={{ color: c.text, backgroundColor: c.primarySoft, padding: 10, borderRadius: 10, marginTop: 4 }}>{w.text || '—'}</Text>
                  <Text style={{ color: c.textSecondary, fontSize: 12, fontWeight: '800', marginTop: 12 }}>{t.criteria} ({done}/{w.rubric.length} {t.crit})</Text>
                  {w.rubric.map((r, i) => {
                    const k = `${w.id}-${i}`;
                    return (
                      <Pressable key={k} onPress={() => setTicks({ ...ticks, [k]: !ticks[k] })} style={{ flexDirection: 'row', gap: 8, marginTop: 6 }}>
                        <Text style={{ color: ticks[k] ? c.success : c.textMuted, fontSize: 16 }}>{ticks[k] ? '☑' : '☐'}</Text>
                        <Text style={{ color: c.textSecondary, fontSize: 12, flex: 1 }}>{r}</Text>
                      </Pressable>
                    );
                  })}
                  {w.model_answer ? (
                    <>
                      <Pressable onPress={() => setShowModel({ ...showModel, [w.id]: !showModel[w.id] })} style={{ marginTop: 10 }}>
                        <Text style={{ color: c.primary, fontWeight: '800', fontSize: 12 }}>{showModel[w.id] ? t.hideModel : t.showModel}</Text>
                      </Pressable>
                      {showModel[w.id] ? <Text style={{ color: c.text, backgroundColor: c.successSoft, padding: 10, borderRadius: 10, marginTop: 6 }}><Text style={{ fontWeight: '800' }}>{t.model}:{'\n\n'}</Text>{w.model_answer}</Text> : null}
                    </>
                  ) : null}
                </View>
              );
            })}
          </Card>
        ) : null}

        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: spacing.lg, marginBottom: 8 }}>
          <Text style={{ color: c.text, fontWeight: '800' }}>{t.review}</Text>
          <Pressable onPress={() => setWrongOnly(!wrongOnly)}><Text style={{ color: c.primary, fontWeight: '800', fontSize: 12 }}>{wrongOnly ? t.all : t.onlyWrong}</Text></Pressable>
        </View>
        {rev.map((r) => (
          <Card key={r.id} style={{ marginBottom: 8 }}>
            <Text style={{ color: r.is_correct ? c.success : c.danger, fontSize: 11, fontWeight: '800' }}>{r.is_correct ? '✓' : '✗'} {r.position}. {t.cats[r.category] ?? r.category}</Text>
            {r.passage ? <Text style={{ color: c.textSecondary, fontSize: 12, marginTop: 6 }}><Text style={{ fontWeight: '800' }}>{r.category === 'listening' ? t.transcript : 'Text'}: </Text>{r.passage}</Text> : null}
            <Text style={{ color: c.text, fontWeight: '700', marginTop: 6 }}>{r.question_text}</Text>
            <Text style={{ color: c.textSecondary, fontSize: 12, marginTop: 6 }}>{t.yours}: {r.selected ? `${LET[r.selected]}. ${r.options.find((x) => x.id === r.selected)?.text ?? ''}` : t.empty}</Text>
            <Text style={{ color: c.textSecondary, fontSize: 12 }}>{t.right}: {LET[r.correct_option]}. {r.options.find((x) => x.id === r.correct_option)?.text}</Text>
            {r.explanation ? <Text style={{ color: c.textSecondary, fontSize: 12, marginTop: 4 }}>{t.expl}: {r.explanation}</Text> : null}
          </Card>
        ))}
        <View style={{ marginTop: spacing.md }}><Button title={t.again} variant="secondary" onPress={() => { setStage('list'); setResult(null); }} /></View>
      </ScreenContainer>
    );
  }

  // ── Liste ──
  const hues = ['#378ADD', '#7B5CFA', '#10B981', '#F59E0B', '#EF4444', '#06B6D4', '#EC4899', '#84CC16', '#0EA5E9', '#A855F7'];
  const mocks = info?.mocks ?? [];
  const startedN = mocks.filter((m) => m.best != null).length;
  const bestAll = startedN ? Math.max(...mocks.map((m) => m.best ?? 0)) : null;
  const total = Math.max(1, info?.total_items ?? 1);
  return (
    <ScreenContainer>
      <ScreenNavBar />
      <View style={{ borderRadius: 24, padding: 18, backgroundColor: '#16214d' }}>
        <Text style={{ color: 'rgba(255,255,255,0.5)', fontSize: 10, fontWeight: '800', letterSpacing: 1 }}>{t.kicker.toUpperCase()}</Text>
        <Text style={{ color: '#fff', fontSize: 22, fontWeight: '900', marginTop: 4 }}>{info?.name ?? exam.toUpperCase()}</Text>
        <Text style={{ color: 'rgba(255,255,255,0.7)', fontSize: 13, marginTop: 6 }}>{t.sub}</Text>
        {info ? (
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 14, justifyContent: 'space-between' }}>
            {info.sections.map((s) => (
              <View key={s.key} style={{ width: '48%', backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 12, paddingVertical: 8, alignItems: 'center' }}>
                <Text style={{ color: '#fff', fontSize: 18, fontWeight: '900' }}>{s.minutes} {t.min}</Text>
                <Text style={{ color: 'rgba(255,255,255,0.6)', fontSize: 10 }}>{(t.cats[s.key] ?? s.key).toUpperCase()} · {s.count} {t.items.toUpperCase()}</Text>
              </View>
            ))}
          </View>
        ) : null}
      </View>
      {info ? (
        <View style={{ flexDirection: 'row', gap: 8, marginTop: spacing.md }}>
          {[[`${info.ready_count}/${mocks.length}`, t.readyL], [String(startedN), t.startedL], [bestAll != null ? String(bestAll) : '-', t.best]].map(([v, l]) => (
            <Card key={l} style={{ flex: 1, alignItems: 'center' }}>
              <Text style={{ color: c.text, fontSize: 18, fontWeight: '900' }}>{v}</Text>
              <Text style={{ color: c.textMuted, fontSize: 10 }}>{l}</Text>
            </Card>
          ))}
        </View>
      ) : null}
      {err ? <Text style={{ color: c.danger, marginTop: 8 }}>{err}{err === t.premium ? '  ' : ''}</Text> : null}
      {err === t.premium ? <View style={{ marginTop: 8 }}><Button title="Premium" onPress={() => router.push('/(app)/premium' as never)} /></View> : null}
      {info && info.ready_count === 0 ? <Text style={{ color: c.warning, marginTop: 12 }}>{t.none}</Text> : null}
      <View style={{ marginTop: spacing.md, gap: 10 }}>
        {mocks.map((m) => (
          <Card key={m.mock_no} style={{ opacity: m.ready ? 1 : 0.55 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <View style={{ width: 46, height: 46, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: m.ready ? hues[(m.mock_no - 1) % hues.length] : '#9CA3AF' }}>
                <Text style={{ color: '#fff', fontSize: 18, fontWeight: '900' }}>{m.mock_no}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ color: c.text, fontWeight: '800' }}>{t.mock} {m.mock_no}</Text>
                <Text style={{ color: c.textMuted, fontSize: 11 }}>{info?.total_items} {t.items} · {info?.total_minutes} {t.min}</Text>
              </View>
              <Text style={{ color: m.ready ? (m.best != null ? c.success : c.primary) : c.textMuted, fontSize: 11, fontWeight: '800' }}>
                {!m.ready ? t.preparing : m.best != null ? `${t.best}: ${m.best}` : t.newL}
              </Text>
            </View>
            <View style={{ marginTop: 12 }}><Button title={`${m.locked ? '🔒 ' : ''}${t.start}`} disabled={!m.ready || busy} onPress={() => startMock(m.mock_no)} /></View>
          </Card>
        ))}
      </View>
      {info ? (
        <Card style={{ marginTop: spacing.lg }}>
          <Text style={{ color: c.text, fontWeight: '800' }}>{t.dist}</Text>
          <View style={{ flexDirection: 'row', height: 10, borderRadius: 5, overflow: 'hidden', marginTop: 10 }}>
            {info.sections.map((s, i) => <View key={s.key} style={{ width: `${(100 * s.count) / total}%`, backgroundColor: hues[i % hues.length] }} />)}
          </View>
          {info.sections.map((s, i) => (
            <View key={s.key} style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 6 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}><View style={{ width: 9, height: 9, borderRadius: 5, backgroundColor: hues[i % hues.length] }} /><Text style={{ color: c.text, fontSize: 12 }}>{t.cats[s.key] ?? s.key}</Text></View>
              <Text style={{ color: c.text, fontWeight: '800', fontSize: 12 }}>{s.count} · {s.minutes} {t.min}</Text>
            </View>
          ))}
        </Card>
      ) : null}
    </ScreenContainer>
  );
}

export default function CertMockScreen() {
  const { locale } = useLocale();
  return isExamLocale(locale) ? <CertScreenInner /> : <ComingSoon name="IELTS / TOEFL" />;
}
