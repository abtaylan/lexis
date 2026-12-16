'use client';

// Hata Atölyesi (16 Aralık 2026): deneme sınavlarında yanlış yapılan soruları tekrar etme alt bölümü (Sınavlar altında).
// Geri / Ana Menü çubuğu (app)/layout.tsx'te ortaktır; bu sayfada ayrı geri linki yoktur.
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { CheckCircle2, Loader2, XCircle } from 'lucide-react';
import { workshopApi, type WorkshopItem } from '@/lib/api';
import { useLocale } from '@/lib/i18n';
import { ComingSoon } from '@/components/exams/ComingSoon';
import { isExamLocale } from '@/lib/examSoon';

const CATS_TR: Record<string, string> = {
  vocab: 'Kelime', vocabulary: 'Kelime', grammar: 'Dil bilgisi', vocab_grammar: 'Kelime ve dil bilgisi', cloze: 'Cloze test', sentence_completion: 'Cümle tamamlama',
  translation_en_tr: 'Çeviri (Yabancı→TR)', translation_tr_en: 'Çeviri (TR→Yabancı)', reading: 'Okuduğunu anlama', dialogue: 'Diyalog tamamlama',
  close_meaning: 'Yakın anlamlı cümle', paragraph_completion: 'Paragraf tamamlama', irrelevant_sentence: 'Anlam bütünlüğünü bozan cümle',
};
const CATS_EN: Record<string, string> = {
  vocab: 'Vocabulary', vocabulary: 'Vocabulary', grammar: 'Grammar', vocab_grammar: 'Vocabulary & grammar', cloze: 'Cloze test', sentence_completion: 'Sentence completion',
  translation_en_tr: 'Translation (foreign→TR)', translation_tr_en: 'Translation (TR→foreign)', reading: 'Reading', dialogue: 'Dialogue completion',
  close_meaning: 'Closest meaning', paragraph_completion: 'Paragraph completion', irrelevant_sentence: 'Irrelevant sentence',
};
const STATUS = ['pending', 'fixed', 'repeat'] as const;
type St = (typeof STATUS)[number];
const card = 'rounded-2xl border border-gray-100 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900';

