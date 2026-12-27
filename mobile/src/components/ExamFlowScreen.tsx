// src/app/(app)/exam-prep.tsx — Sınav Hazırlık Alanı (YDS/YÖKDİL/IELTS/TOEFL).
// V2 Yol Haritası §1.1, öncelik #1. game.tsx'teki stage-machine deseniyle
// tutarlı: select-type -> select-mode -> playing -> result. Backend akışı
// (session/next-question/attempt/finish) games.py'deki session/next-word/
// attempt/finish akışının bire bir karşılığıdır (bkz. backend/app/api/routes/exams.py).
import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Link, router, useLocalSearchParams } from 'expo-router';
import { useScreenBack } from '@/lib/navBack';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { BookOpen, CheckCircle2, Clock, Flag, Plus, XCircle } from 'lucide-react-native';
import { useLocale } from '@/i18n';
import { essayT } from '@/i18n/essayStrings';
import { examsApi } from '@/api/exams';
import type {
  ExamAttemptResult,
  ExamFinishResult,
  ExamSession,
  ExamSessionMode,
  ExamType,
  NextQuestionResult,
} from '@/api/types';
import { useThemeColors } from '@/hooks/useThemeColors';
import { radius, spacing } from '@/constants/theme';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { ScreenNavBar } from '@/components/ui/ScreenNavBar';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { ReportQuestionModal } from '@/components/ReportQuestionModal';
import { EXAM_LANG_NAMES, examDisplayName } from '@/constants/examLabels';

type Stage = 'loading' | 'disabled' | 'select-type' | 'select-mode' | 'playing' | 'result' | 'error';


function formatTime(totalSeconds: number): string {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}

const OTHER_EXAMS: Record<string, string> = {
  tr: 'Diğer Sınavlar', en: 'Other Exams', ko: '기타 시험', zh: '其他考试', nl: 'Andere examens', ar: 'امتحانات أخرى',
  ru: 'Другие экзамены', de: 'Weitere Prüfungen', fr: 'Autres examens', es: 'Otros exámenes', it: 'Altri esami',
  ja: 'その他の試験', pt: 'Outros exames',
};

