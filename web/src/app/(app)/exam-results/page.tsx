'use client';

// Sınav Sonuç Analizi (15 Aralık 2026): deneme sınavlarının ve pratik sınavların sonuçlarından kişiye yol gösteren analiz.
import { useState } from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { BarChart3, ChevronDown, Loader2, Medal, Trophy } from 'lucide-react';
import { Delta, Heatmap, Legend, LineChart, PALETTE, Ring, Sparkline, WeeklyBars } from '@/components/exams/charts';
import { mockApi } from '@/lib/api';
import { examDisplayName } from '@/lib/examLabels';
import { useLocale } from '@/lib/i18n';
import { ComingSoon } from '@/components/exams/ComingSoon';
import { isExamLocale } from '@/lib/examSoon';

const T = {
  tr: {
    dTitle: 'Bugünün sınav planı', dReview: 'Kelime tekrarı', dReviewSub: 'Bugün tekrar zamanı gelen kelimeler', dWrong: 'Hata tekrarı (10 soru)', dWrongSub: 'Önceki denemelerde yanlış yaptığın sorular', dWrongEmpty: 'Henüz yanlış soru yok; bir deneme çöz', dShort: 'Kısa deneme', dShortSub: 'Sıradaki deneme için 20 soru', dDone: 'Bugün tamamlandı', dGo: 'Başla',
    tabOverview: 'Genel bakış', tabExams: 'Sınavlarım', tabTopics: 'Konu ve pratik',
    kpiAvgPct: 'Ort. yüzdelik', kpiAvgPctNote: 'Katılımcıların önünde olduğun oran', kpiPractice: 'Pratik doğruluğu',
    scoreTrend: 'Puan gelişimi', radarTitle: 'Soru türü haritası', examsTitle: 'Sınav sınav sonuçların', rankTitle: 'Sıralama gelişimi (yüzdelik)', rankNote: 'Yüksek = katılımcıların daha büyük kısmını geçtin',
    colExam: 'Sınav', colScore: 'Puan', colCorrect: 'Doğru', colTime: 'Süre', colRank: 'Sıralama', change: 'Önceki sınava göre', top: 'ilk %', noRank: 'Sıralama yok',
    live: 'Canlı', mock: 'Deneme', shortTag: 'kısa', fullTag: 'tam', details: 'Tür bazlı sonuç', noExams: 'Henüz çözülmüş sınav yok.',
    practiceTrend: 'Pratik sınav doğruluğu (zaman içinde)', catTrends: 'Soru türü gelişimi', topicTrends: 'Konu bazlı haftalık gelişim', vsPrev: 'önceki haftaya göre',
    noPractice: 'Konu bazlı pratik çözdükçe grafikler burada oluşur.', sessionsN: 'oturum', questionsN: 'soru', practiceNow: 'Pratik yap',
    heroTitle: 'Tahmini sınav puanın', toNext: 'seviyesine', pointsNeeded: 'puan kaldı', topLevel: 'En üst seviyedesin', sinceFirst: 'ilk sınavından beri', totalQ: 'Çözülen soru', studyTime: 'Sınav süresi', activeDays: 'Aktif gün', streakDays: 'Gün seri',
    hrs: 'sa', mins: 'dk', activityTitle: 'Çalışma aktivitesi (son 12 hafta)', weeklyTitle: 'Haftalık soru sayısı', byTypeTitle: 'Sınav türüne göre özet', colCount: 'Sınav', colAvg: 'Ortalama', colBest: 'En iyi', colLast: 'Son', colChange: 'Gelişim',
    insightsTitle: 'Öne çıkanlar', strongest: 'En güçlü türün', weakestT: 'En çok geliştirebileceğin tür', speed: 'Soru başına süre', bestRankT: 'En iyi sıralaman', secShort: 'sn', nextStep: 'Bir sonraki adım', nextStepSub: 'Düzenli deneme çözdükçe tahmini puanın daha doğru hale gelir.',
    nextStepBtn: 'Yeni deneme çöz', mockTotal: 'Deneme sorusu', practiceTotal: 'Pratik sorusu',
    title: 'Sınav Sonuç Analizi', empty: 'Henüz deneme sınavı çözmedin. İlk denemeni çözünce analiz burada görünür.',
    start: 'YDS denemesine başla', est: 'Tahmini puan', estNote: 'Son 5 sınavın ortalaması', level: 'Seviye', best: 'En iyi', count: 'Sınav sayısı',
    trend: 'Puan eğilimi', weak: 'Öncelikli çalışman gerekenler', weakNote: 'Soru türlerine göre en düşük doğruluğun',
    all: 'Soru türüne göre doğruluk', practice: 'Pratik sınavlar (sınav türüne göre)', topics: 'Zayıf konular', recent: 'Son sınavlar',
    levels: 'Soru türlerindeki durumun', levelsNote: 'Zayıf (%40 altı), orta (%40–69) ve iyi (%70 üstü) olduğun türler', lvWeak: 'Zayıf', lvMid: 'Orta', lvGood: 'İyi',
    advice: 'Öneri', practiceBtn: 'Bu konuda pratik yap', grammarMap: 'Dilbilgisi yol haritası', tactics: 'Sınav taktikleri', mockBtn: 'Denemeye git',
    cats: {
      vocab: 'Kelime', grammar: 'Dil bilgisi', vocab_grammar: 'Kelime ve dil bilgisi', cloze: 'Cloze test', sentence_completion: 'Cümle tamamlama',
      translation_en_tr: 'Çeviri (Yabancı→TR)', translation_tr_en: 'Çeviri (TR→Yabancı)', reading: 'Okuduğunu anlama', dialogue: 'Diyalog tamamlama',
      close_meaning: 'Yakın anlamlı cümle', paragraph_completion: 'Paragraf tamamlama', irrelevant_sentence: 'Anlam bütünlüğünü bozan cümle',
    } as Record<string, string>,
    tips: {
      vocab: 'Sınav listesi kelime kartlarıyla tekrar et; phrasal verb ve collocation\'lara ağırlık ver.',
      grammar: 'Dilbilgisi yol haritasından zayıf konuları sırayla çalış; her konudan 10 soru çöz.',
      vocab_grammar: 'Önce dilbilgisi yapılarını (zaman, edat, bağlaç) pekiştir, sonra kelime kartlarına geç.',
      cloze: 'Boşluktan önce ve sonra bağlaç/zamir ipuçlarına bak; metnin genel akışını önce hızlı oku.',
      sentence_completion: 'Bağlaçların (although, unless, because) mantık ilişkisini çıkar; ardından dil bilgisi uyumunu kontrol et.',
      translation_en_tr: 'Cümleyi özne-yüklem-bağlaç olarak parçala; bağlaçları ve zaman yapısını ilk eleme noktası yap.',
      translation_tr_en: 'Türkçe cümlenin zaman ve koşul yapısını belirle; seçeneklerdeki zaman uyumsuzlarını ele.',
      reading: 'Önce soruları oku, sonra metni tara; ana fikir ve çıkarım sorularında her seçeneği metinle doğrula.',
      dialogue: 'Konuşmanın tonuna ve soru-cevap uyumuna dikkat et; kalıp ifadeleri çalış.',
      close_meaning: 'Cümlenin yapısını (devrik, edilgen, koşul) tanı ve aynı anlamı veren yapıyı eşleştir.',
      paragraph_completion: 'Boşluktan önceki ve sonraki cümlelerin bağını (bağlaç, zamir) bul.',
      irrelevant_sentence: 'Paragrafın ana fikrini bul; konudan sapan, bağlaç/zamir bağı olmayan cümleyi işaretle.',
    } as Record<string, string>,
  },
  en: {
    dTitle: "Today's exam plan", dReview: 'Word review', dReviewSub: 'Words due for review today', dWrong: 'Mistake review (10 questions)', dWrongSub: 'Questions you got wrong in earlier mocks', dWrongEmpty: 'No mistakes yet; take a mock first', dShort: 'Short mock', dShortSub: '20 questions from your next mock', dDone: 'Done today', dGo: 'Start',
    tabOverview: 'Overview', tabExams: 'My exams', tabTopics: 'Topics & practice',
    kpiAvgPct: 'Avg. percentile', kpiAvgPctNote: 'Share of participants you beat', kpiPractice: 'Practice accuracy',
    scoreTrend: 'Score progress', radarTitle: 'Question-type map', examsTitle: 'Your results, exam by exam', rankTitle: 'Ranking progress (percentile)', rankNote: 'Higher = you beat more of the participants',
    colExam: 'Exam', colScore: 'Score', colCorrect: 'Correct', colTime: 'Time', colRank: 'Rank', change: 'vs previous exam', top: 'top ', noRank: 'No ranking',
    live: 'Live', mock: 'Mock', shortTag: 'short', fullTag: 'full', details: 'Result by type', noExams: 'No exam taken yet.',
    practiceTrend: 'Practice accuracy over time', catTrends: 'Question-type progress', topicTrends: 'Weekly progress by topic', vsPrev: 'vs previous week',
    noPractice: 'Charts appear here as you do topic-based practice.', sessionsN: 'sessions', questionsN: 'questions', practiceNow: 'Practise',
    heroTitle: 'Your estimated exam score', toNext: 'level', pointsNeeded: 'points to go', topLevel: 'You are at the top level', sinceFirst: 'since your first exam', totalQ: 'Questions solved', studyTime: 'Exam time', activeDays: 'Active days', streakDays: 'Day streak',
    hrs: 'h', mins: 'min', activityTitle: 'Study activity (last 12 weeks)', weeklyTitle: 'Questions per week', byTypeTitle: 'Summary by exam type', colCount: 'Exams', colAvg: 'Average', colBest: 'Best', colLast: 'Last', colChange: 'Progress',
    insightsTitle: 'Highlights', strongest: 'Your strongest type', weakestT: 'Biggest room to grow', speed: 'Time per question', bestRankT: 'Your best rank', secShort: 's', nextStep: 'Next step', nextStepSub: 'Your estimate gets more accurate as you take mocks regularly.',
    nextStepBtn: 'Take a new mock', mockTotal: 'Mock questions', practiceTotal: 'Practice questions',
    title: 'Exam Result Analysis', empty: 'You have not taken a mock exam yet. Your analysis will appear here after your first one.',
    start: 'Start a YDS mock', est: 'Estimated score', estNote: 'Average of your last 5 exams', level: 'Level', best: 'Best', count: 'Exams taken',
    trend: 'Score trend', weak: 'What to work on first', weakNote: 'Your lowest accuracy by question type',
    all: 'Accuracy by question type', practice: 'Practice exams (by exam type)', topics: 'Weak topics', recent: 'Recent exams',
    levels: 'Your level by question type', levelsNote: 'Types where you are weak (under 40%), average (40–69%) and strong (70%+)', lvWeak: 'Weak', lvMid: 'Average', lvGood: 'Strong',
    advice: 'Tip', practiceBtn: 'Practise this topic', grammarMap: 'Grammar roadmap', tactics: 'Exam tactics', mockBtn: 'Go to mocks',
    cats: {
      vocab: 'Vocabulary', grammar: 'Grammar', vocab_grammar: 'Vocabulary & grammar', cloze: 'Cloze test', sentence_completion: 'Sentence completion',
      translation_en_tr: 'Translation (foreign→TR)', translation_tr_en: 'Translation (TR→foreign)', reading: 'Reading comprehension', dialogue: 'Dialogue completion',
      close_meaning: 'Closest meaning', paragraph_completion: 'Paragraph completion', irrelevant_sentence: 'Irrelevant sentence',
    } as Record<string, string>,
    tips: {
      vocab: 'Review with exam word cards; focus on phrasal verbs and collocations.',
      grammar: 'Work through weak topics in the grammar roadmap; do 10 questions per topic.',
      vocab_grammar: 'Consolidate grammar structures (tenses, prepositions, connectors) first, then word cards.',
      cloze: 'Look for connector/pronoun clues around each blank; skim the whole passage first.',
      sentence_completion: 'Work out the logical relation of connectors, then check grammatical fit.',
      translation_en_tr: 'Break the sentence into subject, verb and connectors; use tense and connectors to eliminate options.',
      translation_tr_en: 'Identify tense and condition in the Turkish sentence; eliminate options with mismatched tense.',
      reading: 'Read the questions first, then scan; verify every option against the text for inference questions.',
      dialogue: 'Watch the tone and question-answer fit; learn common set phrases.',
      close_meaning: 'Recognise the structure (inversion, passive, conditional) and match it with an equivalent one.',
      paragraph_completion: 'Find the link (connector, pronoun) to the sentences before and after the gap.',
      irrelevant_sentence: 'Find the main idea; mark the sentence that drifts off topic and lacks links.',
    } as Record<string, string>,
  },
};

