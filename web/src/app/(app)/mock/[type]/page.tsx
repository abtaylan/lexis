'use client';

// YDS / YÖKDİL deneme sınavı (15 Aralık 2026). Kısa test (20 soru) ücretsiz, tam deneme (80 soru) premium.
// Resmî ÖSYM yapısı: 5 şık, yanlış doğruyu götürmez, 100 üzerinden puan. Süre sunucuda tutulur.
import ExamAnalysisPanel from '@/components/exams/ExamAnalysisPanel';
import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { notFound, useParams, useRouter, useSearchParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { CheckCircle2, Clock, FlaskConical, HeartPulse, Landmark, Loader2, Lock, XCircle, Trophy } from 'lucide-react';
import { liveApi, mockApi, workshopApi, type MockResult, type MockSessionPayload } from '@/lib/api';
import { useLocale } from '@/lib/i18n';
import { ComingSoon } from '@/components/exams/ComingSoon';
import { isExamLocale } from '@/lib/examSoon';
import { useBackHandler } from '@/lib/navBack';

type Stage = 'list' | 'playing' | 'result';

const S = {
  tr: {
    yds: 'YDS Deneme Sınavı', yokdil: 'YÖKDİL Deneme Sınavı',
    sub: '80 soru, 180 dakika, 5 şık, yanlış doğruyu götürmez (ÖSYM kuralı). Kısa test 20 soru, 45 dakika ve ücretsizdir; tam deneme premium içindir.',
    fields: { fen: 'Fen Bilimleri', saglik: 'Sağlık Bilimleri', sosyal: 'Sosyal Bilimler' } as Record<string, string>,
    mock: 'Deneme', short: 'Kısa test (20)', full: 'Tam deneme (80)', preparing: 'Hazırlanıyor', best: 'En iyi', free: 'Ücretsiz',
    dist: 'Tipik soru dağılımı', distNote: 'ÖSYM tür dağılımı yayımlamaz; bu, hazırlık kaynaklarındaki yaklaşık dağılımdır.',
    left: 'Kalan', q: 'Soru', finish: 'Sınavı bitir', confirmFinish: 'Sınavı bitirmek istiyor musun? Boş bırakılanlar yanlış sayılır.',
    exitConfirm: 'Sınavdan çıkarsan süre işlemeye devam eder. Çıkmak istiyor musun?',
    score: 'Puan', correct: 'Doğru', time: 'Süre', rank: 'Sıralama', of: 'kişi içinde', percentile: 'Katılımcıların %{p} kadarını geçtin',
    byCat: 'Soru türüne göre', review: 'Soru soru inceleme', onlyWrong: 'Sadece yanlışlar', all: 'Tümü', yourAns: 'Cevabın', rightAns: 'Doğru', empty: 'Boş',
    explanation: 'Açıklama', again: 'Denemelere dön', premiumNeeded: 'Tam deneme premium üyelere açıktır.', goPremium: 'Premium\'a geç',
    statQ: 'Soru', statTime: 'Süre', statOpts: 'Şık', statPenalty: 'Yanlış cezası', min: 'dk', readyLabel: 'Hazır deneme', doneLabel: 'Başladığın', newLabel: 'Yeni', mockMeta: '80 soru · 180 dk · 5 şık',
    liveLocked: 'Canlı sınav sürüyor: cevap anahtarı ve analiz herkes bitirince açılır.', liveBack: 'Canlı sınavlara dön',
    liveErr: 'Sınava giriş yapılamadı.',
    error: 'Bir sorun oluştu, tekrar dene.', noneReady: 'Bu alanda henüz hazır deneme yok; hazırlandıkça burada görünecek.',
    cats: {
      vocab: 'Kelime', grammar: 'Dil bilgisi', vocab_grammar: 'Kelime ve dil bilgisi', cloze: 'Cloze test', sentence_completion: 'Cümle tamamlama',
      translation_en_tr: 'Çeviri (Yabancı→TR)', translation_tr_en: 'Çeviri (TR→Yabancı)', reading: 'Okuduğunu anlama', dialogue: 'Diyalog tamamlama',
      close_meaning: 'Yakın anlamlı cümle', paragraph_completion: 'Paragraf tamamlama', irrelevant_sentence: 'Anlam bütünlüğünü bozan cümle',
    } as Record<string, string>,
  },
  en: {
    yds: 'YDS Mock Exam', yokdil: 'YÖKDİL Mock Exam',
    sub: '80 questions, 180 minutes, 5 options, no penalty for wrong answers (ÖSYM rule). The short test is 20 questions, 45 minutes and free; the full mock is premium.',
    fields: { fen: 'Natural Sciences', saglik: 'Health Sciences', sosyal: 'Social Sciences' } as Record<string, string>,
    mock: 'Mock', short: 'Short test (20)', full: 'Full mock (80)', preparing: 'Being prepared', best: 'Best', free: 'Free',
    dist: 'Typical question distribution', distNote: 'ÖSYM does not publish a per-type breakdown; this is the approximate distribution from prep sources.',
    left: 'Left', q: 'Question', finish: 'Finish exam', confirmFinish: 'Finish the exam? Unanswered questions count as wrong.',
    exitConfirm: 'If you leave, the clock keeps running. Leave anyway?',
    score: 'Score', correct: 'Correct', time: 'Time', rank: 'Rank', of: 'participants', percentile: 'You beat {p}% of participants',
    byCat: 'By question type', review: 'Question review', onlyWrong: 'Wrong only', all: 'All', yourAns: 'Your answer', rightAns: 'Correct', empty: 'Blank',
    explanation: 'Explanation', again: 'Back to mocks', premiumNeeded: 'The full mock is for premium members.', goPremium: 'Go premium',
    statQ: 'Questions', statTime: 'Time', statOpts: 'Options', statPenalty: 'Wrong penalty', min: 'min', readyLabel: 'Ready mocks', doneLabel: 'Attempted', newLabel: 'New', mockMeta: '80 questions · 180 min · 5 options',
    liveLocked: 'The live exam is in progress: answers and analysis open once everyone has finished.', liveBack: 'Back to live exams',
    liveErr: 'Could not enter the exam.',
    error: 'Something went wrong, try again.', noneReady: 'No mock is ready in this field yet; they will appear here as they are prepared.',
    cats: {
      vocab: 'Vocabulary', grammar: 'Grammar', vocab_grammar: 'Vocabulary & grammar', cloze: 'Cloze test', sentence_completion: 'Sentence completion',
      translation_en_tr: 'Translation (foreign→TR)', translation_tr_en: 'Translation (TR→foreign)', reading: 'Reading comprehension', dialogue: 'Dialogue completion',
      close_meaning: 'Closest meaning', paragraph_completion: 'Paragraph completion', irrelevant_sentence: 'Irrelevant sentence',
    } as Record<string, string>,
  },
};

// Sınav dilleri (16 Aralık 2026): YDS beş dilde, YÖKDİL İngilizce/Almanca/Arapça. Hazır deneme olmayan alan sekmeleri gizlenir.
const EXAM_LANGS: Record<string, string[]> = { yds: ['en', 'de', 'fr', 'ru', 'ar'], yokdil: ['en', 'de', 'ar'] };
const LANG_NAMES: Record<string, Record<string, string>> = {
  tr: { en: 'İngilizce', de: 'Almanca', fr: 'Fransızca', ru: 'Rusça', ar: 'Arapça' },
  en: { en: 'English', de: 'German', fr: 'French', ru: 'Russian', ar: 'Arabic' },
};

const fmt = (sec: number) => `${Math.floor(sec / 60)}:${String(Math.max(0, sec % 60)).padStart(2, '0')}`;
const nowMs = () => Date.now(); // olay işleyicilerde / zamanlayıcıda kullanılır (render sırasında değil)
const LETTER: Record<string, string> = { a: 'A', b: 'B', c: 'C', d: 'D', e: 'E' };

function MockInner() {
  const { type } = useParams<{ type: string }>();
  const { locale } = useLocale();
  const router = useRouter();
  const sp = useSearchParams();
  const liveId = sp.get('live');
  const catParam = sp.get('cat');
  const wsMode = sp.get('ws') === '1';
  const dailyMode = sp.get('daily') === '1' || !!catParam || wsMode;
  const shortNo = Number(sp.get('short')) || 0;
  const t = locale === 'tr' ? S.tr : S.en;
  if (type !== 'yds' && type !== 'yokdil') notFound();

  const langs = EXAM_LANGS[type] ?? ['en'];
  const [lang, setLangState] = useState<string>(() => {
    const q = sp.get('lang');
    if (q && langs.includes(q)) return q;
    try { const v = localStorage.getItem('mock_lang'); if (v && langs.includes(v)) return v; } catch { /* yok say */ }
    return 'en';
  });
  const setLang = (l: string) => { setLangState(l); try { localStorage.setItem('mock_lang', l); } catch { /* yok say */ } };
  const { data: catalog, isLoading } = useQuery({ queryKey: ['mock-catalog', lang], queryFn: () => mockApi.catalog(lang) });
  const [field, setField] = useState<string>('fen');
  const [stage, setStage] = useState<Stage>('list');
  const [sess, setSess] = useState<MockSessionPayload | null>(null);
  const [answers, setAnswers] = useState<Record<string, string | null>>({});
  const [cur, setCur] = useState(0);
  const [left, setLeft] = useState(0);
  const [result, setResult] = useState<MockResult | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [wrongOnly, setWrongOnly] = useState(true);
  const offset = useRef(0);
  const finishing = useRef(false);

  const fieldTabs = useMemo(() => {
    const all = ['fen', 'saglik', 'sosyal'] as const;
    if (lang === 'en' || !catalog) return [...all];
    const ok = all.filter((f) => (catalog.groups.find((g) => g.exam_type === 'yokdil' && g.field === f)?.ready_count ?? 0) > 0);
    return ok.length ? ok : [...all];
  }, [catalog, lang]);
  useEffect(() => { if (!fieldTabs.includes(field as 'fen')) setField(fieldTabs[0]); }, [fieldTabs, field]);

  const group = useMemo(
    () => catalog?.groups.find((g) => g.exam_type === type && (type === 'yds' ? g.field === null : g.field === field)),
    [catalog, type, field],
  );

  const finish = useCallback(async (s: MockSessionPayload, a: Record<string, string | null>) => {
    if (finishing.current) return;
    finishing.current = true;
    setBusy(true);
    try {
      const r = await mockApi.finish(s.session_id, a);
      try { localStorage.removeItem(`mock_${s.session_id}`); } catch { /* yok say */ }
      setResult(r);
      setStage('result');
    } catch {
      setErr(t.error);
      finishing.current = false;
    } finally {
      setBusy(false);
    }
  }, [t.error]);

  const begin = (s: MockSessionPayload) => {
    offset.current = new Date(s.server_now).getTime() - nowMs();
    let saved: Record<string, string | null> = {};
    try { saved = JSON.parse(localStorage.getItem(`mock_${s.session_id}`) || '{}'); } catch { /* yok say */ }
    setAnswers(saved);
    setSess(s);
    setCur(0);
    finishing.current = false;
    setStage('playing');
  };

  const joinedRef = useRef(false);
  useEffect(() => {
    if ((!liveId && !dailyMode && !shortNo) || joinedRef.current) return;
    joinedRef.current = true;
    (liveId ? liveApi.join(liveId) : shortNo ? mockApi.start({ exam_type: type, lang: sp.get('lang') || lang, field: null, mock_no: shortNo, kind: 'short' }) : wsMode ? workshopApi.start({ lang: sp.get('lang') || lang, status: sp.get('status') || 'pending', category: catParam, exam_type: type, similar_to: sp.get('sim') || undefined, question_ids: sp.get('ids') ? sp.get('ids')!.split(',') : undefined }) : catParam ? mockApi.categoryStart(catParam, type, sp.get('lang') || lang) : mockApi.dailyStart(sp.get('lang') || lang)).then(begin).catch((e: unknown) => {
      const detail = (e as { response?: { data?: { detail?: string } } })?.response?.data?.detail;
      setErr(detail ?? t.liveErr);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [liveId, dailyMode, shortNo, type, catParam, wsMode]);

  async function start(mock_no: number, kind: 'short' | 'full') {
    setBusy(true);
    setErr(null);
    try {
      begin(await mockApi.start({ exam_type: type, lang, field: type === 'yokdil' ? field : null, mock_no, kind }));
    } catch (e: unknown) {
      const status = (e as { response?: { status?: number } })?.response?.status;
      setErr(status === 402 ? t.premiumNeeded : t.error);
    } finally {
      setBusy(false);
    }
  }

  // Sunucu saatine göre geri sayım; süre bitince otomatik teslim.
  useEffect(() => {
    if (stage !== 'playing' || !sess) return;
    const tick = () => {
      const rem = Math.round((new Date(sess.ends_at).getTime() - (nowMs() + offset.current)) / 1000);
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
    try { localStorage.setItem(`mock_${sess.session_id}`, JSON.stringify(next)); } catch { /* yok say */ }
  }

  useBackHandler(() => {
    if (stage === 'playing') {
      if (window.confirm(t.exitConfirm)) setStage('list');
      return true;
    }
    if (stage === 'result') { if (liveId || dailyMode || shortNo) { router.push(liveId ? '/live-exams' : '/exam-results'); return true; } setStage('list'); setResult(null); return true; }
    return false;
  });

  if ((liveId || dailyMode || shortNo) && stage === 'list') {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3 p-6 text-center">
        {err ? (
          <>
            <p className="text-sm font-semibold text-red-600">{err}</p>
            <button onClick={() => router.push(liveId ? '/live-exams' : '/exam-results')} className="rounded-xl bg-[#378ADD] px-4 py-2 text-sm font-bold text-white">{t.liveBack}</button>
          </>
        ) : <Loader2 className="h-6 w-6 animate-spin text-gray-400" />}
      </div>
    );
  }

  if (isLoading) {
    return <div className="flex min-h-[60vh] items-center justify-center"><Loader2 className="h-6 w-6 animate-spin text-gray-400" /></div>;
  }

  // ── Sınav ──
  if (stage === 'playing' && sess) {
    const q = sess.questions[cur];
    const answered = Object.values(answers).filter(Boolean).length;
    return (
      <div className="mx-auto max-w-3xl p-4 sm:p-6">
        <div className="mb-3 flex items-center justify-between text-sm font-semibold">
          <span className="text-gray-500 dark:text-slate-400">{t.q} {cur + 1}/{sess.questions.length} · {answered} ✓</span>
          <span className={`flex items-center gap-1.5 ${left < 300 ? 'text-red-600' : 'text-amber-700 dark:text-amber-400'}`}>
            <Clock className="h-4 w-4" />{t.left}: {fmt(left)}
          </span>
        </div>
        <div className="mb-4 flex flex-wrap gap-1.5">
          {sess.questions.map((x, i) => (
            <button key={x.id} onClick={() => setCur(i)}
              className={`h-8 w-8 rounded-lg text-xs font-bold ${i === cur ? 'bg-[#378ADD] text-white' : answers[x.id] ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300' : 'bg-gray-100 text-gray-600 dark:bg-slate-800 dark:text-slate-300'}`}>
              {i + 1}
            </button>
          ))}
        </div>
        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <p className="mb-3 text-xs font-bold uppercase tracking-wide text-gray-400">{t.cats[q.category] ?? q.category}</p>
          {q.passage && <p dir="auto" className="mb-4 whitespace-pre-line rounded-xl bg-gray-50 p-4 text-sm leading-relaxed text-gray-800 dark:bg-slate-800 dark:text-slate-200">{q.passage}</p>}
          <p dir="auto" className="mb-4 whitespace-pre-line text-base font-semibold text-gray-900 dark:text-slate-100">{q.question_text}</p>
          <div className="flex flex-col gap-2">
            {q.options.map((o) => (
              <button key={o.id} onClick={() => pick(q.id, o.id)}
                className={`flex gap-3 rounded-xl border p-3 text-left text-sm ${answers[q.id] === o.id ? 'border-[#378ADD] bg-blue-50 dark:bg-blue-500/10' : 'border-gray-200 dark:border-slate-700'}`}>
                <span className="font-bold">{LETTER[o.id]}</span><span dir="auto">{o.text}</span>
              </button>
            ))}
          </div>
        </div>
        <div className="mt-4 flex gap-2">
          <button disabled={cur === 0} onClick={() => setCur(cur - 1)} className="flex-1 rounded-xl bg-gray-100 py-3 text-sm font-medium disabled:opacity-40 dark:bg-slate-800">‹</button>
          <button disabled={cur >= sess.questions.length - 1} onClick={() => setCur(cur + 1)} className="flex-1 rounded-xl bg-gray-100 py-3 text-sm font-medium disabled:opacity-40 dark:bg-slate-800">›</button>
        </div>
        <button disabled={busy} onClick={() => { if (window.confirm(t.confirmFinish)) void finish(sess, answers); }}
          className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-[#378ADD] py-3 text-sm font-semibold text-white disabled:opacity-60">
          {busy && <Loader2 className="h-4 w-4 animate-spin" />}{t.finish}
        </button>
        {err && <p className="mt-2 text-center text-sm text-red-600">{err}</p>}
      </div>
    );
  }

  // ── Sonuç ──
  if (stage === 'result' && result?.review_locked) {
    return (
      <div className="mx-auto max-w-xl p-6 text-center">
        <Trophy className="mx-auto mb-2 h-8 w-8 text-amber-500" />
        <p className="text-4xl font-extrabold text-gray-900 dark:text-white">{result.score}</p>
        <p className="mb-4 text-sm text-gray-500">{t.score} / 100 · {result.correct}/{result.total}</p>
        <p className="mb-4 text-sm text-gray-600 dark:text-gray-300">{t.liveLocked}</p>
        <button onClick={() => router.push('/live-exams')} className="rounded-xl bg-[#378ADD] px-4 py-2 text-sm font-bold text-white">{t.liveBack}</button>
      </div>
    );
  }
  if (stage === 'result' && result) {
    const rev = (result.review ?? []).filter((r) => !wrongOnly || !r.is_correct);
    return (
      <div className="mx-auto max-w-3xl p-4 sm:p-6">
        <div className="rounded-2xl border border-gray-100 bg-white p-6 text-center shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <Trophy className="mx-auto mb-2 h-8 w-8 text-amber-500" />
          <p className="text-4xl font-extrabold text-gray-900 dark:text-white">{result.score}</p>
          <p className="text-sm text-gray-500">{t.score} / 100</p>
          <div className="mt-4 grid grid-cols-3 gap-3 text-sm">
            <div><p className="font-bold">{result.correct}/{result.total}</p><p className="text-gray-400">{t.correct}</p></div>
            <div><p className="font-bold">{fmt(result.elapsed_sec ?? 0)}</p><p className="text-gray-400">{t.time}</p></div>
            <div><p className="font-bold">{result.rank ? `${result.rank}/${result.participants}` : '-'}</p><p className="text-gray-400">{t.rank}</p></div>
          </div>
          {result.percentile !== undefined && (result.participants ?? 0) > 1 && (
            <p className="mt-3 text-sm text-emerald-700 dark:text-emerald-400">{t.percentile.replace('{p}', String(Math.round(result.percentile)))}</p>
          )}
        </div>
        {result.analysis && <ExamAnalysisPanel a={result.analysis} />}
        {result.by_category && (
          <div className="mt-4 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <h2 className="mb-3 text-sm font-bold">{t.byCat}</h2>
            <div className="flex flex-col gap-2.5">
              {Object.entries(result.by_category).map(([c, v]) => {
                const pct = v.total ? Math.round((100 * v.correct) / v.total) : 0;
                return (
                  <div key={c}>
                    <div className="mb-1 flex justify-between text-xs"><span>{t.cats[c] ?? c}</span><span className="font-semibold">{v.correct}/{v.total}</span></div>
                    <div className="h-2 rounded-full bg-gray-100 dark:bg-slate-800"><div className={`h-2 rounded-full ${pct >= 70 ? 'bg-emerald-500' : pct >= 40 ? 'bg-amber-500' : 'bg-red-500'}`} style={{ width: `${pct}%` }} /></div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
        <div className="mt-4 flex items-center justify-between">
          <h2 className="text-sm font-bold">{t.review}</h2>
          <button onClick={() => setWrongOnly(!wrongOnly)} className="text-xs font-semibold text-[#378ADD]">{wrongOnly ? t.all : t.onlyWrong}</button>
        </div>
        <div className="mt-2 flex flex-col gap-3">
          {rev.map((r) => (
            <div key={r.id} className="rounded-2xl border border-gray-100 bg-white p-4 text-sm shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <div className="mb-1 flex items-center gap-2 text-xs text-gray-400">
                {r.is_correct ? <CheckCircle2 className="h-4 w-4 text-emerald-500" /> : <XCircle className="h-4 w-4 text-red-500" />}
                {r.position}. {t.cats[r.category] ?? r.category}
              </div>
              {r.passage && <p dir="auto" className="mb-2 whitespace-pre-line rounded-lg bg-gray-50 p-3 text-xs dark:bg-slate-800">{r.passage}</p>}
              <p dir="auto" className="mb-2 whitespace-pre-line font-semibold">{r.question_text}</p>
              <p className="text-xs">{t.yourAns}: <b>{r.selected ? LETTER[r.selected] : t.empty}</b> · {t.rightAns}: <b>{LETTER[r.correct_option]}</b></p>
              {r.explanation && <p className="mt-2 text-xs text-gray-600 dark:text-slate-400"><b>{t.explanation}:</b> {r.explanation}</p>}
            </div>
          ))}
        </div>
        <button onClick={() => router.push('/exam-results')} className="mt-4 w-full rounded-xl bg-[#378ADD] py-3 text-sm font-semibold text-white">{locale === 'tr' ? 'Detaylı analizimi gör' : 'See my full analysis'}</button>
        <button onClick={() => { if (liveId || dailyMode || shortNo) { router.push(liveId ? '/live-exams' : '/exam-results'); return; } setStage('list'); setResult(null); }} className="mt-2 w-full rounded-xl bg-gray-100 py-3 text-sm font-medium dark:bg-slate-800">{t.again}</button>
      </div>
    );
  }

  // ── Liste ──
  const bp = catalog?.blueprint[type] ?? [];
  const mocks = group?.mocks ?? [];
  const readyN = mocks.filter((m) => m.ready).length;
  const bests = mocks.map((m) => m.best_full).filter((x): x is number => x != null);
  const bestAll = bests.length ? Math.max(...bests) : null;
  const doneN = mocks.filter((m) => m.best_full != null || m.best_short != null).length;
  const FIELD_ICON = { fen: FlaskConical, saglik: HeartPulse, sosyal: Landmark } as const;
  const hues = ['#378ADD', '#7B5CFA', '#10B981', '#F59E0B', '#EF4444', '#06B6D4', '#EC4899', '#84CC16', '#0EA5E9', '#A855F7', '#14B8A6', '#F97316'];
  const bpTotal = bp.reduce((a, b2) => a + b2.count, 0) || 1;
  return (
    <div className="mx-auto max-w-4xl p-4 sm:p-6">
      <div className="overflow-hidden rounded-3xl bg-gradient-to-br from-[#0B1330] via-[#16214d] to-[#2a2370] p-6 text-white shadow-lg">
        <p className="text-xs font-semibold uppercase tracking-widest text-white/50">ÖSYM · {type === 'yds' ? 'Yabancı Dil Sınavı' : 'Yükseköğretim Kurumları Yabancı Dil'}</p>
        <h1 className="mt-1 text-2xl font-extrabold sm:text-3xl">{type === 'yds' ? t.yds : t.yokdil}</h1>
        <p className="mt-2 max-w-2xl text-sm text-white/70">{t.sub}</p>
        <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {[[`${catalog?.total ?? 80}`, t.statQ], [`${catalog?.duration_min ?? 180} ${t.min}`, t.statTime], ['5', t.statOpts], ['0', t.statPenalty]].map(([v, l]) => (
            <div key={l} className="rounded-xl bg-white/10 px-3 py-2.5 text-center"><p className="text-xl font-extrabold">{v}</p><p className="text-[10px] uppercase tracking-wide text-white/60">{l}</p></div>
          ))}
        </div>
      </div>

      {langs.length > 1 && (
        <div className="mt-4 flex flex-wrap gap-2">
          {langs.map((l) => (
            <button key={l} onClick={() => setLang(l)} className={`rounded-full px-4 py-2 text-sm font-bold transition-all ${lang === l ? 'bg-[#378ADD] text-white shadow-sm' : 'bg-gray-100 text-gray-600 dark:bg-slate-800 dark:text-slate-300'}`}>
              {(LANG_NAMES[locale === 'tr' ? 'tr' : 'en'] ?? LANG_NAMES.en)[l]}
            </button>
          ))}
        </div>
      )}

      {type === 'yokdil' && (
        <div className={`mt-4 grid gap-2 rounded-2xl bg-gray-100 p-1.5 dark:bg-slate-800 ${fieldTabs.length === 1 ? 'grid-cols-1' : fieldTabs.length === 2 ? 'grid-cols-2' : 'grid-cols-3'}`}>
          {fieldTabs.map((f) => {
            const Icon = FIELD_ICON[f];
            return (
              <button key={f} onClick={() => setField(f)} className={`flex items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-bold transition-all ${field === f ? 'bg-white text-[#378ADD] shadow-sm dark:bg-slate-900' : 'text-gray-500'}`}>
                <Icon className="h-4 w-4" />{t.fields[f]}
              </button>
            );
          })}
        </div>
      )}

      <div className="mt-4 grid grid-cols-3 gap-3">
        <div className="rounded-2xl border border-gray-100 bg-white p-3 text-center shadow-sm dark:border-slate-800 dark:bg-slate-900"><p className="text-xl font-extrabold">{readyN}<span className="text-sm font-semibold text-gray-400">/{mocks.length || 25}</span></p><p className="text-[11px] text-gray-400">{t.readyLabel}</p></div>
        <div className="rounded-2xl border border-gray-100 bg-white p-3 text-center shadow-sm dark:border-slate-800 dark:bg-slate-900"><p className="text-xl font-extrabold">{doneN}</p><p className="text-[11px] text-gray-400">{t.doneLabel}</p></div>
        <div className="rounded-2xl border border-gray-100 bg-white p-3 text-center shadow-sm dark:border-slate-800 dark:bg-slate-900"><p className="text-xl font-extrabold text-emerald-600">{bestAll ?? '-'}</p><p className="text-[11px] text-gray-400">{t.best}</p></div>
      </div>

      {err && <p className="mt-3 rounded-xl bg-red-50 p-3 text-sm text-red-700 dark:bg-red-500/10">{err} {err === t.premiumNeeded && <button className="font-bold underline" onClick={() => router.push('/premium')}>{t.goPremium}</button>}</p>}
      {group && group.ready_count === 0 && <p className="mt-4 rounded-xl bg-amber-50 p-3 text-sm text-amber-800 dark:bg-amber-500/10 dark:text-amber-300">{t.noneReady}</p>}

      <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {mocks.map((m) => (
          <div key={m.mock_no} className={`relative overflow-hidden rounded-2xl border border-gray-100 bg-white p-4 shadow-sm transition-all dark:border-slate-800 dark:bg-slate-900 ${m.ready ? 'hover:-translate-y-0.5 hover:shadow-md' : 'opacity-55'}`}>
            <div className="flex items-start justify-between">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl text-xl font-extrabold text-white" style={{ background: m.ready ? hues[(m.mock_no - 1) % hues.length] : '#9CA3AF' }}>{m.mock_no}</span>
              <div className="text-right">
                {!m.ready ? <span className="rounded-full bg-gray-100 px-2 py-0.5 text-[10px] font-bold text-gray-500 dark:bg-slate-800">{t.preparing}</span>
                  : m.best_full != null ? <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300">{t.best}: {m.best_full}</span>
                  : m.best_short != null ? <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[10px] font-bold text-[#378ADD] dark:bg-blue-500/10">{t.short.split(' ')[0]}: {m.best_short}</span>
                  : <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[10px] font-bold text-[#378ADD] dark:bg-blue-500/10">{t.newLabel}</span>}
              </div>
            </div>
            <p className="mt-3 font-bold">{t.mock} {m.mock_no}</p>
            <p className="text-xs text-gray-400">{t.mockMeta}</p>
            <div className="mt-3 flex gap-2">
              <button disabled={!m.ready || busy} onClick={() => start(m.mock_no, 'short')} className="flex-1 rounded-xl bg-blue-50 py-2.5 text-xs font-bold text-[#378ADD] transition-colors hover:bg-blue-100 disabled:cursor-not-allowed disabled:hover:bg-blue-50 dark:bg-blue-500/10">
                {t.short}
              </button>
              <button disabled={!m.ready || busy} onClick={() => start(m.mock_no, 'full')} className="flex flex-1 items-center justify-center gap-1 rounded-xl bg-gradient-to-r from-[#4C6FFF] to-[#7B5CFA] py-2.5 text-xs font-bold text-white disabled:cursor-not-allowed disabled:opacity-60">
                {!catalog?.is_premium && <Lock className="h-3 w-3" />}{t.full}
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-8 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <h2 className="text-sm font-bold">{t.dist}</h2>
        <p className="mt-1 text-xs text-gray-400">{t.distNote}</p>
        <div className="mt-3 flex h-3 overflow-hidden rounded-full">
          {bp.map((b2, i) => <div key={b2.category} title={`${t.cats[b2.category] ?? b2.category}: ${b2.count}`} style={{ width: `${(100 * b2.count) / bpTotal}%`, background: hues[i % hues.length] }} />)}
        </div>
        <div className="mt-3 grid grid-cols-1 gap-1.5 text-xs sm:grid-cols-2">
          {bp.map((b2, i) => (<div key={b2.category} className="flex items-center justify-between rounded-lg bg-gray-50 px-3 py-2 dark:bg-slate-800"><span className="flex items-center gap-2"><span className="inline-block h-2.5 w-2.5 rounded-full" style={{ background: hues[i % hues.length] }} />{t.cats[b2.category] ?? b2.category}</span><b>{b2.count}</b></div>))}
        </div>
      </div>
    </div>
  );
}

export default function MockPage() {
  const { locale } = useLocale();
  if (!isExamLocale(locale)) return <ComingSoon name="YDS / YÖKDİL" />;
  return (
    <Suspense fallback={<div className="flex min-h-[60vh] items-center justify-center"><Loader2 className="h-6 w-6 animate-spin text-gray-400" /></div>}>
      <MockInner />
    </Suspense>
  );
}