// variant='resources': Sınav Hazırlık (3 alt başlık); variant='exams': Diğer Sınavlar (tür seçimi + pratik/deneme).
export default function ExamFlowScreen({ variant }: { variant: 'resources' | 'exams' }) {
  const { et, locale, uiLocale } = useLocale();
  const qc = useQueryClient();
  const c = useThemeColors();
  // Görev Haritası v2 (10 Eylül 2026) — quests.tsx'ten
  // { pathname: '/(app)/exam-prep', params: { examType, sessionMode } } ile
  // derin bağlantı; tür/mod seçimi atlanıp oturum doğrudan başlar (bkz.
  // web/src/app/(app)/exam-prep/page.tsx'teki ?examType= deseninin aynısı).
  const { examType: examTypeParam, sessionMode: sessionModeParam } = useLocalSearchParams<{
    examType?: string;
    sessionMode?: string;
  }>();

  const [stage, setStage] = useState<Stage>('loading');
  const [examType, setExamType] = useState<ExamType | null>(null);
  const [sessionMode, setSessionMode] = useState<ExamSessionMode>('practice');
  const [session, setSession] = useState<ExamSession | null>(null);
  const [question, setQuestion] = useState<NextQuestionResult | null>(null);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  // "Hata bildirimi" butonu -- 16 Ekim 2026
  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [attemptResult, setAttemptResult] = useState<ExamAttemptResult | null>(null);
  const [finishResult, setFinishResult] = useState<ExamFinishResult | null>(null);
  const [timeLeft, setTimeLeft] = useState<number | null>(null);
  const [addedWords, setAddedWords] = useState<Record<string, boolean>>({});
  const [busy, setBusy] = useState(false);

  const [examLang, setExamLang] = useState<string | null>(null);
  const { data: catalog } = useQuery({ queryKey: ['exam-catalog'], queryFn: examsApi.catalog, enabled: variant === 'exams' });
  const { data: examTypes, isLoading: typesLoading } = useQuery({
    queryKey: ['exam-types'],
    queryFn: examsApi.listExamTypes,
  });

  useEffect(() => {
    if (typesLoading) return;
    if (!examTypes || examTypes.length === 0) {
      setStage('disabled');
    } else {
      setStage('select-type');
    }
  }, [examTypes, typesLoading]);

  useEffect(() => {
    if (typesLoading || !examTypes || examTypes.length === 0) return;
    if (!examTypeParam) return;
    const valid = examTypes.some((t) => t.exam_type === examTypeParam);
    if (!valid) return;
    const mode: ExamSessionMode = sessionModeParam === 'timed_mock' ? 'timed_mock' : 'practice';
    const et_ = examTypeParam as ExamType;
    setExamType(et_);
    setSessionMode(mode);
    handleStart(et_, mode);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [examTypes, typesLoading]);

  // Deneme sınavı (timed_mock) geri sayımı — süre bitince otomatik bitir.
  useEffect(() => {
    if (stage !== 'playing' || timeLeft === null) return;
    if (timeLeft <= 0) {
      handleFinish();
      return;
    }
    const timer = setTimeout(() => setTimeLeft((t) => (t !== null ? t - 1 : null)), 1000);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage, timeLeft]);

  async function loadNextQuestion(sessionId: string) {
    setBusy(true);
    try {
      const next = await examsApi.nextQuestion(sessionId);
      if (next.finished) {
        await handleFinish(sessionId);
        return;
      }
      setQuestion(next);
      setSelectedOption(null);
      setAttemptResult(null);
    } catch {
      setStage('error');
    } finally {
      setBusy(false);
    }
  }

  async function handleStart(examTypeOverride?: ExamType, sessionModeOverride?: ExamSessionMode) {
    const effectiveType = examTypeOverride ?? examType;
    const effectiveMode = sessionModeOverride ?? sessionMode;
    if (!effectiveType) return;
    setBusy(true);
    try {
      const s = await examsApi.createSession(effectiveType, effectiveMode);
      setSession(s);
      // Yarim kalan placement oturumu devam ettiriliyorsa sayac kalan sureden baslar.
      setTimeLeft(s.remaining_seconds ?? s.time_limit_seconds ?? null);
      setStage('playing');
      await loadNextQuestion(s.id);
    } catch {
      setStage('error');
    } finally {
      setBusy(false);
    }
  }

  async function handleSubmit() {
    if (!session || !question?.question_id || !selectedOption) return;
    setBusy(true);
    try {
      const result = await examsApi.submitAttempt(session.id, {
        question_id: question.question_id,
        selected_option: selectedOption,
      });
      setAttemptResult(result);
    } catch {
      setStage('error');
    } finally {
      setBusy(false);
    }
  }

  async function handleAddWord(word: string) {
    if (!question?.question_id) return;
    try {
      await examsApi.addWordFromQuestion(question.question_id);
      setAddedWords((prev) => ({ ...prev, [word]: true }));
    } catch {
      // sessiz — kritik yol değil, kullanıcı tekrar deneyebilir
    }
  }

  async function handleFinish(sessionIdOverride?: string) {
    const sid = sessionIdOverride ?? session?.id;
    if (!sid) return;
    setBusy(true);
    try {
      const result = await examsApi.finishSession(sid);
      setFinishResult(result);
      setStage('result');
      // BUG FIX (28 Eylul 2026 kullanici bildirimi): "sinavi yaptim, panele
      // don diyorum yine sinav alerti cikiyor, saçma bir dongu" -- dashboard
      // ['exam-placement-status'] sorgusunu staleTime=30s ile cache'liyor
      // (bkz. app/_layout.tsx QueryClient defaultOptions); seviye tespit
      // sinavi TAM OLARAK bu pencere icinde bitirilip "Panele Dön"e
      // basildiginda dashboard hala ESKI (needs_placement:true) cache'i
      // gosterip zorunlu Alert'i tekrar tetikliyordu -- backend'de sinav
      // gercekten bitmis olsa bile. Placement sinavi bitince bu sorguyu
      // gecersiz kilmak, dashboard'un "Panele Dön" sonrasi TAZE veriyle
      // (needs_placement:false) yeniden mount olmasini garanti eder.
      if (result.exam_type === 'placement') {
        qc.invalidateQueries({ queryKey: ['exam-placement-status'] });
      }
    } catch {
      setStage('error');
    } finally {
      setBusy(false);
    }
  }

  function resetToStart() {
    setExamType(null);
    setSession(null);
    setQuestion(null);
    setSelectedOption(null);
    setAttemptResult(null);
    setFinishResult(null);
    setTimeLeft(null);
    setAddedWords({});
    setStage('select-type');
  }

  // ── Yükleniyor / kullanılamaz durumları ──────────────────────────────
  // Geri kuralı (12 Aralık 2026): bir ÜST aşama; en üstte (tür seçimi) Dashboard.
  useScreenBack({
    handler: () => {
      if (stage === 'select-mode') { setStage('select-type'); return true; }
      if (stage === 'playing' || stage === 'result' || stage === 'error') { resetToStart(); return true; }
      return false;
    },
  });

  if (stage === 'loading') {
    return (
      <ScreenContainer>
      <ScreenNavBar />
        <Text style={{ color: c.textMuted }}>{et.loadingLabel}</Text>
      </ScreenContainer>
    );
  }

  if (stage === 'disabled') {
    return (
      <ScreenContainer>
      <ScreenNavBar />
        <Card style={styles.centerCard}>
          <BookOpen color={c.textMuted} size={32} />
          <Text style={[styles.bodyText, { color: c.textSecondary, marginTop: spacing.md }]}>{et.disabledMessage}</Text>
          <View style={{ marginTop: spacing.lg, width: '100%' }}>
          </View>
        </Card>
      </ScreenContainer>
    );
  }

  if (stage === 'error') {
    return (
      <ScreenContainer>
      <ScreenNavBar />
        <Card style={styles.centerCard}>
          <Text style={[styles.bodyText, { color: c.danger }]}>{et.genericError}</Text>
          <View style={{ marginTop: spacing.lg, width: '100%' }}>
          </View>
        </Card>
      </ScreenContainer>
    );
  }

  // ── Sınav türü seçimi ─────────────────────────────────────────────────
  if (stage === 'select-type') {
    return (
      <ScreenContainer>
      <ScreenNavBar />
        {variant !== 'exams' && <Text style={[styles.title, { color: c.text }]}>{et.pageTitle}</Text>}
        {variant === 'exams' && (() => {
          const items = catalog?.exams ?? [];
          const hues = ['#378ADD', '#7B5CFA', '#10B981', '#F59E0B', '#EF4444', '#06B6D4', '#EC4899', '#84CC16'];
          const langs = Array.from(new Set(items.map((i) => i.lang))).sort((x, y) => Number(y === catalog?.learning_lang) - Number(x === catalog?.learning_lang));
          const total = items.reduce((a, i) => a + i.question_count, 0);
          const L = (code: string) => EXAM_LANG_NAMES[code]?.[locale === 'tr' ? 'tr' : 'en'] ?? code.toUpperCase();
          const curLang = examLang && langs.includes(examLang) ? examLang : (langs[0] ?? '');
          const langItems = items.filter((i) => i.lang === curLang);
          let n = 0;
          return (
            <>
              <View style={{ borderRadius: 24, padding: 18, backgroundColor: '#16214d' }}>
                <Text style={{ color: 'rgba(255,255,255,0.5)', fontSize: 10, fontWeight: '800', letterSpacing: 1 }}>{locale === 'tr' ? 'ULUSLARARASI SERTİFİKA SINAVLARI' : 'INTERNATIONAL CERTIFICATE EXAMS'}</Text>
                <Text style={{ color: '#fff', fontSize: 22, fontWeight: '900', marginTop: 4 }}>{OTHER_EXAMS[locale] ?? OTHER_EXAMS.en}</Text>
                <Text style={{ color: 'rgba(255,255,255,0.7)', fontSize: 13, marginTop: 6 }}>{locale === 'tr' ? 'YDS ve YÖKDİL dışında sistemde tanımlı tüm uluslararası sınavlar. IELTS ve TOEFL için gerçek sınav düzeninde tam deneme ve ayrıntılı sonuç analizi vardır.' : 'All international exams besides YDS and YÖKDİL. IELTS and TOEFL have full mock exams in the real exam format with a detailed result analysis.'}</Text>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 14, justifyContent: 'space-between' }}>
                  {([[String(items.length), locale === 'tr' ? 'Sınav' : 'Exams'], [String(langs.length), locale === 'tr' ? 'Dil' : 'Languages'], [String(items.filter((i) => i.playable).length), locale === 'tr' ? 'Şu an açık' : 'Open now'], [total.toLocaleString(), locale === 'tr' ? 'Soru' : 'Questions']] as [string, string][]).map(([v, l]) => (
                    <View key={l} style={{ width: '48%', backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 12, paddingVertical: 8, alignItems: 'center' }}>
                      <Text style={{ color: '#fff', fontSize: 18, fontWeight: '900' }}>{v}</Text>
                      <Text style={{ color: 'rgba(255,255,255,0.6)', fontSize: 10 }}>{l.toUpperCase()}</Text>
                    </View>
                  ))}
                </View>
              </View>
              {langs.length > 1 ? (
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: spacing.md }}>
                  {langs.map((l) => (
                    <Pressable key={l} onPress={() => setExamLang(l)} style={{ paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999, backgroundColor: curLang === l ? c.primary : c.border }}>
                      <Text style={{ color: curLang === l ? '#fff' : c.textMuted, fontWeight: '800' }}>{L(l)}</Text>
                    </Pressable>
                  ))}
                </View>
              ) : null}
              <View style={{ flexDirection: 'row', gap: 8, marginTop: spacing.md }}>
                {([[String(langItems.filter((i) => i.playable).length), locale === 'tr' ? 'Hazır sınav' : 'Ready exams'], [String(langItems.length), locale === 'tr' ? 'Bu dilde sınav' : 'In language'], [langItems.reduce((a, i) => a + i.question_count, 0).toLocaleString(), locale === 'tr' ? 'Soru' : 'Questions']] as [string, string][]).map(([v, l]) => (
                  <Card key={l} style={{ flex: 1, alignItems: 'center' }}>
                    <Text style={{ color: c.text, fontSize: 18, fontWeight: '900' }}>{v}</Text>
                    <Text style={{ color: c.textMuted, fontSize: 10 }}>{l}</Text>
                  </Card>
                ))}
              </View>
              <View style={{ marginTop: spacing.md, gap: 10 }}>
                {langItems.map((info) => {
                  const type = info.exam_type;
                  const label = examDisplayName(type);
                  const hue = hues[n++ % hues.length];
                  const hasMock = ['ielts', 'toefl', 'goethe'].includes(type);
                  const note = info.playable
                    ? et.questionCountTpl.replace('{count}', String(info.question_count))
                    : info.your_language ? et.comingSoonLabel : (locale === 'tr' ? `${L(info.lang)} öğrenirken açılır` : `Opens when you learn ${L(info.lang)}`);
                  return (
                    <Card key={type} style={{ opacity: info.playable ? 1 : 0.6 }}>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                        <View style={{ width: 46, height: 46, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: info.playable ? hue : '#9CA3AF' }}>
                          <Text style={{ color: '#fff', fontWeight: '900', fontSize: 13 }}>{label.replace(/[^A-Za-z0-9ÇĞİÖŞÜçğıöşü]/g, '').slice(0, 3).toUpperCase()}</Text>
                        </View>
                        <View style={{ flex: 1 }}>
                          <Text style={{ color: c.text, fontWeight: '800' }}>{label}</Text>
                          <Text style={{ color: c.textMuted, fontSize: 11 }}>{note}</Text>
                        </View>
                        <Text style={{ color: info.playable ? '#059669' : c.textMuted, fontSize: 11, fontWeight: '800' }}>{info.playable ? (locale === 'tr' ? 'Hazır' : 'Ready') : (locale === 'tr' ? 'Kilitli' : 'Locked')}</Text>
                      </View>
                      <View style={{ flexDirection: 'row', gap: 8, marginTop: 12 }}>
                        <View style={{ flex: 1 }}><Button title={locale === 'tr' ? 'Pratik testi' : 'Practice test'} variant="secondary" disabled={!info.playable} onPress={() => { setExamType(type); setStage('select-mode'); }} /></View>
                        {hasMock ? <View style={{ flex: 1 }}><Button title={locale === 'tr' ? 'Tam deneme' : 'Full mock'} onPress={() => router.push({ pathname: '/(app)/cert-mock', params: { exam: type } } as never)} /></View> : null}
                      </View>
                    </Card>
                  );
                })}
              </View>
            </>
          );
        })()}
        {variant === 'resources' && (<>
        <Link href="/exam-grammar" asChild>
          <Pressable style={{ marginTop: spacing.lg, alignSelf: 'center' }}>
            <Text style={{ color: c.primary, fontWeight: '600', fontSize: 14 }}>{et.grammarEntryLabel}</Text>
          </Pressable>
        </Link>
        {/* 23 Kasım 2026 -- "Sınav Taktikleri" (Behçet'in kullanıcı isteği) */}
        <Link href="/exam-tactics" asChild>
          <Pressable style={{ marginTop: spacing.md, alignSelf: 'center' }}>
            <Text style={{ color: c.primary, fontWeight: '600', fontSize: 14 }}>{et.examTacticsEntryLabel}</Text>
          </Pressable>
        </Link>
        <Link href="/essay-home" asChild>
          <Pressable style={{ marginTop: spacing.md, alignSelf: 'center' }}>
            <Text style={{ color: c.primary, fontWeight: '600', fontSize: 14 }}>{essayT(uiLocale).title}</Text>
          </Pressable>
        </Link>
        <Link href="/exam-suggest" asChild>
          <Pressable style={{ marginTop: spacing.lg, alignSelf: 'center' }}>
            <Text style={{ color: c.primary, fontWeight: '600', fontSize: 14 }}>{et.suggestEntryLabel}</Text>
          </Pressable>
        </Link>
        </>)}
      </ScreenContainer>
    );
  }

  // ── Mod seçimi (pratik / deneme sınavı) ─────────────────────────────
  if (stage === 'select-mode') {
    return (
      <ScreenContainer>
      <ScreenNavBar />
        <Text style={[styles.title, { color: c.text }]}>{et.chooseModeTitle}</Text>
        <View style={{ marginTop: spacing.lg, gap: spacing.md }}>
          {(['practice', 'timed_mock'] as ExamSessionMode[]).map((mode) => (
            <Pressable key={mode} onPress={() => setSessionMode(mode)}>
              <Card
                style={[
                  styles.typeCard,
                  { borderColor: sessionMode === mode ? c.primary : c.border, borderWidth: sessionMode === mode ? 2 : 1 },
                ]}
              >
                <View style={{ flex: 1 }}>
                  <Text style={[styles.typeLabel, { color: c.text }]}>{mode === 'practice' ? et.modePracticeLabel : et.modeMockLabel}</Text>
                  <Text style={{ color: c.textMuted, fontSize: 13, marginTop: 2 }}>
                    {mode === 'practice' ? et.modePracticeDesc : et.modeMockDesc}
                  </Text>
                </View>
              </Card>
            </Pressable>
          ))}
        </View>
        <View style={{ marginTop: spacing.xl, gap: spacing.sm }}>
          <Button title={et.startBtn} onPress={() => handleStart()} loading={busy} />
        </View>
      </ScreenContainer>
    );
  }

  // ── Soru çözme ekranı ─────────────────────────────────────────────────
  if (stage === 'playing') {
    return (
      <ScreenContainer>
        <View style={styles.headerRow}>
          <Text style={{ color: c.textMuted, fontWeight: '600' }}>
            {question?.question_index && session
              ? et.questionCounterTpl.replace('{current}', String(question.question_index)).replace('{total}', String(session.total_questions))
              : ''}
          </Text>
          {timeLeft !== null && (
            <View style={styles.timeChip}>
              <Clock color={c.warning} size={16} />
              <Text style={{ color: c.warning, fontWeight: '700', marginLeft: 4 }}>{et.timeLeftTpl.replace('{time}', formatTime(timeLeft))}</Text>
            </View>
          )}
        </View>

        {!question ? (
          <Text style={{ color: c.textMuted, marginTop: spacing.lg }}>{et.loadingLabel}</Text>
        ) : (
          <>
            <Card style={{ marginTop: spacing.md }}>
              <Text style={[styles.bodyText, { color: c.text }]}>{question.question_text}</Text>
            </Card>

            <Pressable
              onPress={() => setReportModalOpen(true)}
              style={{ flexDirection: 'row', alignItems: 'center', gap: 4, alignSelf: 'flex-end', marginTop: spacing.xs }}
            >
              <Flag color={c.textMuted} size={13} />
              <Text style={{ color: c.textMuted, fontSize: 12 }}>{et.reportQuestionBtn}</Text>
            </Pressable>

            <View style={{ marginTop: spacing.md, gap: spacing.sm }}>
              {question.options?.map((opt) => {
                const isSelected = selectedOption === opt.id;
                const isCorrectOpt = attemptResult && opt.id === attemptResult.correct_option;
                const isWrongSelected = attemptResult && isSelected && !attemptResult.is_correct;
                let borderColor = c.border;
                if (attemptResult) {
                  if (isCorrectOpt) borderColor = c.success;
                  else if (isWrongSelected) borderColor = c.danger;
                } else if (isSelected) {
                  borderColor = c.primary;
                }
                return (
                  <Pressable key={opt.id} disabled={!!attemptResult} onPress={() => setSelectedOption(opt.id)}>
                    <View style={[styles.optionRow, { borderColor, backgroundColor: c.surface }]}>
                      <Text style={[styles.optionText, { color: c.text }]}>{opt.text}</Text>
                      {attemptResult && isCorrectOpt && <CheckCircle2 color={c.success} size={20} />}
                      {attemptResult && isWrongSelected && <XCircle color={c.danger} size={20} />}
                    </View>
                  </Pressable>
                );
              })}
            </View>

            {!attemptResult ? (
              <View style={{ marginTop: spacing.lg }}>
                <Button title={et.submitBtn} onPress={handleSubmit} loading={busy} disabled={!selectedOption} />
              </View>
            ) : (
              <View style={{ marginTop: spacing.lg, gap: spacing.md }}>
                <Card style={{ backgroundColor: attemptResult.is_correct ? c.successSoft : c.dangerSoft, borderColor: 'transparent' }}>
                  <Text style={{ color: attemptResult.is_correct ? c.success : c.danger, fontWeight: '700', fontSize: 15 }}>
                    {attemptResult.is_correct ? et.correctLabel : et.wrongLabel}
                    {attemptResult.xp_awarded > 0 ? `  +${attemptResult.xp_awarded} XP` : ''}
                  </Text>
                  <Text style={{ color: c.textMuted, fontWeight: '600', marginTop: spacing.sm }}>{et.explanationLabel}</Text>
                  <Text style={{ color: c.textSecondary, marginTop: 4 }}>{attemptResult.explanation}</Text>
                  {attemptResult.leveled_up && (
                    <Text style={{ color: c.accent, fontWeight: '700', marginTop: spacing.sm }}>
                      {et.levelUpTpl.replace('{level}', String(attemptResult.new_level ?? ''))}
                    </Text>
                  )}
                </Card>

                {/* Madde #3a/#3b: yanlış cevapta ilgili gramer konusuna
                    yönlendirme + aynı konudan ekstra pratik önerisi. */}
                {!attemptResult.is_correct && (attemptResult.related_grammar_topic || attemptResult.topic_tag) && (
                  <View style={{ gap: spacing.sm }}>
                    {attemptResult.related_grammar_topic && (
                      <Button
                        title={et.reviewGrammarTopicTpl.replace('{topic}', attemptResult.related_grammar_topic.title_tr)}
                        variant="secondary"
                        onPress={() =>
                          router.push({
                            pathname: '/(app)/exam-grammar-detail',
                            params: { slug: attemptResult.related_grammar_topic!.slug },
                          })
                        }
                      />
                    )}
                    {attemptResult.topic_tag && (
                      <Button
                        title={et.practiceThisTopicBtn}
                        variant="ghost"
                        onPress={() =>
                          router.push({
                            pathname: '/(app)/exam-topic-practice',
                            params: { topic_tag: attemptResult.topic_tag!, exclude_question_id: question?.question_id ?? '' },
                          })
                        }
                      />
                    )}
                  </View>
                )}

                {!!attemptResult.related_words?.length && (
                  <View style={{ gap: spacing.sm }}>
                    {attemptResult.related_words.map((rw) => (
                      <Pressable key={rw.word} disabled={!!addedWords[rw.word]} onPress={() => handleAddWord(rw.word)}>
                        <View style={[styles.wordChip, { borderColor: c.border, backgroundColor: c.surface }]}>
                          <View style={{ flex: 1 }}>
                            <Text style={{ color: c.text, fontWeight: '600' }}>{rw.word}</Text>
                            <Text style={{ color: c.textMuted, fontSize: 13 }}>{rw.meaning}</Text>
                          </View>
                          {addedWords[rw.word] ? (
                            <CheckCircle2 color={c.success} size={20} />
                          ) : (
                            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                              <Plus color={c.primary} size={16} />
                              <Text style={{ color: c.primary, fontWeight: '600', marginLeft: 4, fontSize: 13 }}>{et.addWordBtn}</Text>
                            </View>
                          )}
                        </View>
                      </Pressable>
                    ))}
                  </View>
                )}

                <Button
                  title={
                    session && question.question_index && question.question_index >= session.total_questions ? et.finishBtn : et.nextBtn
                  }
                  onPress={() => (session ? loadNextQuestion(session.id) : undefined)}
                  loading={busy}
                />
              </View>
            )}
          </>
        )}

        <ReportQuestionModal
          visible={reportModalOpen}
          questionId={question?.question_id}
          onClose={() => setReportModalOpen(false)}
        />
      </ScreenContainer>
    );
  }

  // ── Sonuç ekranı ────────────────────────────────────────────────────
  if (stage === 'result' && finishResult) {
    // 18 Eylul 2026 -- seviye tespit sinavi (placement) sonuc ekrani, diger
    // sinavlardan farkli: hesaplanan CEFR seviyesi gosterilir, "Tekrar Dene"
    // gizlenir (bkz. backend exams.py::finish_session -> placement_level) ve
    // "Panele Dön" artik router.back() degil router.replace kullaniyor --
    // buraya dashboard'daki zorunlu yonlendirmeden router.replace ile
    // geldiği için geri yığınında (back stack) dashboard OLMAYABİLİR.
    const isPlacement = finishResult.exam_type === 'placement';
    return (
      <ScreenContainer>
      <ScreenNavBar />
        <Card style={styles.centerCard}>
          <CheckCircle2 color={c.success} size={40} />
          <Text style={[styles.title, { color: c.text, marginTop: spacing.md }]}>
            {isPlacement ? et.placementDoneTitle : et.doneTitle}
          </Text>
          <Text style={[styles.bodyText, { color: c.textSecondary, marginTop: spacing.sm }]}>
            {et.doneScoreTpl.replace('{score}', String(finishResult.score)).replace('{total}', String(finishResult.total_questions))}
          </Text>
          <Text style={[styles.bodyText, { color: c.textSecondary }]}>{et.doneXpTpl.replace('{xp}', String(finishResult.xp_earned))}</Text>
          {finishResult.mock_bonus_xp > 0 && (
            <Text style={[styles.bodyText, { color: c.accent }]}>{et.mockBonusTpl.replace('{xp}', String(finishResult.mock_bonus_xp))}</Text>
          )}
          {isPlacement && finishResult.placement_level && (
            <Text style={[styles.bodyText, { color: c.primary, fontWeight: '700', marginTop: spacing.sm }]}>
              {et.placementLevelResultTpl.replace('{level}', finishResult.placement_level.toUpperCase())}
            </Text>
          )}
          <View style={{ marginTop: spacing.xl, width: '100%', gap: spacing.sm }}>
            {!isPlacement && <Button title={et.playAgainBtn} onPress={resetToStart} />}
          </View>
        </Card>
      </ScreenContainer>
    );
  }

  return null;
}

const styles = StyleSheet.create({
  title: { fontSize: 20, fontWeight: '700' },
  subtitle: { fontSize: 14, marginTop: spacing.xs, lineHeight: 20 },
  bodyText: { fontSize: 15, lineHeight: 22, textAlign: 'center' },
  centerCard: { alignItems: 'center', paddingVertical: spacing.xl },
  typeCard: { flexDirection: 'row', alignItems: 'center' },
  typeLabel: { fontSize: 16, fontWeight: '700' },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  timeChip: { flexDirection: 'row', alignItems: 'center' },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1.5,
    borderRadius: radius.md,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
  },
  optionText: { fontSize: 15, flex: 1 },
  wordChip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderRadius: radius.md,
    padding: spacing.md,
  },
});
