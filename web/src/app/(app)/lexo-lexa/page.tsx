'use client';

// app/(app)/lexo-lexa/page.tsx — "Lexo & Lexa" bölüm ekranı (3 Aralık 2026).
// Liste (sezon sekmeleri + bölümler) -> bölüm detayı (YouTube'da izle, kelimeler + "listeme ekle", mini quiz).
// Quiz bölüm başına İLK tamamlamada XP + "Lexo & Lexa Hayranı" rozeti verir.
import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useBackHandler } from '@/lib/navBack';
import Link from 'next/link';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Check, Loader2, Play, Plus } from 'lucide-react';
import { useLocale } from '@/lib/i18n';
import { cartoonApi, cartoonT, cartoonStoryT, storyTitle, storyOfSeason, SEASONS_PER_STORY, STORY_COUNT, youtubeId, type CartoonEpisode, type CartoonQuizResult } from '@/lib/cartoonApi';
import { Mascot } from '@/components/Mascot';

const PRIMARY = '#378ADD';
const ACCENT = '#534AB7';

export default function LexoLexaPage() {
  const { locale } = useLocale();
  const s = cartoonT(locale);
  const router = useRouter();
  // 12 Aralık 2026: çocuk modu yolundan `/lexo-lexa?ep=<id>` ile doğrudan bölüm açılır (sayfa yalnızca
  // oturum yüklendikten sonra render edildiği için window'a burada güvenle bakılır).
  const [openId, setOpenId] = useState<string | null>(() =>
    typeof window === 'undefined' ? null : new URLSearchParams(window.location.search).get('ep'),
  );
  const [fromKids] = useState(() => typeof window !== 'undefined' && new URLSearchParams(window.location.search).has('ep'));
  // ?ep= sonradan değişirse (aynı sayfada gezinme) bölüm yine doğrudan açılır.
  const epParam = useSearchParams().get('ep');
  useEffect(() => { if (epParam) setOpenId(epParam); }, [epParam]);
  const st = cartoonStoryT(locale);
  const [storySel, setStorySel] = useState<number | null>(null);
  const [seasonSel, setSeasonSel] = useState<number | null>(null);

  // Geri kuralı (12 Aralık 2026): bölüm → sezon listesi → hikâye listesi → Dashboard.
  useBackHandler(() => {
    if (openId) { if (fromKids) { router.push('/kids/cartoon'); } else { setOpenId(null); } return true; }
    if (seasonSel !== null) { setSeasonSel(null); return true; }
    if (storySel !== null) { setStorySel(null); return true; }
    return false;
  });

  const list = useQuery({ queryKey: ['cartoon-episodes'], queryFn: cartoonApi.list });

  if (openId) return <EpisodeView id={openId} />;

  const items = list.data?.items ?? [];
  const latest = items[0];
  // Hikâye (1: S1–S9, 2: S10–S18) -> sezon sekmeleri (hepsi gösterilir, yayında olmayanlar soluk) -> bölümler.
  const published = new Set(items.map((e) => e.season));
  const story = storySel ?? (latest ? storyOfSeason(latest.season) : 0);
  const storyStart = story * SEASONS_PER_STORY + 1;
  const storySeasons = Array.from({ length: SEASONS_PER_STORY }, (_, k) => storyStart + k);
  const newestInStory = [...storySeasons].reverse().find((n) => published.has(n));
  const season = seasonSel !== null && storySeasons.includes(seasonSel) ? seasonSel : (newestInStory ?? storyStart);
  const seasonItems = items.filter((e) => e.season === season);
  const storyHasEpisodes = storySeasons.some((n) => published.has(n));
  const pickStory = (i: number) => { setStorySel(i); setSeasonSel(null); };

  return (
    <div className="max-w-2xl mx-auto space-y-5 pb-10">
      <div className="flex items-center gap-3">
        <div className="flex -space-x-3">
          <Mascot who="lexo" pose="merhaba" size={64} />
          <Mascot who="lexa" pose="mutlu" size={64} />
        </div>
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900 dark:text-white">{s.title}</h1>
          <p className="text-sm text-gray-500 dark:text-slate-400">{s.subtitle}</p>
        </div>
      </div>

      <Link href="/lexo-lexa/roadmap" className="flex items-center gap-2 rounded-2xl bg-violet-50 dark:bg-violet-900/20 border border-violet-200 dark:border-violet-800 px-4 py-3 text-sm font-bold text-violet-700 dark:text-violet-300">
        🗺️ {locale === 'tr' ? 'Macera Yol Haritası' : 'Adventure Roadmap'} <span className="ml-auto">→</span>
      </Link>

      {list.isLoading && <div className="flex items-center gap-2 text-sm text-gray-400"><Loader2 className="animate-spin" size={16} /> {s.loading}</div>}
      {list.isError && <p className="text-sm text-red-500">{s.error}</p>}

      {!list.isLoading && !list.isError && items.length === 0 && (
        <div className="text-center py-10">
          <Mascot who="lexo" pose="uykulu" size={120} className="mx-auto" />
          <p className="text-sm text-gray-500 dark:text-slate-400 mt-3">{s.empty}</p>
        </div>
      )}

      {latest && (
        <>
          <p className="text-xs font-bold tracking-wider text-gray-400">{s.latest.toUpperCase()}</p>
          <EpisodeCard ep={latest} s={s} featured onOpen={() => setOpenId(latest.id)} />
        </>
      )}
      {items.length > 0 && (
        <>
          <p className="text-xs font-bold tracking-wider text-gray-400">{s.all.toUpperCase()}</p>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {Array.from({ length: STORY_COUNT }, (_, i) => i).map((i) => {
              const active = story === i;
              const hasEps = i === 0 ? true : items.some((e) => storyOfSeason(e.season) === i);
              return (
                <button
                  key={i}
                  onClick={() => pickStory(i)}
                  aria-pressed={active}
                  className={`text-left rounded-2xl border p-3.5 transition ${
                    active ? 'border-transparent text-white shadow-md' : 'bg-white dark:bg-slate-900 border-gray-200 dark:border-slate-700 hover:border-gray-300'
                  }`}
                  style={active ? { background: `linear-gradient(120deg, ${PRIMARY}, ${ACCENT})` } : undefined}
                >
                  <span className={`block text-[11px] font-bold tracking-wider ${active ? 'text-white/80' : 'text-gray-400'}`}>
                    {st.storyWord} {i + 1}{hasEps ? '' : ` · ${st.soon}`}
                  </span>
                  <span className={`block text-base font-extrabold leading-tight mt-1 ${active ? '' : 'text-gray-900 dark:text-white'}`}>{storyTitle(st, i)}</span>
                  <span className={`block text-xs mt-0.5 ${active ? 'text-white/80' : 'text-gray-500 dark:text-slate-400'}`}>{st.meta}</span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap gap-2">
            {storySeasons.map((n) => {
              const active = n === season;
              const has = published.has(n);
              return (
                <button
                  key={n}
                  onClick={() => has && setSeasonSel(n)}
                  disabled={!has}
                  aria-pressed={active}
                  aria-label={`${s.season} ${n}`}
                  className={`min-w-[46px] px-3 py-1.5 rounded-full text-sm font-semibold border transition ${
                    active ? 'text-white border-transparent'
                    : has ? 'bg-white dark:bg-slate-900 text-gray-600 dark:text-slate-300 border-gray-200 dark:border-slate-700 hover:border-gray-300'
                    : 'bg-transparent text-gray-300 dark:text-slate-600 border-dashed border-gray-200 dark:border-slate-800 cursor-default'
                  }`}
                  style={active ? { background: `linear-gradient(120deg, ${PRIMARY}, ${ACCENT})` } : undefined}
                >
                  S{n}
                </button>
              );
            })}
          </div>

          {storyHasEpisodes ? (
            <>
              <p className="text-xs text-gray-400">{s.season} {season} · {seasonItems.length} {s.ep.toLowerCase()}</p>
              <div className="space-y-3">
                {seasonItems.map((ep) => <EpisodeCard key={ep.id} ep={ep} s={s} onOpen={() => setOpenId(ep.id)} />)}
              </div>
            </>
          ) : (
            <div className="text-center py-8 rounded-2xl border border-dashed border-gray-200 dark:border-slate-700">
              <Mascot who="lexa" pose="mutlu" size={96} className="mx-auto" />
              <p className="text-sm font-semibold text-gray-700 dark:text-slate-200 mt-2">{storyTitle(st, story)}</p>
              <p className="text-sm text-gray-500 dark:text-slate-400 mt-1">{st.soonStory}</p>
            </div>
          )}
        </>
      )}
    </div>
  );
}

function EpisodeCard({ ep, s, featured, onOpen }: { ep: CartoonEpisode; s: Record<string, string>; featured?: boolean; onOpen: () => void }) {
  return (
    <button
      onClick={onOpen}
      className="w-full text-left rounded-2xl border border-gray-100 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm hover:shadow-md transition p-4 flex items-center gap-3"
      style={featured ? { borderColor: `${PRIMARY}66` } : undefined}
    >
      <div className="w-12 h-12 rounded-xl flex items-center justify-center text-white font-bold flex-shrink-0" style={{ background: `linear-gradient(120deg, ${PRIMARY}, ${ACCENT})` }}>
        <Play size={20} fill="currentColor" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-[11px] text-gray-400">{s.season} {ep.season} · {s.ep} {ep.episode} · {ep.level}</p>
        <p className="text-sm font-semibold text-gray-900 dark:text-slate-100 truncate">{ep.title}</p>
        {featured && ep.summary && <p className="text-xs text-gray-500 dark:text-slate-400 mt-1 line-clamp-2">{ep.summary}</p>}
        <p className="text-xs text-gray-400 mt-1">{ep.word_count} {s.words}{ep.quiz_done ? ` · ✅ ${ep.quiz_score}/${ep.quiz_total}` : ''}</p>
      </div>
    </button>
  );
}

function EpisodeView({ id }: { id: string }) {
  const { locale } = useLocale();
  const s = cartoonT(locale);
  const qc = useQueryClient();
  const [quizOpen, setQuizOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const q = useQuery({ queryKey: ['cartoon-episode', id], queryFn: () => cartoonApi.get(id) });
  const add = useMutation({
    mutationFn: (wordId: string) => cartoonApi.addWord(id, wordId),
    onSuccess: () => { setToast(s.addedToast); qc.invalidateQueries({ queryKey: ['cartoon-episode', id] }); setTimeout(() => setToast(null), 2000); },
  });

  if (q.isLoading) return <div className="flex items-center gap-2 text-sm text-gray-400"><Loader2 className="animate-spin" size={16} /> {s.loading}</div>;
  if (q.isError || !q.data) return <p className="text-sm text-red-500">{s.error}</p>;
  const { episode, words, completion, can_add_words } = q.data;
  const vid = youtubeId(episode.youtube_url);

  return (
    <div className="max-w-2xl mx-auto space-y-5 pb-10">
      <div>
        <p className="text-xs text-gray-400">{s.season} {episode.season} · {s.ep} {episode.episode} · {episode.level}</p>
        <h1 className="text-xl font-extrabold text-gray-900 dark:text-white">{episode.title}</h1>
        {episode.summary && <p className="text-sm text-gray-500 dark:text-slate-400 mt-1">{episode.summary}</p>}
      </div>

      {vid ? (
        <div className="mx-auto rounded-2xl overflow-hidden bg-black" style={{ width: 'min(100%, 270px)', aspectRatio: '9 / 16' }}>
          <iframe src={`https://www.youtube.com/embed/${vid}`} title={episode.title} className="w-full h-full" allow="accelerometer; autoplay; encrypted-media; picture-in-picture" allowFullScreen />
        </div>
      ) : null}
      {episode.youtube_url && (
        <a href={episode.youtube_url} target="_blank" rel="noopener noreferrer" className="flex items-center justify-center gap-2 rounded-full font-bold text-sm py-3 text-white" style={{ background: `linear-gradient(120deg, ${PRIMARY}, ${ACCENT})` }}>
          <Play size={16} fill="currentColor" /> {s.watch}
        </a>
      )}

      <div className="rounded-2xl border border-gray-100 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
        <p className="text-sm font-bold text-gray-800 dark:text-slate-200 mb-3">{s.wordsTitle}</p>
        <ul className="space-y-3">
          {words.map((w) => (
            <li key={w.id} className="flex items-center gap-3">
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-gray-900 dark:text-slate-100">{w.word}</p>
                <p className="text-xs text-gray-500 dark:text-slate-400">{w.definition}</p>
              </div>
              {can_add_words && (w.in_my_list ? (
                <span className="flex items-center gap-1 text-xs text-emerald-600"><Check size={14} /> {s.added}</span>
              ) : (
                <button onClick={() => add.mutate(w.id)} disabled={add.isPending} className="flex items-center gap-1 text-xs font-medium px-3 py-1.5 rounded-lg text-white disabled:opacity-60" style={{ background: PRIMARY }}>
                  <Plus size={14} /> {s.addToList}
                </button>
              ))}
            </li>
          ))}
        </ul>
        {!can_add_words && <p className="text-xs text-gray-400 mt-3">{s.enOnly}</p>}
      </div>

      <button onClick={() => setQuizOpen(true)} className="w-full rounded-full font-bold text-sm py-3 border-2" style={{ borderColor: ACCENT, color: ACCENT }}>
        {completion ? `${s.retryQuiz} (${completion.score}/${completion.total})` : s.startQuiz}
      </button>

      {toast && <div className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-gray-900 text-white text-sm px-4 py-2 rounded-full shadow-lg">{toast}</div>}
      {quizOpen && <QuizModal episodeId={id} onClose={() => { setQuizOpen(false); qc.invalidateQueries({ queryKey: ['cartoon-episode', id] }); qc.invalidateQueries({ queryKey: ['cartoon-episodes'] }); qc.invalidateQueries({ queryKey: ['xp-summary'] }); }} />}
    </div>
  );
}

function QuizModal({ episodeId, onClose }: { episodeId: string; onClose: () => void }) {
  const { locale } = useLocale();
  const s = cartoonT(locale);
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
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/60 p-4" onClick={onClose}>
      <div className="w-full max-w-md rounded-3xl bg-white dark:bg-slate-900 p-6 max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        {q.isLoading && <Loader2 className="animate-spin mx-auto" />}
        {result ? (
          <div className="text-center space-y-3">
            <Mascot who={result.score === result.total ? 'lexa' : 'lexo'} pose={result.score === result.total ? 'mutlu' : 'dusunuyor'} size={110} className="mx-auto" />
            <p className="text-2xl font-extrabold text-gray-900 dark:text-white">{s.score}: {result.score}/{result.total}</p>
            {result.xp_gained > 0 && <p className="text-sm font-semibold" style={{ color: PRIMARY }}>+{result.xp_gained} {s.xpGained}</p>}
            {result.new_badge && <p className="text-sm font-semibold" style={{ color: ACCENT }}>🎬 {s.badgeGained}</p>}
            <ul className="text-left text-sm space-y-1 pt-2">
              {questions.map((qq) => (
                <li key={qq.word_id} className={result.results[qq.word_id] ? 'text-emerald-600' : 'text-red-500'}>
                  {result.results[qq.word_id] ? '✓' : '✗'} <b>{qq.word}</b> — {result.correct_definitions[qq.word_id]}
                </li>
              ))}
            </ul>
            <button onClick={onClose} className="w-full rounded-full font-bold text-sm py-3 text-white" style={{ background: PRIMARY }}>{s.close}</button>
          </div>
        ) : cur ? (
          <div className="space-y-4">
            <p className="text-xs text-gray-400">{idx + 1}/{questions.length} · {s.quizTitle}</p>
            <p className="text-3xl font-extrabold text-center text-gray-900 dark:text-white">{cur.word}</p>
            <div className="space-y-2">
              {cur.options.map((o) => {
                const picked = answers[cur.word_id] === o;
                return (
                  <button key={o} onClick={() => setAnswers((a) => ({ ...a, [cur.word_id]: o }))}
                    className="w-full text-left text-sm rounded-xl border-2 px-4 py-3 transition"
                    style={{ borderColor: picked ? ACCENT : 'rgba(148,163,184,0.35)', background: picked ? `${ACCENT}14` : 'transparent' }}>
                    {o}
                  </button>
                );
              })}
            </div>
            <button
              disabled={!answers[cur.word_id] || submit.isPending}
              onClick={() => (idx + 1 < questions.length ? setIdx(idx + 1) : submit.mutate())}
              className="w-full rounded-full font-bold text-sm py-3 text-white disabled:opacity-50" style={{ background: PRIMARY }}>
              {idx + 1 < questions.length ? s.next : s.finish}
            </button>
          </div>
        ) : null}
      </div>
    </div>
  );
}
