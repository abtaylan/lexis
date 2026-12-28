'use client';

// Diğer Sınavlar — tam deneme (IELTS / TOEFL), 27 Aralık 2026.
// Bölümler sırayla açılır, her bölümün süresi ayrıdır; dinleme metni cihazın sesli okumasıyla çalınır (cevaptan önce metin gizli).
// Yazma bölümü yapay zekâ ile puanlanmaz: sonuçta model cevap ve kriter listesiyle kendini değerlendirme yapılır.
import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { notFound, useParams, useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { CheckCircle2, Clock, Headphones, Loader2, Lock, PenLine, BookOpen, Square, Play, Trophy, XCircle } from 'lucide-react';
import { certMockApi, type CertQuestion, type CertResult, type CertSessionPayload } from '@/lib/api';
import { useLocale } from '@/lib/i18n';
import { ttsLang } from '@/lib/gameText';
import { ComingSoon } from '@/components/exams/ComingSoon';
import ExamAnalysisPanel from '@/components/exams/ExamAnalysisPanel';
import { isExamLocale } from '@/lib/examSoon';
import { useBackHandler } from '@/lib/navBack';

type Stage = 'list' | 'playing' | 'result';
type SecKey = 'reading' | 'listening' | 'writing';

// Tam denemesi olan sınavlar ve dilleri (sesli okuma dili için)
const CERT_LANG: Record<string, string> = { ielts: 'en', toefl: 'en', goethe: 'de', testdaf: 'de', dele: 'es', siele: 'es', delf: 'fr', tcf: 'fr', celi: 'it', cils: 'it', jlpt: 'ja', hsk: 'zh', topik: 'ko', nt2: 'nl', caple: 'pt', celpe_bras: 'pt', torfl: 'ru', arabic_prof: 'ar' };

const S = {
  tr: {
    sub: 'Gerçek sınav düzeninde: bölümler sırayla açılır, her bölümün süresi ayrıdır, geri dönüş yoktur. Konuşma bölümü yoktur.',
    kicker: 'Uluslararası sertifika sınavı · Tam deneme', readyL: 'Hazır deneme', startedL: 'Başladığın', dist: 'Sınav bölümleri', mock: 'Deneme', best: 'En iyi', preparing: 'Hazırlanıyor', newL: 'Yeni', start: 'Başla', min: 'dk', items: 'madde',
    premium: 'Bu deneme premium üyelere açıktır.', goPremium: 'Premium\'a geç', none: 'Henüz hazır deneme yok; hazırlandıkça burada görünecek.',
    err: 'Bir sorun oluştu, tekrar dene.', left: 'Bölüm süresi', sec: 'Bölüm', nextSec: 'Sonraki bölüme geç', finish: 'Sınavı bitir',
    confirmNext: 'Sonraki bölüme geçince bu bölüme geri dönemezsin. Devam edilsin mi?', confirmFinish: 'Sınavı bitirmek istiyor musun?',
    exit: 'Çıkarsan süre işlemeye devam eder. Çıkmak istiyor musun?', timeUp: 'Süre doldu, sonraki bölüme geçildi.',
    play: 'Dinle', playing: 'Çalıyor…', stop: 'Durdur', playsLeft: 'Kalan dinleme hakkı', noTts: 'Bu tarayıcıda sesli okuma desteklenmiyor; Chrome veya Edge kullan.',
    listenHint: 'Metin gerçek sınavdaki gibi gizlidir. Çalma hakkın sınırlıdır.',
    words: 'kelime', minWords: 'En az', writeHere: 'Cevabını buraya yaz…', locked: 'Süre bitti, bu bölüm kilitlendi.',
    score: 'Puan', correct: 'Doğru', time: 'Süre', writingNote: 'Yazma bölümü puana dahil değildir.', byCat: 'Bölüme göre',
    review: 'Soru soru inceleme', onlyWrong: 'Sadece yanlışlar', all: 'Tümü', yours: 'Cevabın', right: 'Doğru', empty: 'Boş', expl: 'Açıklama',
    transcript: 'Dinleme metni', writingTitle: 'Yazma değerlendirmesi', yourText: 'Senin metnin', criteria: 'Kendini değerlendir: kriterleri işaretle',
    model: 'Örnek cevap', showModel: 'Örnek cevabı göster', hideModel: 'Örnek cevabı gizle', crit: 'kriter sağlandı',
    modelHint: 'Önce kendi metnini kriterlere göre değerlendir, sonra örnek cevaba bak. Örnek cevap tek doğru değildir; yapıya ve dile bak.',
    again: 'Denemelere dön', cats: { reading: 'Okuma', listening: 'Dinleme', writing: 'Yazma', structure: 'Cümle kurma' } as Record<string, string>,
  },
  en: {
    sub: 'Real exam order: sections open one by one, each has its own timer, and you cannot go back. There is no speaking section.',
    kicker: 'International certificate exam · Full mock', readyL: 'Ready mocks', startedL: 'Started', dist: 'Exam sections', mock: 'Mock', best: 'Best', preparing: 'Being prepared', newL: 'New', start: 'Start', min: 'min', items: 'items',
    premium: 'This mock is for premium members.', goPremium: 'Go premium', none: 'No mock is ready yet; they will appear here as they are prepared.',
    err: 'Something went wrong, try again.', left: 'Section time', sec: 'Section', nextSec: 'Go to next section', finish: 'Finish exam',
    confirmNext: 'You cannot return to this section after moving on. Continue?', confirmFinish: 'Finish the exam?',
    exit: 'If you leave, the clock keeps running. Leave anyway?', timeUp: 'Time is up, moved to the next section.',
    play: 'Play', playing: 'Playing…', stop: 'Stop', playsLeft: 'Plays left', noTts: 'Speech playback is not supported in this browser; use Chrome or Edge.',
    listenHint: 'The transcript is hidden, as in the real exam. Plays are limited.',
    words: 'words', minWords: 'At least', writeHere: 'Write your answer here…', locked: 'Time is up, this section is locked.',
    score: 'Score', correct: 'Correct', time: 'Time', writingNote: 'The writing section is not included in the score.', byCat: 'By section',
    review: 'Question review', onlyWrong: 'Wrong only', all: 'All', yours: 'Your answer', right: 'Correct', empty: 'Blank', expl: 'Explanation',
    transcript: 'Transcript', writingTitle: 'Writing review', yourText: 'Your text', criteria: 'Self-check: tick the criteria you met',
    model: 'Model answer', showModel: 'Show model answer', hideModel: 'Hide model answer', crit: 'criteria met',
    modelHint: 'Check your own text against the criteria first, then read the model. It is not the only correct answer; look at structure and language.',
    again: 'Back to mocks', cats: { reading: 'Reading', listening: 'Listening', writing: 'Writing', structure: 'Sentence building' } as Record<string, string>,
  },
};

const HUES = ['#378ADD', '#7B5CFA', '#10B981', '#F59E0B', '#EF4444', '#06B6D4', '#EC4899', '#84CC16', '#0EA5E9', '#A855F7'];
const LETTER: Record<string, string> = { a: 'A', b: 'B', c: 'C', d: 'D', e: 'E' };
const fmt = (sec: number) => `${Math.floor(Math.max(0, sec) / 60)}:${String(Math.max(0, sec) % 60).padStart(2, '0')}`;
const nowMs = () => Date.now();
const secOf = (cat: string): SecKey => (cat === 'listening' ? 'listening' : cat === 'writing' || cat === 'structure' ? 'writing' : 'reading');
const MAX_PLAYS = 2;

function isMcq(q: CertQuestion): q is CertQuestion & { options: { id: string; text: string }[] } { return Array.isArray(q.options); }

// "Konuşmacı: metin" satırlarındaki konuşmacı adını sesli okumadan çıkar; cümlelere böl (uzun metinde tarayıcı kesilmesin).
function speechChunks(text: string): string[] {
  const clean = text.split('\n').map((l) => l.replace(/^[A-Z][A-Za-z ]{0,20}:\s+/, '')).join(' ');
  return clean.split(/(?<=[.!?])\s+/).map((x) => x.trim()).filter(Boolean);
}

function Table({ text }: { text: string }) {
  const lines = text.split('\n');
  const rows = lines.filter((l) => l.includes(' | ')).map((l) => l.split(' | ').map((c) => c.trim()));
  if (rows.length < 2) return <p dir="auto" className="whitespace-pre-line text-sm">{text}</p>;
  const title = lines.find((l) => l.trim() && !l.includes(' | '));
  return (
    <div className="overflow-x-auto">
      {title && <p className="mb-2 text-sm font-semibold">{title}</p>}
      <table className="w-full border-collapse text-sm">
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} className={i === 0 ? 'bg-gray-100 font-bold dark:bg-slate-800' : ''}>
              {r.map((c, j) => <td key={j} className="border border-gray-200 px-3 py-1.5 dark:border-slate-700">{c}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function CertInner() {
  const { exam } = useParams<{ exam: string }>();
  const { locale } = useLocale();
  const router = useRouter();
  const t = locale === 'tr' ? S.tr : S.en;
  if (!(exam in CERT_LANG)) notFound();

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
  const offset = useRef(0);
  const finishing = useRef(false);
  const stateKey = (sid: string) => `cert_${sid}`;

  const saveState = useCallback((sid: string, a: Record<string, string | null>, idx: number, start: number) => {
    try { localStorage.setItem(stateKey(sid), JSON.stringify({ a, idx, start })); } catch { /* yok say */ }
  }, []);

  const finish = useCallback(async (s: CertSessionPayload, a: Record<string, string | null>) => {
    if (finishing.current) return;
    finishing.current = true;
    setBusy(true);
    try {
      window.speechSynthesis?.cancel();
      const r = await certMockApi.finish(s.session_id, a);
      try { localStorage.removeItem(stateKey(s.session_id)); } catch { /* yok say */ }
      setResult(r);
      setStage('result');
    } catch {
      setErr(t.err);
      finishing.current = false;
    } finally {
      setBusy(false);
    }
  }, [t.err]);

  function begin(s: CertSessionPayload) {
    offset.current = new Date(s.server_now).getTime() - nowMs();
    let saved: { a?: Record<string, string | null>; idx?: number; start?: number } = {};
    try { saved = JSON.parse(localStorage.getItem(stateKey(s.session_id)) || '{}'); } catch { /* yok say */ }
    setAnswers(saved.a ?? {});
    setSecIdx(saved.idx ?? 0);
    setSecStart(saved.start ?? new Date(s.server_now).getTime());
    setCur(0);
    setSess(s);
    setNotice(null);
    finishing.current = false;
    setStage('playing');
  }

  async function startMock(no: number) {
    setBusy(true);
    setErr(null);
    try {
      begin(await certMockApi.start({ exam, mock_no: no }));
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
    window.speechSynthesis?.cancel();
    if (secIdx >= sess.sections.length - 1) { void finish(sess, answers); return; }
    const idx = secIdx + 1;
    const start = nowMs() + offset.current;
    setSecIdx(idx);
    setSecStart(start);
    setCur(0);
    setNotice(auto ? t.timeUp : null);
    saveState(sess.session_id, answers, idx, start);
  }, [sess, secIdx, answers, finish, saveState, t.timeUp]);

  // Bölüm ve genel süre: sunucu saatine göre.
  useEffect(() => {
    if (stage !== 'playing' || !sess) return;
    const sec = sess.sections[secIdx];
    const tick = () => {
      const now = nowMs() + offset.current;
      const rem = Math.round((secStart + sec.minutes * 60000 - now) / 1000);
      setLeft(rem);
      if (now >= new Date(sess.ends_at).getTime()) { void finish(sess, answers); return; }
      if (rem <= 0) advance(true);
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [stage, sess, secIdx, secStart, answers, finish, advance]);

  useEffect(() => () => { window.speechSynthesis?.cancel(); }, []);

  function setAns(qid: string, v: string | null) {
    if (!sess) return;
    const next = { ...answers, [qid]: v };
    setAnswers(next);
    saveState(sess.session_id, next, secIdx, secStart);
  }

  // ── Dinleme oynatıcı ──
  const [playingKey, setPlayingKey] = useState<string | null>(null);
  const [plays, setPlays] = useState<Record<string, number>>({});
  const ttsOk = typeof window !== 'undefined' && 'speechSynthesis' in window;
  function play(groupKey: string, text: string) {
    if (!ttsOk) return;
    const synth = window.speechSynthesis;
    synth.cancel();
    const chunks = speechChunks(text);
    setPlays((p) => ({ ...p, [groupKey]: (p[groupKey] ?? 0) + 1 }));
    setPlayingKey(groupKey);
    chunks.forEach((c, i) => {
      const u = new SpeechSynthesisUtterance(c);
      u.lang = CERT_LANG[exam] === 'en' ? 'en-GB' : ttsLang(CERT_LANG[exam]);
      u.rate = 0.95;
      if (i === chunks.length - 1) u.onend = () => setPlayingKey(null);
      synth.speak(u);
    });
  }
  function stopPlay() { window.speechSynthesis?.cancel(); setPlayingKey(null); }

  useBackHandler(() => {
    if (stage === 'playing') {
      if (window.confirm(t.exit)) { stopPlay(); setStage('list'); }
      return true;
    }
    if (stage === 'result') { setStage('list'); setResult(null); return true; }
    return false;
  });

  if (isLoading) return <div className="flex min-h-[60vh] items-center justify-center"><Loader2 className="h-6 w-6 animate-spin text-gray-400" /></div>;

  // ── Sınav ──
  if (stage === 'playing' && sess) {
    const sec = sess.sections[secIdx];
    const q = secQs[cur];
    const SecIcon = sec.key === 'reading' ? BookOpen : sec.key === 'listening' ? Headphones : PenLine;
    const isLast = secIdx >= sess.sections.length - 1;
    const writingLocked = left <= 0;
    const gk = q?.group_key ?? q?.id ?? '';
    const used = plays[gk] ?? 0;
    return (
      <div className="mx-auto max-w-5xl p-4 sm:p-6">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-gradient-to-r from-[#0B1330] to-[#2a2370] px-4 py-3 text-white">
          <div className="flex items-center gap-2 text-sm font-bold"><SecIcon className="h-4 w-4" />{t.sec} {secIdx + 1}/{sess.sections.length}: {sec.label}</div>
          <div className={`flex items-center gap-1.5 text-sm font-bold ${left < 120 ? 'text-red-300' : ''}`}><Clock className="h-4 w-4" />{t.left}: {fmt(left)}</div>
        </div>
        {notice && <p className="mb-3 rounded-xl bg-amber-50 p-3 text-sm text-amber-800 dark:bg-amber-500/10 dark:text-amber-300">{notice}</p>}
        <div className="mb-4 flex flex-wrap gap-1.5">
          {secQs.map((x, i) => (
            <button key={x.id} onClick={() => setCur(i)}
              className={`h-8 w-8 rounded-lg text-xs font-bold ${i === cur ? 'bg-[#378ADD] text-white' : answers[x.id] ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300' : 'bg-gray-100 text-gray-600 dark:bg-slate-800 dark:text-slate-300'}`}>
              {i + 1}
            </button>
          ))}
        </div>

        {q && (
          <div className={`grid gap-4 ${sec.key === 'reading' && q.passage ? 'lg:grid-cols-2' : ''}`}>
            {sec.key === 'reading' && q.passage && (
              <div dir="auto" className="max-h-[70vh] overflow-auto whitespace-pre-line rounded-2xl border border-gray-100 bg-white p-4 text-sm leading-relaxed text-gray-800 shadow-sm dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200">
                {q.passage}
              </div>
            )}
            <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              {sec.key === 'listening' && q.passage && (
                <div className="mb-4 rounded-xl bg-blue-50 p-3 dark:bg-blue-500/10">
                  {ttsOk ? (
                    <div className="flex items-center gap-3">
                      {playingKey === gk ? (
                        <button onClick={stopPlay} className="flex items-center gap-1.5 rounded-lg bg-red-500 px-3 py-2 text-xs font-bold text-white"><Square className="h-3.5 w-3.5" />{t.stop}</button>
                      ) : (
                        <button disabled={used >= MAX_PLAYS} onClick={() => play(gk, q.passage!)} className="flex items-center gap-1.5 rounded-lg bg-[#378ADD] px-3 py-2 text-xs font-bold text-white disabled:opacity-40"><Play className="h-3.5 w-3.5" />{t.play}</button>
                      )}
                      <span className="text-xs text-gray-600 dark:text-slate-300">{playingKey === gk ? t.playing : `${t.playsLeft}: ${Math.max(0, MAX_PLAYS - used)}`}</span>
                    </div>
                  ) : <p className="text-xs text-red-600">{t.noTts}</p>}
                  <p className="mt-2 text-[11px] text-gray-500">{t.listenHint}</p>
                </div>
              )}
              {sec.key === 'writing' && !isMcq(q) ? (
                <>
                  <p dir="auto" className="mb-3 whitespace-pre-line text-sm font-semibold text-gray-900 dark:text-slate-100">{q.question_text}</p>
                  {q.passage && <div className="mb-3 rounded-xl bg-gray-50 p-3 dark:bg-slate-800"><Table text={q.passage} /></div>}
                  {(() => {
                    const o = q.options as { min_words?: number; minutes?: number };
                    const txt = answers[q.id] ?? '';
                    const wc = (txt.match(/[\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af]/g) || []).length + (txt.replace(/[\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af]/g, ' ').trim() ? txt.replace(/[\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af]/g, ' ').trim().split(/\s+/).length : 0);
                    return (
                      <>
                        <textarea dir="auto" value={txt} disabled={writingLocked} onChange={(e) => setAns(q.id, e.target.value)} placeholder={t.writeHere} rows={14}
                          className="w-full rounded-xl border border-gray-200 p-3 text-sm focus:border-[#378ADD] focus:outline-none disabled:bg-gray-50 dark:border-slate-700 dark:bg-slate-900" />
                        <p className={`mt-1 text-xs ${o.min_words && wc < o.min_words ? 'text-amber-600' : 'text-emerald-600'}`}>
                          {wc} {t.words}{o.min_words ? ` · ${t.minWords} ${o.min_words}` : ''}{writingLocked ? ` · ${t.locked}` : ''}
                        </p>
                      </>
                    );
                  })()}
                </>
              ) : (
                <>
                  <p className="mb-2 text-xs font-bold uppercase tracking-wide text-gray-400">{t.cats[q.category] ?? q.category}</p>
                  {sec.key === 'writing' && q.passage && <p dir="auto" className="mb-3 whitespace-pre-line rounded-xl bg-gray-50 p-3 text-sm dark:bg-slate-800">{q.passage}</p>}
                  <p dir="auto" className="mb-4 whitespace-pre-line text-base font-semibold text-gray-900 dark:text-slate-100">{q.question_text}</p>
                  <div className="flex flex-col gap-2">
                    {isMcq(q) && q.options.map((o) => (
                      <button key={o.id} onClick={() => setAns(q.id, answers[q.id] === o.id ? null : o.id)}
                        className={`flex gap-3 rounded-xl border p-3 text-left text-sm ${answers[q.id] === o.id ? 'border-[#378ADD] bg-blue-50 dark:bg-blue-500/10' : 'border-gray-200 dark:border-slate-700'}`}>
                        <span className="font-bold">{LETTER[o.id]}</span><span dir="auto">{o.text}</span>
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>
        )}

        <div className="mt-4 flex gap-2">
          <button disabled={cur === 0} onClick={() => setCur(cur - 1)} className="flex-1 rounded-xl bg-gray-100 py-3 text-sm font-medium disabled:opacity-40 dark:bg-slate-800">‹</button>
          <button disabled={cur >= secQs.length - 1} onClick={() => setCur(cur + 1)} className="flex-1 rounded-xl bg-gray-100 py-3 text-sm font-medium disabled:opacity-40 dark:bg-slate-800">›</button>
        </div>
        <button disabled={busy}
          onClick={() => { if (window.confirm(isLast ? t.confirmFinish : t.confirmNext)) advance(false); }}
          className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-[#378ADD] py-3 text-sm font-semibold text-white disabled:opacity-60">
          {busy && <Loader2 className="h-4 w-4 animate-spin" />}{isLast ? t.finish : t.nextSec}
        </button>
        {err && <p className="mt-2 text-center text-sm text-red-600">{err}</p>}
      </div>
    );
  }

  // ── Sonuç ──
  if (stage === 'result' && result) {
    return <ResultView result={result} t={t} wrongOnly={wrongOnly} setWrongOnly={setWrongOnly} onBack={() => { setStage('list'); setResult(null); }} />;
  }

  // ── Liste ──
  return (
    <div className="mx-auto max-w-4xl p-4 sm:p-6">
      <div className="overflow-hidden rounded-3xl bg-gradient-to-br from-[#0B1330] via-[#16214d] to-[#2a2370] p-6 text-white shadow-lg">
        <p className="text-xs font-semibold uppercase tracking-widest text-white/50">{t.kicker}</p>
        <h1 className="mt-1 text-2xl font-extrabold sm:text-3xl">{info?.name ?? exam.toUpperCase()}</h1>
        <p className="mt-2 max-w-2xl text-sm text-white/70">{t.sub}</p>
        {info && (
          <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {info.sections.map((s) => (
              <div key={s.key} className="rounded-xl bg-white/10 px-3 py-2.5 text-center"><p className="text-lg font-extrabold">{s.minutes} {t.min}</p><p className="text-[10px] uppercase tracking-wide text-white/60">{t.cats[s.key]} · {s.count} {t.items}</p></div>
            ))}
          </div>
        )}
      </div>
      {err && <p className="mt-3 rounded-xl bg-red-50 p-3 text-sm text-red-700 dark:bg-red-500/10">{err} {err === t.premium && <button className="font-bold underline" onClick={() => router.push('/premium')}>{t.goPremium}</button>}</p>}
      {info && info.ready_count === 0 && <p className="mt-4 rounded-xl bg-amber-50 p-3 text-sm text-amber-800 dark:bg-amber-500/10 dark:text-amber-300">{t.none}</p>}
      {info && (
        <div className="mt-4 grid grid-cols-3 gap-3">
          {[[`${info.ready_count}/${info.mocks.length}`, t.readyL, '#378ADD', '#EAF2FD'], [String(info.mocks.filter((m) => m.best != null).length), t.startedL, '#7B5CFA', '#F1ECFE'], [info.mocks.some((m) => m.best != null) ? String(Math.max(...info.mocks.map((m) => m.best ?? 0))) : '—', t.best, '#10B981', '#E7F8F1']].map(([v, l, col, bg]) => (
            <div key={l} className="rounded-2xl p-3 text-center" style={{ background: bg }}><p className="text-2xl font-extrabold" style={{ color: col }}>{v}</p><p className="text-xs font-semibold text-gray-600">{l}</p></div>
          ))}
        </div>
      )}
      <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {info?.mocks.map((m) => {
          const hue = HUES[(m.mock_no - 1) % HUES.length];
          return (
            <div key={m.mock_no} className={`group relative overflow-hidden rounded-2xl border border-gray-100 bg-white p-4 shadow-sm transition-all dark:border-slate-800 dark:bg-slate-900 ${m.ready ? 'hover:-translate-y-0.5 hover:shadow-md' : 'opacity-55'}`}>
              <span className="absolute inset-x-0 top-0 h-1" style={{ background: m.ready ? `linear-gradient(90deg, ${hue}, ${hue}66)` : '#D1D5DB' }} />
              <div className="flex items-start justify-between">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl text-xl font-extrabold text-white shadow-sm" style={{ background: m.ready ? `linear-gradient(135deg, ${hue}, ${hue}BB)` : '#9CA3AF' }}>{m.mock_no}</span>
                {!m.ready ? <span className="rounded-full bg-gray-100 px-2 py-0.5 text-[10px] font-bold text-gray-500 dark:bg-slate-800">{t.preparing}</span>
                  : m.best != null ? <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:bg-emerald-500/10">{t.best}: {m.best}</span>
                  : <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[10px] font-bold text-[#378ADD] dark:bg-blue-500/10">{t.newL}</span>}
              </div>
              <p className="mt-3 font-bold">{t.mock} {m.mock_no}</p>
              <p className="text-xs text-gray-400">{info.total_items} {t.items} · {info.total_minutes} {t.min}</p>
              <button disabled={!m.ready || busy} onClick={() => startMock(m.mock_no)}
                className="mt-3 flex w-full items-center justify-center gap-1 rounded-xl bg-gradient-to-r from-[#4C6FFF] to-[#7B5CFA] py-2.5 text-xs font-bold text-white disabled:cursor-not-allowed disabled:opacity-60">
                {m.locked && <Lock className="h-3 w-3" />}{t.start}
              </button>
            </div>
          );
        })}
      </div>
      {info && (
        <div className="mt-6 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <p className="text-sm font-bold">{t.dist}</p>
          <div className="mt-3 flex h-3 overflow-hidden rounded-full">
            {info.sections.map((s, i) => <span key={s.key} style={{ width: `${(s.count / Math.max(1, info.total_items)) * 100}%`, background: HUES[i % HUES.length] }} />)}
          </div>
          <ul className="mt-3 space-y-1.5">
            {info.sections.map((s, i) => (
              <li key={s.key} className="flex items-center justify-between text-xs text-gray-600 dark:text-slate-300">
                <span className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full" style={{ background: HUES[i % HUES.length] }} />{t.cats[s.key]}</span>
                <span className="text-gray-400">{s.count} {t.items} · {s.minutes} {t.min}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

function ResultView({ result, t, wrongOnly, setWrongOnly, onBack }: {
  result: CertResult; t: typeof S.tr; wrongOnly: boolean; setWrongOnly: (v: boolean) => void; onBack: () => void;
}) {
  const [ticks, setTicks] = useState<Record<string, boolean>>({});
  const [showModel, setShowModel] = useState<Record<string, boolean>>({});
  const rev = result.review.filter((r) => !wrongOnly || !r.is_correct);
  return (
    <div className="mx-auto max-w-3xl p-4 sm:p-6">
      <div className="rounded-2xl border border-gray-100 bg-white p-6 text-center shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <Trophy className="mx-auto mb-2 h-8 w-8 text-amber-500" />
        <p className="text-4xl font-extrabold text-gray-900 dark:text-white">{result.score}</p>
        <p className="text-sm text-gray-500">{t.score} / 100</p>
        <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
          <div><p className="font-bold">{result.correct}/{result.total}</p><p className="text-gray-400">{t.correct}</p></div>
          <div><p className="font-bold">{fmt(result.elapsed_sec ?? 0)}</p><p className="text-gray-400">{t.time}</p></div>
        </div>
        {result.writing.length > 0 && <p className="mt-3 text-xs text-gray-400">{t.writingNote}</p>}
      </div>
      {result.analysis && <ExamAnalysisPanel a={result.analysis} />}

      {result.writing.length > 0 && (
        <div className="mt-4 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <h2 className="mb-1 text-sm font-bold">{t.writingTitle}</h2>
          <p className="mb-3 text-xs text-gray-500">{t.modelHint}</p>
          {result.writing.map((w) => {
            const done = w.rubric.filter((_, i) => ticks[`${w.id}-${i}`]).length;
            return (
              <div key={w.id} className="mb-5 border-t border-gray-100 pt-4 first:border-0 first:pt-0 dark:border-slate-800">
                <p dir="auto" className="mb-2 whitespace-pre-line text-sm font-semibold">{w.prompt}</p>
                {w.data && <div className="mb-2 rounded-xl bg-gray-50 p-3 dark:bg-slate-800"><Table text={w.data} /></div>}
                <p className="text-xs font-bold text-gray-400">{t.yourText} · {w.word_count} {t.words}{w.min_words ? ` / ${w.min_words}` : ''}</p>
                <p dir="auto" className="mt-1 whitespace-pre-line rounded-xl bg-blue-50 p-3 text-sm dark:bg-blue-500/10">{w.text || '—'}</p>
                <p className="mt-3 text-xs font-bold text-gray-500">{t.criteria} ({done}/{w.rubric.length} {t.crit})</p>
                <div className="mt-1 flex flex-col gap-1.5">
                  {w.rubric.map((c, i) => (
                    <label key={i} className="flex cursor-pointer items-start gap-2 text-xs text-gray-700 dark:text-slate-300">
                      <input type="checkbox" className="mt-0.5" checked={!!ticks[`${w.id}-${i}`]} onChange={(e) => setTicks({ ...ticks, [`${w.id}-${i}`]: e.target.checked })} />
                      <span dir="auto">{c}</span>
                    </label>
                  ))}
                </div>
                {w.model_answer && (
                  <>
                    <button onClick={() => setShowModel({ ...showModel, [w.id]: !showModel[w.id] })} className="mt-3 text-xs font-semibold text-[#378ADD]">{showModel[w.id] ? t.hideModel : t.showModel}</button>
                    {showModel[w.id] && <p dir="auto" className="mt-2 whitespace-pre-line rounded-xl bg-emerald-50 p-3 text-sm dark:bg-emerald-500/10"><b>{t.model}:</b>{'\n\n'}{w.model_answer}</p>}
                  </>
                )}
              </div>
            );
          })}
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
            {r.passage && (
              <details className="mb-2 rounded-lg bg-gray-50 p-3 text-xs dark:bg-slate-800">
                <summary className="cursor-pointer font-semibold">{r.category === 'listening' ? t.transcript : 'Text'}</summary>
                <p dir="auto" className="mt-2 whitespace-pre-line">{r.passage}</p>
              </details>
            )}
            <p dir="auto" className="mb-2 whitespace-pre-line font-semibold">{r.question_text}</p>
            <p className="text-xs">{t.yours}: <b>{r.selected ? `${LETTER[r.selected]}. ${r.options.find((o) => o.id === r.selected)?.text ?? ''}` : t.empty}</b></p>
            <p className="text-xs">{t.right}: <b>{LETTER[r.correct_option]}. {r.options.find((o) => o.id === r.correct_option)?.text}</b></p>
            {r.explanation && <p className="mt-2 text-xs text-gray-600 dark:text-slate-400"><b>{t.expl}:</b> {r.explanation}</p>}
          </div>
        ))}
      </div>
      <button onClick={onBack} className="mt-4 w-full rounded-xl bg-gray-100 py-3 text-sm font-medium dark:bg-slate-800">{t.again}</button>
    </div>
  );
}

export default function CertMockPage() {
  const { locale } = useLocale();
  if (!isExamLocale(locale)) return <ComingSoon name="IELTS / TOEFL" />;
  return (
    <Suspense fallback={<div className="flex min-h-[60vh] items-center justify-center"><Loader2 className="h-6 w-6 animate-spin text-gray-400" /></div>}>
      <CertInner />
    </Suspense>
  );
}