function Bar({ pct }: { pct: number }) {
  return (
    <div className="h-2 rounded-full bg-gray-100 dark:bg-slate-800">
      <div className={`h-2 rounded-full ${pct >= 70 ? 'bg-emerald-500' : pct >= 40 ? 'bg-amber-500' : 'bg-red-500'}`} style={{ width: `${pct}%` }} />
    </div>
  );
}

const fmtTime = (s: number | null) => (s == null ? '-' : `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`);
type Tab = 'overview' | 'exams' | 'topics';

function ExamResultsPageInner() {
  const { locale } = useLocale();
  const t = locale === 'tr' ? T.tr : T.en;
  const { data, isLoading } = useQuery({ queryKey: ['mock-analysis'], queryFn: mockApi.analysis });
  const { data: daily } = useQuery({ queryKey: ['mock-daily'], queryFn: () => mockApi.daily() });
  const [tab, setTab] = useState<Tab>('overview');
  const [open, setOpen] = useState<string | null>(null);
  const [target, setTarget] = useState<number>(() => { try { return Number(localStorage.getItem('exam_target_score')) || 70; } catch { return 70; } });
  const saveTarget = (v: number) => { setTarget(v); try { localStorage.setItem('exam_target_score', String(v)); } catch { /* yok say */ } };
  const card = 'rounded-2xl border border-gray-100 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900';
  const dateOf = (iso: string) => new Date(iso).toLocaleDateString(locale === 'tr' ? 'tr-TR' : 'en-GB', { day: 'numeric', month: 'short' });

  if (isLoading) return <div className="flex min-h-[60vh] items-center justify-center"><Loader2 className="h-6 w-6 animate-spin text-gray-400" /></div>;
  const hasMock = !!data && data.mock_count > 0;
  const hasPractice = !!data && (data.practice_by_type.length > 0 || data.weak_topics.length > 0 || data.practice_series.length > 0);
  const examTitle = (e: { exam_type: string; field: string | null; kind: string; mock_no: number | null; live: boolean }) =>
    `${e.exam_type === 'yds' ? 'YDS' : `YÖKDİL${e.field ? ` ${e.field === 'fen' ? (locale === 'tr' ? 'Fen' : 'Natural') : e.field === 'saglik' ? (locale === 'tr' ? 'Sağlık' : 'Health') : (locale === 'tr' ? 'Sosyal' : 'Social')}` : ''}`} ${e.live ? t.live : `${t.mock} ${e.mock_no}`}${e.live ? '' : ` · ${e.kind === 'short' ? t.shortTag : t.fullTag}`}`;

  const chrono = data ? [...data.exams].reverse() : [];
  const types = Array.from(new Set(chrono.map((e) => e.exam_type)));
  const scoreSeries = types.map((ty, k) => ({ name: ty === 'yds' ? 'YDS' : 'YÖKDİL', color: PALETTE[k], points: chrono.map((e) => (e.exam_type === ty ? e.score : null)) }));
  const withRank = chrono.filter((e) => (e.participants ?? 0) > 1 && e.percentile !== undefined);
  const avgPct = withRank.length ? Math.round(withRank.reduce((a, e) => a + (e.percentile ?? 0), 0) / withRank.length) : null;
  const practiceTotal = data ? data.practice_by_type.reduce((a, p) => a + p.total, 0) : 0;
  const practiceAcc = data && practiceTotal ? Math.round(data.practice_by_type.reduce((a, p) => a + p.correct, 0) * 100 / practiceTotal) : null;
  const prevOf = (i: number) => { const cur = data!.exams[i]; return data!.exams.slice(i + 1).find((x) => x.exam_type === cur.exam_type && x.field === cur.field); };

  const L = (tr: string, en: string) => (locale === 'tr' ? tr : en);
  const practiceBtn = (cat: string) => (<span className="mt-2 flex flex-wrap gap-2"><Link href={`/mock/yds?cat=${encodeURIComponent(cat)}`} className="inline-block rounded-lg bg-[#378ADD] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#2f78c4]">⚡ {L('Bu türden 10 soru çöz', 'Practice 10 of this type')}</Link><Link href="/error-workshop" className="inline-block rounded-lg border border-[#378ADD] px-3 py-1.5 text-xs font-bold text-[#378ADD]">🛠️ {L('Hata Atölyesi', 'Mistake Workshop')}</Link></span>);
  const lvColor = (p: number) => (p >= 70 ? '#10B981' : p >= 40 ? '#F59E0B' : '#EF4444');
  const tabBtn = (id: Tab, label: string) => (
    <button key={id} onClick={() => setTab(id)} className={`flex-1 rounded-lg px-3 py-2 text-sm font-semibold transition-colors ${tab === id ? 'bg-white text-[#378ADD] shadow-sm dark:bg-slate-900' : 'text-gray-500'}`}>{label}</button>
  );

  return (
    <div className="mx-auto max-w-4xl p-4 sm:p-6">
      <div className="overflow-hidden rounded-3xl bg-gradient-to-br from-[#0B1330] via-[#16214d] to-[#2a2370] p-6 text-white shadow-lg">
        <p className="text-xs font-semibold uppercase tracking-widest text-white/50">{L('Performans merkezi', 'Performance center')}</p>
        <h1 className="mt-1 flex items-center gap-2 text-2xl font-extrabold sm:text-3xl"><BarChart3 className="h-6 w-6 text-[#7BA7FF]" />{t.title}</h1>
        <p className="mt-2 max-w-2xl text-sm text-white/70">{L('Deneme sınavların, sıralamaların ve konu pratiklerin tek yerde: nerede güçlüsün, nerede puan kaybediyorsun, nasıl ilerliyorsun.', 'Your mocks, rankings and topic practice in one place: where you are strong, where you lose points, how you are progressing.')}</p>
        <button onClick={() => window.print()} className="mt-4 rounded-lg bg-white/10 px-3 py-1.5 text-xs font-bold text-white hover:bg-white/20 print:hidden">🖨️ {L('Raporu yazdır / PDF kaydet', 'Print / save as PDF')}</button>
        <style>{'@media print{aside,nav,header{display:none!important}}'}</style>
        <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {[[data ? data.mock_count : 0, L('Deneme', 'Mocks'), '#7BA7FF'], [data?.best_score ?? '-', L('En iyi puan', 'Best score'), '#6EE7B7'], [data?.estimated_level ?? '-', L('Tahmini seviye', 'Est. level'), '#FCD34D'], [data ? data.overview.total_questions.toLocaleString() : 0, L('Çözülen soru', 'Questions'), '#C4B5FD']].map(([v, l, col]) => (
            <div key={String(l)} className="rounded-xl bg-white/10 px-3 py-2.5 text-center"><p className="text-xl font-extrabold" style={{ color: col as string }}>{v}</p><p className="text-[10px] uppercase tracking-wide text-white/60">{l}</p></div>
          ))}
        </div>
      </div>

      {daily && (
        <div className={`${card} mt-4`}>
          <h2 className="mb-3 text-sm font-bold">{t.dTitle}</h2>
          <div className="grid gap-2 sm:grid-cols-3">
            {[
              { href: '/flashcards', title: t.dReview, sub: t.dReviewSub, ok: true, done: false },
              { href: '/error-workshop', title: t.dWrong, sub: daily.wrong_pool > 0 || daily.done_today ? t.dWrongSub : t.dWrongEmpty, ok: daily.wrong_pool > 0 && !daily.done_today, done: daily.done_today },
              { href: daily.next_short_mock ? `/mock/yds?short=${daily.next_short_mock}` : '/mock/yds', title: t.dShort, sub: t.dShortSub, ok: true, done: false },
            ].map((x) => (
              <Link key={x.title} href={x.ok ? x.href : '#'} className={`flex items-center justify-between rounded-xl border border-gray-100 px-3 py-2.5 text-sm dark:border-slate-800 ${x.ok ? 'hover:border-[#378ADD]/50' : 'pointer-events-none opacity-50'}`}>
                <span><span className="block font-semibold">{x.title}</span><span className="text-xs text-gray-400">{x.sub}</span></span>
                <span className="ml-2 shrink-0 text-xs font-bold text-[#378ADD]">{x.done ? t.dDone : t.dGo}</span>
              </Link>
            ))}
          </div>
        </div>
      )}

      {!hasMock && !hasPractice && (
        <div className={`${card} mt-4 text-center`}>
          <p className="text-sm text-gray-500">{t.empty}</p>
          <Link href="/mock/yds" className="mt-4 inline-block rounded-xl bg-[#378ADD] px-5 py-2.5 text-sm font-semibold text-white">{t.start}</Link>
        </div>
      )}

      {(hasMock || hasPractice) && data && (
        <>
          <div className="mt-4 flex gap-1 rounded-xl bg-gray-100 p-1 dark:bg-slate-800">
            {tabBtn('overview', t.tabOverview)}{tabBtn('exams', t.tabExams)}{tabBtn('topics', t.tabTopics)}
          </div>

          {tab === 'overview' && (
            <>
              {(() => {
                const ov = data.overview;
                const hrs = Math.floor(ov.study_seconds / 3600), mins = Math.floor((ov.study_seconds % 3600) / 60);
                const stat = (v: string | number, l: string) => (<div className="rounded-xl bg-white/10 px-3 py-2 text-center"><p className="text-lg font-extrabold text-white">{v}</p><p className="text-[10px] uppercase tracking-wide text-white/60">{l}</p></div>);
                return (
                  <div className="mt-4 overflow-hidden rounded-3xl bg-gradient-to-br from-[#0B1330] via-[#16214d] to-[#2a2370] p-5 text-white shadow-lg sm:p-6">
                    <div className="flex flex-col items-center gap-5 sm:flex-row sm:items-center">
                      <Ring value={data.estimated_score ?? 0} label={data.estimated_score !== null ? String(data.estimated_score) : '-'} sub="/ 100" />
                      <div className="w-full flex-1">
                        <p className="text-xs font-semibold uppercase tracking-wide text-white/60">{t.heroTitle}</p>
                        <p className="mt-1 text-2xl font-extrabold">{data.estimated_level ? `${t.level}: ${data.estimated_level}` : t.level + ': -'}</p>
                        <p className="mt-1 text-sm text-white/80">
                          {ov.next_level ? `${ov.next_level.level} ${t.toNext}: ${ov.next_level.need} ${t.pointsNeeded}` : data.estimated_level ? t.topLevel : t.estNote}
                        </p>
                        {ov.improvement !== null && (
                          <p className="mt-2 inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-bold">
                            <span className={ov.improvement >= 0 ? 'text-emerald-300' : 'text-red-300'}>{ov.improvement >= 0 ? '▲' : '▼'} {Math.abs(ov.improvement)}</span>
                            <span className="text-white/70">{t.sinceFirst}</span>
                          </p>
                        )}
                        <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
                          {stat(ov.total_questions.toLocaleString(), t.totalQ)}
                          {stat(hrs ? `${hrs}${t.hrs} ${mins}${t.mins}` : `${mins}${t.mins}`, t.studyTime)}
                          {stat(ov.active_days, t.activeDays)}
                          {stat(`🔥 ${ov.streak}`, t.streakDays)}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })()}

              <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className={card}><Trophy className="mb-1 h-4 w-4 text-amber-500" /><p className="text-2xl font-extrabold">{data.best_score ?? '-'}</p><p className="text-xs text-gray-400">{t.best}</p></div>
                <div className={card}><p className="mb-1 text-xs">📝</p><p className="text-2xl font-extrabold">{data.mock_count}</p><p className="text-xs text-gray-400">{t.count}</p></div>
                <div className={card}><Medal className="mb-1 h-4 w-4 text-violet-500" /><p className="text-2xl font-extrabold">{avgPct !== null ? `%${avgPct}` : '-'}</p><p className="text-xs text-gray-400" title={t.kpiAvgPctNote}>{t.kpiAvgPct}</p></div>
                <div className={card}><p className="mb-1 text-xs">🎯</p><p className="text-2xl font-extrabold">{practiceAcc !== null ? `%${practiceAcc}` : '-'}</p><p className="text-xs text-gray-400">{t.kpiPractice}</p></div>
              </div>

              {chrono.length > 0 && (
                <div className={`${card} mt-4`}>
                  <h2 className="mb-2 text-sm font-bold">{t.scoreTrend}</h2>
                  <LineChart series={scoreSeries} labels={chrono.map((e) => dateOf(e.at))} />
                  <Legend series={scoreSeries} />
                </div>
              )}

              {(() => {
                const cur = data.estimated_score ?? 0;
                const pct = Math.min(100, Math.round((cur / target) * 100));
                const hm = data.overview.heatmap;
                const last28 = hm.slice(-28);
                const act = last28.filter((d) => d.count > 0).length;
                const dayNames = locale === 'tr' ? ['Paz', 'Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt'] : ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
                const byDay = [0, 0, 0, 0, 0, 0, 0];
                hm.forEach((d) => { byDay[new Date(d.date).getDay()] += d.count; });
                const maxDay = Math.max(...byDay, 1);
                const bestDay = byDay.indexOf(Math.max(...byDay));
                const activeAll = hm.filter((d) => d.count > 0);
                const perDay = activeAll.length ? Math.round(activeAll.reduce((a, d) => a + d.count, 0) / activeAll.length) : 0;
                const gap = Math.max(0, target - cur);
                return (
                  <div className="mt-4 grid gap-4 md:grid-cols-2">
                    <div className={card}>
                      <h2 className="text-sm font-bold">🎯 {L('Hedef puanın', 'Your target score')}</h2>
                      <div className="mt-3 flex items-center gap-3">
                        <input type="range" min={40} max={100} step={5} value={target} onChange={(e) => saveTarget(Number(e.target.value))} className="flex-1 accent-[#378ADD]" />
                        <span className="text-2xl font-extrabold text-[#378ADD]">{target}</span>
                      </div>
                      <div className="mt-3 h-3 overflow-hidden rounded-full bg-gray-100 dark:bg-slate-800"><div className="h-3 rounded-full bg-gradient-to-r from-[#4C6FFF] to-[#10B981]" style={{ width: `${pct}%` }} /></div>
                      <p className="mt-2 text-xs text-gray-500">{L('Tahmini puanın', 'Estimated score')}: <b>{cur || '-'}</b> · {gap > 0 ? L(`Hedefe ${gap} puan kaldı (%${pct})`, `${gap} points to go (${pct}%)`) : L('Hedefe ulaştın! 🎉', 'Target reached! 🎉')}</p>
                    </div>
                    <div className={card}>
                      <h2 className="text-sm font-bold">📅 {L('Çalışma alışkanlığın', 'Your study habits')}</h2>
                      <div className="mt-3 flex items-end gap-1.5">
                        {byDay.map((v, i) => (
                          <div key={i} className="flex flex-1 flex-col items-center gap-1">
                            <div className="w-full rounded-t-md" style={{ height: `${Math.max(4, (v / maxDay) * 56)}px`, background: i === bestDay && v > 0 ? '#F59E0B' : '#378ADD' }} />
                            <span className="text-[10px] text-gray-400">{dayNames[i]}</span>
                          </div>
                        ))}
                      </div>
                      <p className="mt-2 text-xs text-gray-500">{L('Son 28 günde', 'Last 28 days')}: <b>{act}</b> {L('aktif gün', 'active days')} · {L('Aktif günde ortalama', 'Avg per active day')}: <b>{perDay}</b> {L('soru', 'questions')}{activeAll.length ? ` · ${L('En verimli gün', 'Best day')}: ${dayNames[bestDay]}` : ''}</p>
                    </div>
                  </div>
                );
              })()}

              <div className="mt-4 grid gap-4 md:grid-cols-2">
                <div className={card}>
                  <h2 className="mb-3 text-sm font-bold">{t.activityTitle}</h2>
                  <Heatmap days={data.overview.heatmap} locale={locale} />
                  <p className="mt-2 text-[11px] text-gray-400">{t.mockTotal}: {data.overview.mock_questions.toLocaleString()} · {t.practiceTotal}: {data.overview.practice_questions.toLocaleString()}</p>
                </div>
                <div className={card}>
                  <h2 className="mb-3 text-sm font-bold">{t.weeklyTitle}</h2>
                  {data.overview.weekly.length > 0 ? <WeeklyBars items={data.overview.weekly} /> : <p className="text-sm text-gray-400">{t.noExams}</p>}
                </div>
              </div>

              {data.overview.types.length > 0 && (
                <div className={`${card} mt-4 overflow-x-auto`}>
                  <h2 className="mb-3 text-sm font-bold">{t.byTypeTitle}</h2>
                  <table className="w-full text-left text-sm">
                    <thead><tr className="text-xs text-gray-400"><th className="pb-2 font-semibold">{t.colExam}</th><th className="pb-2 font-semibold">{t.colCount}</th><th className="pb-2 font-semibold">{t.colAvg}</th><th className="pb-2 font-semibold">{t.colBest}</th><th className="pb-2 font-semibold">{t.colLast}</th><th className="pb-2 font-semibold">{t.colChange}</th></tr></thead>
                    <tbody>
                      {data.overview.types.map((r) => (
                        <tr key={`${r.exam_type}${r.field}`} className="border-t border-gray-100 dark:border-slate-800">
                          <td className="py-2 font-bold">{r.exam_type === 'yds' ? 'YDS' : `YÖKDİL${r.field ? ` ${r.field === 'fen' ? (locale === 'tr' ? 'Fen' : 'Natural') : r.field === 'saglik' ? (locale === 'tr' ? 'Sağlık' : 'Health') : (locale === 'tr' ? 'Sosyal' : 'Social')}` : ''}`}</td>
                          <td>{r.count}</td><td>{r.avg}</td><td>{r.best}</td><td>{r.last}</td><td><Delta value={r.change} /></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {data.categories.length >= 2 && (
                <div className={`${card} mt-4`}>
                  <h2 className="mb-3 text-sm font-bold">{t.insightsTitle}</h2>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="rounded-xl bg-emerald-50 p-3 dark:bg-emerald-500/10"><p className="text-xs text-emerald-700 dark:text-emerald-300">{t.strongest}</p><p className="font-bold">{t.cats[data.categories[data.categories.length - 1].category]} · {data.categories[data.categories.length - 1].pct}%</p></div>
                    <div className="rounded-xl bg-red-50 p-3 dark:bg-red-500/10"><p className="text-xs text-red-700 dark:text-red-300">{t.weakestT}</p><p className="font-bold">{t.cats[data.categories[0].category]} · {data.categories[0].pct}%</p></div>
                    {data.overview.avg_sec_per_question !== null && <div className="rounded-xl bg-blue-50 p-3 dark:bg-blue-500/10"><p className="text-xs text-blue-700 dark:text-blue-300">{t.speed}</p><p className="font-bold">{data.overview.avg_sec_per_question} {t.secShort}</p></div>}
                    {data.overview.best_rank !== null && <div className="rounded-xl bg-violet-50 p-3 dark:bg-violet-500/10"><p className="text-xs text-violet-700 dark:text-violet-300">{t.bestRankT}</p><p className="font-bold">#{data.overview.best_rank}</p></div>}
                  </div>
                  <div className="mt-4 flex items-center justify-between gap-3 rounded-xl bg-gradient-to-r from-[#4C6FFF] to-[#7B5CFA] p-4 text-white">
                    <div><p className="text-sm font-bold">{t.nextStep}</p><p className="text-xs text-white/80">{t.nextStepSub}</p></div>
                    <Link href="/mock/yds" className="shrink-0 rounded-lg bg-white px-3 py-2 text-xs font-bold text-[#378ADD]">{t.nextStepBtn}</Link>
                  </div>
                </div>
              )}

              {data.categories.length > 0 && (() => {
                const cats = [...data.categories].sort((x, y) => x.pct - y.pct);
                const tiers = [
                  { k: 'weak', title: t.lvWeak, color: '#EF4444', bg: 'bg-red-50 dark:bg-red-500/10', list: cats.filter((c) => c.pct < 40) },
                  { k: 'mid', title: t.lvMid, color: '#F59E0B', bg: 'bg-amber-50 dark:bg-amber-500/10', list: cats.filter((c) => c.pct >= 40 && c.pct < 70) },
                  { k: 'good', title: t.lvGood, color: '#10B981', bg: 'bg-emerald-50 dark:bg-emerald-500/10', list: cats.filter((c) => c.pct >= 70) },
                ];
                const totalQ = cats.reduce((a, c) => a + c.total, 0) || 1;
                const totalC = cats.reduce((a, c) => a + c.correct, 0);
                const focus = [...cats].map((c) => ({ ...c, gain: Math.round(((70 - c.pct) / 100) * c.total) })).filter((c) => c.gain > 0).sort((x, y) => y.gain - x.gain).slice(0, 3);
                const near = cats.filter((c) => c.pct >= 30 && c.pct < 40 || c.pct >= 60 && c.pct < 70);
                return (
                  <>
                    <div className="mt-4 grid grid-cols-3 gap-3">
                      {tiers.map((x) => (
                        <div key={x.k} className={`rounded-2xl p-4 text-center ${x.bg}`}>
                          <p className="text-3xl font-extrabold" style={{ color: x.color }}>{x.list.length}</p>
                          <p className="text-xs font-bold" style={{ color: x.color }}>{x.title}</p>
                        </div>
                      ))}
                    </div>

                    <div className={`${card} mt-4`}>
                      <h2 className="text-sm font-bold">{t.radarTitle}</h2>
                      <p className="mb-3 text-xs text-gray-400">{L('Her kutu bir soru türü; renk başarı düzeyini gösterir.', 'Each tile is a question type; colour shows your level.')}</p>
                      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
                        {cats.map((c) => (
                          <div key={c.category} className="rounded-xl p-3 text-white shadow-sm" style={{ background: `linear-gradient(135deg, ${lvColor(c.pct)}, ${lvColor(c.pct)}CC)` }}>
                            <p className="text-2xl font-extrabold">{c.pct}%</p>
                            <p className="text-[11px] font-semibold leading-tight text-white/90">{t.cats[c.category] ?? c.category}</p>
                            <p className="mt-1 text-[10px] text-white/70">{c.correct}/{c.total}</p>
                          </div>
                        ))}
                      </div>
                      <div className="mt-4">
                        <div className="flex h-3 overflow-hidden rounded-full">
                          {tiers.map((x) => x.list.length > 0 && <div key={x.k} style={{ width: `${(100 * x.list.reduce((a, c) => a + c.total, 0)) / totalQ}%`, background: x.color }} />)}
                        </div>
                        <p className="mt-1.5 text-[11px] text-gray-400">{L('Soru sayısına göre dağılım', 'Distribution by question count')} · {L('Genel doğruluk', 'Overall accuracy')}: <b className="text-gray-700 dark:text-slate-200">%{Math.round((100 * totalC) / totalQ)}</b></p>
                      </div>
                    </div>

                    <div className="mt-4 grid gap-4 md:grid-cols-2">
                      <div className={card}>
                        <h2 className="text-sm font-bold">🎯 {L('Öncelikli odak alanların', 'Your priority focus areas')}</h2>
                        <p className="mb-3 text-xs text-gray-400">{L('%70 hedefine ulaşırsan en çok puan getirecek türler.', 'Types that would earn the most if you reach 70%.')}</p>
                        {focus.length === 0 ? <p className="text-sm text-emerald-600">{L('Tüm türlerde hedefin üzerindesin, harika!', 'You are above target everywhere, great!')}</p> : focus.map((c, i) => (
                          <div key={c.category} className="mb-3 flex items-center gap-3 last:mb-0">
                            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-extrabold text-white" style={{ background: lvColor(c.pct) }}>{i + 1}</span>
                            <div className="flex-1"><p className="text-sm font-bold">{t.cats[c.category] ?? c.category}</p><p className="text-xs text-gray-400">%{c.pct} → %70 · ≈ +{c.gain} {L('doğru', 'correct')}</p>{practiceBtn(c.category)}</div>
                          </div>
                        ))}
                      </div>
                      <div className={card}>
                        <h2 className="text-sm font-bold">⚡ {L('Hızlı kazanımlar', 'Quick wins')}</h2>
                        <p className="mb-3 text-xs text-gray-400">{L('Bir üst düzeye çok yakın olduğun türler.', 'Types close to the next level.')}</p>
                        {near.length === 0 ? <p className="text-sm text-gray-500">{L('Şu an eşiğe yakın tür yok.', 'No type near a threshold right now.')}</p> : near.map((c) => (
                          <div key={c.category} className="mb-2 flex items-center justify-between rounded-xl bg-gray-50 px-3 py-2 text-sm dark:bg-slate-800">
                            <span className="font-semibold">{t.cats[c.category] ?? c.category}</span>
                            <span className="font-bold" style={{ color: lvColor(c.pct) }}>%{c.pct}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {(() => {
                      const ch = Object.entries(data.category_trends).filter(([, pts]) => pts.length > 1).map(([k, pts]) => ({ k, d: pts[pts.length - 1].pct - pts[0].pct, now: pts[pts.length - 1].pct }));
                      const up = [...ch].sort((a, b) => b.d - a.d).filter((x) => x.d > 0).slice(0, 3);
                      const down = [...ch].sort((a, b) => a.d - b.d).filter((x) => x.d < 0).slice(0, 3);
                      const sc = data.exams.map((e) => e.score);
                      const mean = sc.length ? sc.reduce((a, b) => a + b, 0) / sc.length : 0;
                      const sd = sc.length > 1 ? Math.sqrt(sc.reduce((a, b) => a + (b - mean) ** 2, 0) / sc.length) : 0;
                      const consistency = sc.length > 1 ? (sd < 5 ? L('Çok istikrarlı', 'Very consistent') : sd < 10 ? L('İstikrarlı', 'Consistent') : L('Dalgalı', 'Volatile')) : '-';
                      return (
                        <div className="mt-4 grid gap-4 md:grid-cols-3">
                          <div className={card}>
                            <h2 className="text-sm font-bold text-emerald-600">📈 {L('En çok gelişen türler', 'Most improved types')}</h2>
                            {up.length === 0 ? <p className="mt-2 text-xs text-gray-400">{L('Karşılaştırma için en az 2 sınav gerekir.', 'Needs at least 2 exams to compare.')}</p> : up.map((x) => (<div key={x.k} className="mt-2 flex justify-between text-sm"><span className="font-semibold">{t.cats[x.k] ?? x.k}</span><span className="font-bold text-emerald-600">▲ {x.d}%</span></div>))}
                          </div>
                          <div className={card}>
                            <h2 className="text-sm font-bold text-red-600">📉 {L('Gerileyen türler', 'Declining types')}</h2>
                            {down.length === 0 ? <p className="mt-2 text-xs text-gray-400">{L('Gerileyen tür yok 👏', 'No declining types 👏')}</p> : down.map((x) => (<div key={x.k} className="mt-2 flex justify-between text-sm"><span className="font-semibold">{t.cats[x.k] ?? x.k}</span><span className="font-bold text-red-600">▼ {Math.abs(x.d)}%</span></div>))}
                          </div>
                          <div className={card}>
                            <h2 className="text-sm font-bold text-violet-600">🎚️ {L('Puan istikrarı', 'Score consistency')}</h2>
                            <p className="mt-2 text-2xl font-extrabold">{consistency}</p>
                            <p className="text-xs text-gray-400">{sc.length > 1 ? `${L('Standart sapma', 'Std. deviation')}: ${sd.toFixed(1)}` : L('En az 2 sınav gerekir.', 'Needs at least 2 exams.')}</p>
                          </div>
                        </div>
                      );
                    })()}

                    <div className={`${card} mt-4`}>
                      <h2 className="text-sm font-bold">{t.levels}</h2>
                      <p className="mb-4 text-xs text-gray-400">{t.levelsNote}</p>
                      <div className="grid gap-4 md:grid-cols-3">
                        {tiers.map((x) => (
                          <div key={x.k} className="rounded-2xl border-t-4 bg-gray-50 p-3 dark:bg-slate-800/50" style={{ borderColor: x.color }}>
                            <h3 className="mb-3 text-xs font-extrabold uppercase" style={{ color: x.color }}>{x.title} ({x.list.length})</h3>
                            {x.list.length === 0 && <p className="text-xs text-gray-400">-</p>}
                            <div className="flex flex-col gap-3">
                              {x.list.map((c) => (
                                <div key={c.category}>
                                  <div className="mb-1 flex justify-between text-sm"><span className="font-semibold">{t.cats[c.category] ?? c.category}</span><span className="text-xs">{c.pct}% · {c.correct}/{c.total}</span></div>
                                  <Bar pct={c.pct} />
                                  {x.k !== 'good' && <><p className="mt-1.5 text-xs text-gray-600 dark:text-slate-400"><b>{t.advice}:</b> {t.tips[c.category]}</p>{practiceBtn(c.category)}</>}
                                </div>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                      <div className="mt-4 flex flex-wrap gap-2">
                        <Link href="/exam-grammar" className="rounded-lg bg-blue-50 px-3 py-1.5 text-xs font-semibold text-[#378ADD] dark:bg-blue-500/10">{t.grammarMap}</Link>
                        <Link href="/exam-tactics" className="rounded-lg bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-800 dark:bg-amber-500/10 dark:text-amber-300">{t.tactics}</Link>
                        <Link href="/mock/yds" className="rounded-lg bg-gray-100 px-3 py-1.5 text-xs font-semibold dark:bg-slate-800">{t.mockBtn}</Link>
                      </div>
                    </div>
                  </>
                );
              })()}
            </>
          )}

          {tab === 'exams' && (
            <>
              {data.exams.length > 0 && (() => {
                const sc = data.exams.map((e) => e.score);
                const avg = Math.round(sc.reduce((a, b) => a + b, 0) / sc.length);
                const tm = data.exams.filter((e) => e.elapsed_sec).map((e) => e.elapsed_sec as number);
                const avgT = tm.length ? Math.round(tm.reduce((a, b) => a + b, 0) / tm.length / 60) : null;
                const tiles = [[data.exams.length, L('Toplam sınav', 'Total exams'), '#378ADD', '#EAF2FD'], [avg, L('Ortalama puan', 'Average score'), '#7B5CFA', '#F1ECFE'], [Math.max(...sc), L('En yüksek', 'Highest'), '#10B981', '#E7F8F1'], [avgT !== null ? `${avgT} ${L('dk', 'min')}` : '-', L('Ort. süre', 'Avg time'), '#F59E0B', '#FEF4E0']];
                return (
                  <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                    {tiles.map(([v, l, col, bg]) => (<div key={String(l)} className="rounded-2xl p-4 text-center" style={{ background: bg as string }}><p className="text-2xl font-extrabold" style={{ color: col as string }}>{v}</p><p className="text-xs font-semibold text-gray-600">{l}</p></div>))}
                  </div>
                );
              })()}
              {withRank.length > 1 && (
                <div className={`${card} mt-4`}>
                  <h2 className="text-sm font-bold">{t.rankTitle}</h2>
                  <p className="mb-2 text-xs text-gray-400">{t.rankNote}</p>
                  <LineChart series={[{ name: '%', color: '#7B5CFA', points: withRank.map((e) => e.percentile ?? null) }]} labels={withRank.map((e) => dateOf(e.at))} height={160} />
                </div>
              )}
              <div className={`${card} mt-4`}>
                <h2 className="mb-3 text-sm font-bold">{t.examsTitle}</h2>
                {data.exams.length === 0 && <p className="text-sm text-gray-500">{t.noExams}</p>}
                <div className="flex flex-col divide-y divide-gray-100 dark:divide-slate-800">
                  {data.exams.map((e, i) => {
                    const prev = prevOf(i);
                    const isOpen = open === e.id;
                    return (
                      <div key={e.id} className="py-3 pl-3" style={{ borderLeft: `4px solid ${lvColor(e.score)}` }}>
                        <button onClick={() => setOpen(isOpen ? null : e.id)} className="grid w-full grid-cols-[1fr_auto] items-center gap-3 text-left sm:grid-cols-[1.6fr_.7fr_.7fr_.7fr_1fr_auto]">
                          <span><span className="block text-sm font-bold">{examTitle(e)}</span><span className="text-xs text-gray-400">{dateOf(e.at)}</span></span>
                          <span className="text-right sm:text-left"><span className="block text-lg font-extrabold" style={{ color: lvColor(e.score) }}>{e.score}</span><Delta value={prev ? e.score - prev.score : null} /></span>
                          <span className="hidden text-sm sm:block">{e.correct}/{e.total}</span>
                          <span className="hidden text-sm sm:block">{fmtTime(e.elapsed_sec)}</span>
                          <span className="hidden sm:block">
                            {e.rank ? <span className="rounded-full bg-violet-50 px-2 py-0.5 text-xs font-bold text-violet-700 dark:bg-violet-500/10 dark:text-violet-300">#{e.rank}/{e.participants} · {t.top}{Math.max(1, Math.round(100 - (e.percentile ?? 0)))}</span> : <span className="text-xs text-gray-400">{t.noRank}</span>}
                          </span>
                          <ChevronDown className={`h-4 w-4 text-gray-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                        </button>
                        {isOpen && (
                          <div className="mt-3 rounded-xl bg-gray-50 p-3 dark:bg-slate-800/50">
                            <div className="mb-2 flex flex-wrap gap-3 text-xs text-gray-500 sm:hidden">
                              <span>{e.correct}/{e.total}</span><span>{fmtTime(e.elapsed_sec)}</span>
                              {e.rank ? <span>#{e.rank}/{e.participants}</span> : null}
                            </div>
                            <p className="mb-2 text-xs font-bold text-gray-500">{t.details}{e.elapsed_sec && e.total ? ` · ${L('soru başına', 'per question')} ${Math.round(e.elapsed_sec / e.total)} ${L('sn', 's')}` : ''}</p>
                            <div className="grid gap-2 sm:grid-cols-2">
                              {Object.entries(e.by_category).map(([c, v]) => {
                                const pct = v.total ? Math.round((100 * v.correct) / v.total) : 0;
                                return (
                                  <div key={c}>
                                    <div className="mb-1 flex justify-between text-xs"><span>{t.cats[c] ?? c}</span><span className="font-semibold">{v.correct}/{v.total}</span></div>
                                    <Bar pct={pct} />
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </>
          )}

          {tab === 'topics' && (
            <>
              {(() => {
                const tt = data.topic_trends;
                const lastOf = (x: { series: { pct: number }[] }) => x.series[x.series.length - 1]?.pct ?? 0;
                const best = tt.length ? [...tt].sort((a, b) => lastOf(b) - lastOf(a))[0] : null;
                const worst = tt.length ? [...tt].sort((a, b) => lastOf(a) - lastOf(b))[0] : null;
                const nm = (x: { topic_tag: string } | null) => (x ? x.topic_tag.replace(/-/g, ' ') : '-');
                const tiles = [[practiceTotal.toLocaleString(), L('Pratik sorusu', 'Practice questions'), '#378ADD', '#EAF2FD'], [practiceAcc !== null ? `%${practiceAcc}` : '-', L('Doğruluk', 'Accuracy'), '#7B5CFA', '#F1ECFE'], [nm(best), L('En iyi konu', 'Best topic'), '#10B981', '#E7F8F1'], [nm(worst), L('Geliştirilecek konu', 'Needs work'), '#EF4444', '#FDECEC']];
                return (
                  <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                    {tiles.map(([v, l, col, bg]) => (<div key={String(l)} className="rounded-2xl p-4 text-center" style={{ background: bg as string }}><p className="truncate text-lg font-extrabold capitalize" style={{ color: col as string }}>{v}</p><p className="text-xs font-semibold text-gray-600">{l}</p></div>))}
                  </div>
                );
              })()}
              {data.practice_series.length > 1 && (() => {
                const ts = Array.from(new Set(data.practice_series.map((p) => p.exam_type)));
                const sr = ts.map((ty, k) => ({ name: examDisplayName(ty), color: PALETTE[k % PALETTE.length], points: data.practice_series.map((p) => (p.exam_type === ty ? p.pct : null)) }));
                return (
                  <div className={`${card} mt-4`}>
                    <h2 className="mb-2 text-sm font-bold">{t.practiceTrend}</h2>
                    <LineChart series={sr} labels={data.practice_series.map((p) => dateOf(p.at))} />
                    <Legend series={sr} />
                  </div>
                );
              })()}

              {Object.keys(data.category_trends).length > 0 && (
                <div className={`${card} mt-4`}>
                  <h2 className="mb-3 text-sm font-bold">{t.catTrends}</h2>
                  <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {Object.entries(data.category_trends).map(([c, pts]) => {
                      const vals = pts.map((p) => p.pct);
                      const last = vals[vals.length - 1];
                      const prev = vals.length > 1 ? vals[vals.length - 2] : null;
                      return (
                        <div key={c} className="rounded-xl border border-gray-100 p-3 dark:border-slate-800" style={{ borderTop: `4px solid ${lvColor(last)}` }}>
                          <p className="text-xs font-semibold text-gray-600 dark:text-slate-300">{t.cats[c] ?? c}</p>
                          <div className="flex items-end justify-between"><span className="text-xl font-extrabold">{last}%</span><Delta value={prev === null ? null : last - prev} suffix="%" /></div>
                          <Sparkline values={vals} color={last >= 70 ? '#10B981' : last >= 40 ? '#F59E0B' : '#EF4444'} />
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className={`${card} mt-4`}>
                <h2 className="mb-3 text-sm font-bold">{t.topicTrends}</h2>
                {data.topic_trends.length === 0 ? <p className="text-sm text-gray-500">{t.noPractice}</p> : (
                  <div className="grid gap-3 sm:grid-cols-2">
                    {data.topic_trends.map((tp) => {
                      const vals = tp.series.map((x) => x.pct);
                      const last = vals[vals.length - 1];
                      const prev = vals.length > 1 ? vals[vals.length - 2] : null;
                      return (
                        <div key={tp.topic_tag} className="rounded-xl border border-gray-100 p-3 dark:border-slate-800" style={{ borderLeft: `4px solid ${lvColor(last)}` }}>
                          <div className="flex items-start justify-between gap-2">
                            <p className="text-sm font-semibold capitalize">{tp.topic_tag.replace(/-/g, ' ')}</p>
                            <Link href={`/exam-topic-practice?topic_tag=${encodeURIComponent(tp.topic_tag)}`} className="shrink-0 text-xs font-bold text-[#378ADD]">{t.practiceNow} ›</Link>
                          </div>
                          <div className="flex items-end justify-between"><span className="text-xl font-extrabold">{last}%</span><span className="text-right"><Delta value={prev === null ? null : last - prev} suffix="%" /><span className="block text-[10px] text-gray-400">{vals.length > 1 ? t.vsPrev : `${tp.total} ${t.questionsN}`}</span></span></div>
                          <Sparkline values={vals} color={last >= 70 ? '#10B981' : last >= 40 ? '#F59E0B' : '#EF4444'} />
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {data.practice_by_type.length > 0 && (
                <div className={`${card} mt-4`}>
                  <h2 className="mb-3 text-sm font-bold">{t.practice}</h2>
                  <div className="flex flex-col gap-2.5">
                    {data.practice_by_type.map((p) => (
                      <div key={p.exam_type}>
                        <div className="mb-1 flex justify-between text-xs"><span>{examDisplayName(p.exam_type)}</span><span className="font-semibold">{p.pct}% · {p.correct}/{p.total}</span></div>
                        <Bar pct={p.pct} />
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </>
      )}
    </div>
  );
}

export default function ExamResultsPage() {
  const { locale } = useLocale();
  return isExamLocale(locale) ? <ExamResultsPageInner /> : <ComingSoon name="Exam Result Analysis" />;
}