function Inner() {
  const { locale } = useLocale();
  const tr = locale === 'tr';
  const L = (a: string, b: string) => (tr ? a : b);
  const cats = tr ? CATS_TR : CATS_EN;
  const [lang, setLang] = useState('en');
  useEffect(() => { try { setLang(localStorage.getItem('mock_lang') || 'en'); } catch { /* yok say */ } }, []);
  const [status, setStatus] = useState<St>('pending');
  const [cat, setCat] = useState<string | null>(null);
  const [open, setOpen] = useState<string | null>(null);

  const { data: sum } = useQuery({ queryKey: ['ws-sum', lang], queryFn: () => workshopApi.summary(lang) });
  const { data: list, isLoading } = useQuery({ queryKey: ['ws-list', lang, status, cat], queryFn: () => workshopApi.list({ lang, status, category: cat, limit: 100 }) });
  const { data: det, isLoading: detLoading } = useQuery({ queryKey: ['ws-det', open], queryFn: () => workshopApi.detail(open!), enabled: !!open });

  const maxP = Math.max(1, ...(sum?.categories.map((c) => c.pending + c.fixed) ?? [1]));
  const go = (extra: string, type = 'yds') => `/mock/${type}?ws=1&lang=${lang}${extra}`;
  const when = (iso: string) => new Date(iso).toLocaleDateString(tr ? 'tr-TR' : 'en-GB', { day: 'numeric', month: 'short' });
  const src = (x: WorkshopItem) => `${x.exam_type === 'yds' ? 'YDS' : 'YÖKDİL'} ${x.mock_no ? `#${x.mock_no}` : ''}`.trim();

  return (
    <div className="mx-auto max-w-4xl p-4 pb-24">
      <h1 className="text-xl font-extrabold">🛠️ {L('Hata Atölyesi', 'Mistake Workshop')}</h1>
      <p className="mt-1 text-sm text-gray-500">{L('Yanlış yaptığın soruları incele, nedenini anla ve doğru yapana kadar tekrar çöz.', 'Review the questions you got wrong, understand why, and retry until you get them right.')}</p>

      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { l: L('Bekleyen', 'Pending'), v: sum?.pending ?? '–', c: 'text-red-600' },
          { l: L('Düzelen', 'Fixed'), v: sum?.fixed ?? '–', c: 'text-emerald-600' },
          { l: L('Düzelme oranı', 'Fix rate'), v: sum ? `%${sum.fix_rate}` : '–', c: 'text-[#378ADD]' },
          { l: L('Seri', 'Streak'), v: sum ? `${sum.streak_days} ${L('gün', 'd')}` : '–', c: 'text-amber-600' },
        ].map((k) => (<div key={k.l} className={card}><div className="text-xs text-gray-400">{k.l}</div><div className={`text-2xl font-extrabold ${k.c}`}>{k.v}</div></div>))}
      </div>

      {sum && sum.categories.length > 0 && (
        <div className={`${card} mt-4`}>
          <h2 className="text-sm font-bold">{L('Hataların soru türüne göre dağılımı', 'Mistakes by question type')}</h2>
          <div className="mt-3 space-y-2">
            {sum.categories.map((c) => (
              <div key={c.category} className="flex items-center gap-2 text-xs">
                <button onClick={() => setCat(cat === c.category ? null : c.category)} className={`w-40 shrink-0 text-left font-semibold ${cat === c.category ? 'text-[#378ADD]' : ''}`}>{cats[c.category] ?? c.category}</button>
                <div className="flex h-3 flex-1 overflow-hidden rounded-full bg-gray-100 dark:bg-slate-800">
                  <div className="bg-red-400" style={{ width: `${(c.pending / maxP) * 100}%` }} />
                  <div className="bg-emerald-400" style={{ width: `${(c.fixed / maxP) * 100}%` }} />
                </div>
                <span className="w-16 shrink-0 text-right text-gray-500">{c.pending} / {c.fixed}</span>
              </div>
            ))}
          </div>
          <p className="mt-2 text-[11px] text-gray-400">{L('Kırmızı = bekleyen, yeşil = düzelen', 'Red = pending, green = fixed')}</p>
          {sum.suggest_category && (
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-blue-50 p-3 text-sm dark:bg-slate-800">
              <span>💡 {L('Öneri', 'Suggestion')}: <b>{cats[sum.suggest_category] ?? sum.suggest_category}</b> {L('türünde en çok bekleyen hatan var.', 'has the most pending mistakes.')}</span>
              <Link href={go(`&status=pending&cat=${encodeURIComponent(sum.suggest_category)}`)} className="rounded-lg bg-[#378ADD] px-3 py-1.5 text-xs font-bold text-white">{L('Bu türü çalış', 'Practice this type')}</Link>
            </div>
          )}
        </div>
      )}

      <div className="mt-4 flex flex-wrap items-center gap-2">
        {STATUS.map((s) => (
          <button key={s} onClick={() => setStatus(s)} className={`rounded-full px-3 py-1.5 text-xs font-bold ${status === s ? 'bg-[#378ADD] text-white' : 'bg-gray-100 text-gray-600 dark:bg-slate-800 dark:text-slate-300'}`}>
            {s === 'pending' ? L('Bekleyenler', 'Pending') : s === 'fixed' ? L('Düzelenler', 'Fixed') : L('Tekrar tekrar yanlış', 'Repeated mistakes')}
          </button>
        ))}
        {cat && <button onClick={() => setCat(null)} className="rounded-full bg-amber-100 px-3 py-1.5 text-xs font-bold text-amber-700">{cats[cat] ?? cat} ✕</button>}
      </div>

      <div className="mt-3 space-y-2">
        {isLoading ? <Loader2 className="mx-auto mt-6 animate-spin text-gray-400" /> : !list?.items.length ? (
          <div className={`${card} text-center text-sm text-gray-400`}>{status === 'pending' ? L('Bekleyen hata yok 👏 Yeni deneme çözdükçe yanlışların burada toplanır.', 'No pending mistakes 👏 They will collect here as you take mocks.') : L('Bu listede soru yok.', 'No questions here.')}</div>
        ) : list.items.map((x) => (
          <button key={x.id} onClick={() => setOpen(x.id)} className={`${card} w-full text-left hover:border-[#378ADD]/50`}>
            <div className="flex items-center justify-between gap-2 text-[11px] text-gray-400">
              <span>{src(x)} · {cats[x.category] ?? x.category}{x.position ? ` · ${L('Soru', 'Q')} ${x.position}` : ''}</span>
              <span className={`rounded-full px-2 py-0.5 font-bold ${x.status === 'fixed' ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-600'}`}>
                {x.status === 'fixed' ? L('Düzeldi', 'Fixed') : `${x.wrong_count}× ${L('yanlış', 'wrong')}`}
              </span>
            </div>
            <div className="mt-1 line-clamp-2 text-sm font-semibold">{x.question_text}</div>
            <div className="mt-1 text-[11px] text-gray-400">{L('Son çözüm', 'Last attempt')}: {when(x.last_at)}</div>
          </button>
        ))}
      </div>

      {status !== 'fixed' && (list?.total ?? 0) > 0 && (
        <div className="fixed inset-x-0 bottom-14 z-20 flex justify-center px-4 md:bottom-4">
          <Link href={go(`&status=${status === 'repeat' ? 'repeat' : 'pending'}${cat ? `&cat=${encodeURIComponent(cat)}` : ''}`)} className="rounded-full bg-[#378ADD] px-5 py-3 text-sm font-bold text-white shadow-lg">
            ▶ {L('Bekleyenlerden 10 soru çöz', 'Solve 10 pending questions')}
          </Link>
        </div>
      )}

      {open && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 sm:items-center" onClick={() => setOpen(null)}>
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-t-3xl bg-white p-5 dark:bg-slate-900 sm:rounded-3xl" onClick={(e) => e.stopPropagation()}>
            {detLoading || !det ? <Loader2 className="mx-auto my-8 animate-spin text-gray-400" /> : (
              <>
                <div className="flex items-start justify-between gap-2 text-xs text-gray-400">
                  <span>{src(det)} · {cats[det.category] ?? det.category}{det.position ? ` · ${L('Soru', 'Q')} ${det.position}` : ''}</span>
                  <button onClick={() => setOpen(null)} className="text-gray-400">✕</button>
                </div>
                {det.passage && <p className="mt-2 max-h-40 overflow-y-auto rounded-xl bg-gray-50 p-3 text-xs leading-relaxed dark:bg-slate-800">{det.passage}</p>}
                <h2 className="mt-3 text-sm font-bold leading-relaxed">{det.question_text}</h2>
                <div className="mt-3 space-y-1.5">
                  {Object.entries(det.options).map(([k, v]) => {
                    const mine = det.history.length ? det.history[det.history.length - 1].selected : null;
                    const good = k === det.correct_option;
                    const bad = !good && k === mine;
                    return (
                      <div key={k} className={`flex items-start gap-2 rounded-xl border px-3 py-2 text-sm ${good ? 'border-emerald-300 bg-emerald-50 dark:bg-emerald-950' : bad ? 'border-red-300 bg-red-50 dark:bg-red-950' : 'border-gray-100 dark:border-slate-800'}`}>
                        <b className="shrink-0">{k.toUpperCase()})</b><span className="flex-1">{v}</span>
                        {good && <span className="shrink-0 text-xs font-bold text-emerald-600"><CheckCircle2 className="inline h-4 w-4" /> {L('Doğru', 'Correct')}</span>}
                        {bad && <span className="shrink-0 text-xs font-bold text-red-600"><XCircle className="inline h-4 w-4" /> {L('Son cevabın', 'Your last answer')}</span>}
                      </div>
                    );
                  })}
                </div>
                {det.explanation && (<div className="mt-3 rounded-xl bg-blue-50 p-3 text-sm dark:bg-slate-800"><b>{L('Neden doğru?', 'Why is it correct?')}</b><p className="mt-1">{det.explanation}</p></div>)}
                <div className="mt-3 rounded-xl bg-amber-50 p-3 text-sm dark:bg-slate-800">
                  <b>{L('Neden yanlış yaptın?', 'Why did you miss it?')}</b>
                  <p className="mt-1">{det.pattern ?? L(`${det.wrong_count} kez yanlış yaptın.`, `You missed it ${det.wrong_count} time(s).`)}</p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {det.history.map((h, i) => (
                      <span key={i} className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${h.is_correct ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-600'}`}>
                        {when(h.at)} · {h.source} · {h.selected ? h.selected.toUpperCase() : L('boş', 'blank')}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  <Link href={go(`&status=pending&ids=${det.id}`, det.exam_type)} className="rounded-xl bg-[#378ADD] px-4 py-2 text-sm font-bold text-white">{L('Bu soruyu tekrar çöz', 'Retry this question')}</Link>
                  <Link href={go(`&sim=${det.id}`, det.exam_type)} className="rounded-xl border border-[#378ADD] px-4 py-2 text-sm font-bold text-[#378ADD]">{L('Benzer soru getir', 'Similar questions')}</Link>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default function ErrorWorkshopPage() {
  const { locale } = useLocale();
  return isExamLocale(locale) ? <Inner /> : <ComingSoon name="Mistake Workshop" />;
}
