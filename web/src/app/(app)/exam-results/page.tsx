'use client';

// Sınav Sonuç Analizi (15 Aralık 2026): deneme sınavlarının ve pratik sınavların sonuçlarından kişiye yol gösteren analiz.
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { Loader2, Target, TrendingUp, Trophy } from 'lucide-react';
import { mockApi } from '@/lib/api';
import { examDisplayName } from '@/lib/examLabels';
import { useLocale } from '@/lib/i18n';

const T = {
  tr: {
    dTitle: 'Bugünün sınav planı', dReview: 'Kelime tekrarı', dReviewSub: 'Bugün tekrar zamanı gelen kelimeler', dWrong: 'Hata tekrarı (10 soru)', dWrongSub: 'Önceki denemelerde yanlış yaptığın sorular', dWrongEmpty: 'Henüz yanlış soru yok; bir deneme çöz', dShort: 'Kısa deneme', dShortSub: 'Sıradaki deneme için 20 soru', dDone: 'Bugün tamamlandı', dGo: 'Başla',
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

export default function ExamResultsPage() {
  const { locale } = useLocale();
  const t = locale === 'tr' ? T.tr : T.en;
  const { data, isLoading } = useQuery({ queryKey: ['mock-analysis'], queryFn: mockApi.analysis });
  const { data: daily } = useQuery({ queryKey: ['mock-daily'], queryFn: mockApi.daily });
  const card = 'rounded-2xl border border-gray-100 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900';

  if (isLoading) return <div className="flex min-h-[60vh] items-center justify-center"><Loader2 className="h-6 w-6 animate-spin text-gray-400" /></div>;
  const hasMock = !!data && data.mock_count > 0;
  const hasPractice = !!data && (data.practice_by_type.length > 0 || data.weak_topics.length > 0);

  const pts = data?.trend ?? [];
  const W = 300, H = 80;
  const path = pts.length > 1 ? pts.map((p, i) => `${i ? 'L' : 'M'}${(i / (pts.length - 1)) * W},${H - (p.score / 100) * H}`).join(' ') : '';

  return (
    <div className="mx-auto max-w-3xl p-4 sm:p-6">
      <h1 className="text-xl font-extrabold text-gray-900 dark:text-white">{t.title}</h1>
      {daily && (
        <div className={`${card} mt-4`}>
          <h2 className="mb-3 text-sm font-bold">{t.dTitle}</h2>
          <div className="flex flex-col gap-2">
            {[
              { href: '/flashcards', title: t.dReview, sub: t.dReviewSub, ok: true, done: false },
              { href: '/mock/yds?daily=1', title: t.dWrong, sub: daily.wrong_pool > 0 || daily.done_today ? t.dWrongSub : t.dWrongEmpty, ok: daily.wrong_pool > 0 && !daily.done_today, done: daily.done_today },
              { href: daily.next_short_mock ? `/mock/yds?short=${daily.next_short_mock}` : '/mock/yds', title: t.dShort, sub: t.dShortSub, ok: true, done: false },
            ].map((x) => (
              <Link key={x.title} href={x.ok ? x.href : '#'} className={`flex items-center justify-between rounded-xl border border-gray-100 px-3 py-2.5 text-sm dark:border-slate-800 ${x.ok ? '' : 'pointer-events-none opacity-50'}`}>
                <span><span className="block font-semibold">{x.title}</span><span className="text-xs text-gray-400">{x.sub}</span></span>
                <span className="text-xs font-bold text-[#378ADD]">{x.done ? t.dDone : t.dGo}</span>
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
      {hasMock && data && (
        <>
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className={card}><Target className="mb-1 h-4 w-4 text-[#378ADD]" /><p className="text-2xl font-extrabold">{data.estimated_score ?? '-'}</p><p className="text-xs text-gray-400">{t.est}</p></div>
            <div className={card}><TrendingUp className="mb-1 h-4 w-4 text-emerald-500" /><p className="text-2xl font-extrabold">{data.estimated_level ?? '-'}</p><p className="text-xs text-gray-400">{t.level}</p></div>
            <div className={card}><Trophy className="mb-1 h-4 w-4 text-amber-500" /><p className="text-2xl font-extrabold">{data.best_score ?? '-'}</p><p className="text-xs text-gray-400">{t.best}</p></div>
            <div className={card}><p className="text-2xl font-extrabold">{data.mock_count}</p><p className="text-xs text-gray-400">{t.count}</p></div>
          </div>
          <p className="mt-1 text-xs text-gray-400">{t.estNote}</p>

          {path && (
            <div className={`${card} mt-4`}>
              <h2 className="mb-2 text-sm font-bold">{t.trend}</h2>
              <svg viewBox={`0 0 ${W} ${H}`} className="h-24 w-full" preserveAspectRatio="none"><path d={path} fill="none" stroke="#378ADD" strokeWidth="2" vectorEffect="non-scaling-stroke" /></svg>
            </div>
          )}

          <div className={`${card} mt-4`}>
            <h2 className="text-sm font-bold">{t.levels}</h2>
            <p className="mb-3 text-xs text-gray-400">{t.levelsNote}</p>
            {([
              ['weak', t.lvWeak, 'text-red-600', (p: number) => p < 40],
              ['mid', t.lvMid, 'text-amber-600', (p: number) => p >= 40 && p < 70],
              ['good', t.lvGood, 'text-emerald-600', (p: number) => p >= 70],
            ] as const).map(([k, title, color, test]) => {
              const list = data.categories.filter((c) => test(c.pct));
              if (!list.length) return null;
              return (
                <div key={k} className="mb-4 last:mb-0">
                  <h3 className={`mb-2 text-xs font-bold uppercase ${color}`}>{title} ({list.length})</h3>
                  <div className="flex flex-col gap-3">
                    {list.map((c) => (
                      <div key={c.category}>
                        <div className="mb-1 flex justify-between text-sm"><span className="font-semibold">{t.cats[c.category] ?? c.category}</span><span>{c.pct}% · {c.correct}/{c.total}</span></div>
                        <Bar pct={c.pct} />
                        {k !== 'good' && <p className="mt-1.5 text-xs text-gray-600 dark:text-slate-400"><b>{t.advice}:</b> {t.tips[c.category]}</p>}
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
            <div className="mt-4 flex flex-wrap gap-2">
              <Link href="/exam-grammar" className="rounded-lg bg-blue-50 px-3 py-1.5 text-xs font-semibold text-[#378ADD] dark:bg-blue-500/10">{t.grammarMap}</Link>
              <Link href="/exam-tactics" className="rounded-lg bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-800 dark:bg-amber-500/10 dark:text-amber-300">{t.tactics}</Link>
              <Link href="/mock/yds" className="rounded-lg bg-gray-100 px-3 py-1.5 text-xs font-semibold dark:bg-slate-800">{t.mockBtn}</Link>
            </div>
          </div>
        </>
      )}

      {hasPractice && data && (
        <>
          {data.practice_by_type.length > 0 && (
            <div className={`${card} mt-4`}>
              <h2 className="mb-3 text-sm font-bold">{t.practice}</h2>
              <div className="flex flex-col gap-2.5">
                {data.practice_by_type.map((p) => (
                  <div key={p.exam_type}>
                    <div className="mb-1 flex justify-between text-xs"><span>{examDisplayName(p.exam_type as never)}</span><span className="font-semibold">{p.pct}% · {p.correct}/{p.total}</span></div>
                    <Bar pct={p.pct} />
                  </div>
                ))}
              </div>
            </div>
          )}
          {data.weak_topics.length > 0 && (
            <div className={`${card} mt-4`}>
              <h2 className="mb-3 text-sm font-bold">{t.topics}</h2>
              <div className="flex flex-col gap-2">
                {data.weak_topics.map((w) => (
                  <div key={w.topic_tag} className="flex items-center justify-between gap-2 text-sm">
                    <span className="min-w-0 truncate">{w.topic_tag.replace(/-/g, ' ')} <span className="text-xs text-gray-400">({w.pct}% · {w.correct}/{w.total})</span></span>
                    <Link href={`/exam-topic-practice?topic_tag=${encodeURIComponent(w.topic_tag)}`} className="shrink-0 rounded-lg bg-blue-50 px-2.5 py-1 text-xs font-semibold text-[#378ADD] dark:bg-blue-500/10">{t.practiceBtn}</Link>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}

      {hasMock && data && data.recent.length > 0 && (
        <div className={`${card} mt-4`}>
          <h2 className="mb-3 text-sm font-bold">{t.recent}</h2>
          <div className="flex flex-col gap-2 text-sm">
            {data.recent.map((r) => (
              <Link key={r.id} href={`/mock/${r.exam_type}`} className="flex justify-between">
                <span>{r.exam_type.toUpperCase()}{r.field ? ` · ${r.field}` : ''} · #{r.mock_no ?? '-'} · {r.kind}</span>
                <span className="font-bold">{r.score}</span>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
