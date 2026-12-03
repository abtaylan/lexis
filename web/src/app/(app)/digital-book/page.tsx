'use client';

// web/src/app/(app)/digital-book/page.tsx — Lexo & Lexa Dijital Kitap okuyucusu (4 Aralık 2026).
// Kitap listesi (9 sezon, 3 hikâye) -> bölüm listesi -> okuyucu (cümle senkronlu ses,
// vurgulu kelimeye dokununca anlam, bölüm sonu mini quiz).
// Veri: Supabase cartoon_books / cartoon_book_chapters (RLS: yalnız yayınlanmışlar okunur),
// ses: herkese açık "book-audio" bucket'ı.
import { useEffect, useMemo, useRef, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, BookOpen, Check, Loader2, Pause, Play } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useLocale } from '@/lib/i18n';

const PRIMARY = '#378ADD';
const SERIES = 'lexo-lexa';
const AUDIO_BASE = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/book-audio/`;

interface Book { id: string; story_no: number | null; season: number; title: string; level: string }
interface ChapterRow { id: string; episode: number; title: string; level: string | null; audio_duration_ms: number | null }
interface BookWord { word: string; type?: string; definition: string; forms?: string[] }
interface Sentence { text: string; highlights: [number, number, string][] }
interface QuizQ { question: string; correct: string; options: string[] }
interface TimelineItem { kind: 'title' | 'sentence'; p?: number; s?: number; start: number; end: number }
interface Chapter extends ChapterRow {
  words: BookWord[];
  paragraphs: Sentence[][];
  quiz: QuizQ[];
  timeline: TimelineItem[] | null;
  audio_path: string | null;
}

const T = {
  tr: {
    title: 'Lexo & Lexa Kitapları', subtitle: 'Oku, dinle, kelimeleri öğren.', story: 'Hikâye', season: 'Sezon',
    chapters: 'bölüm', back: 'Geri', loading: 'Yükleniyor…', error: 'Yüklenemedi, tekrar dene.', empty: 'Henüz yayınlanmış kitap yok.',
    wordsTitle: 'Bu bölümün kelimeleri', tapHint: 'Renkli kelimelere dokun, anlamını gör.', quiz: 'Mini quiz', check: 'Kontrol et',
    score: 'Sonuç', again: 'Tekrar dene', next: 'Sonraki bölüm', play: 'Dinle', pause: 'Duraklat', min: 'dk',
  },
  en: {
    title: 'Lexo & Lexa Books', subtitle: 'Read, listen, learn the words.', story: 'Story', season: 'Season',
    chapters: 'chapters', back: 'Back', loading: 'Loading…', error: 'Could not load. Try again.', empty: 'No published books yet.',
    wordsTitle: 'Words in this chapter', tapHint: 'Tap the colored words to see their meaning.', quiz: 'Mini quiz', check: 'Check',
    score: 'Score', again: 'Try again', next: 'Next chapter', play: 'Listen', pause: 'Pause', min: 'min',
  },
} as const;
type Strings = Record<keyof typeof T.tr, string>;

export default function DigitalBookPage() {
  const { locale } = useLocale();
  const s = locale === 'tr' ? T.tr : T.en;
  const [book, setBook] = useState<Book | null>(null);
  const [episode, setEpisode] = useState<number | null>(null);

  const books = useQuery({
    queryKey: ['books', SERIES],
    queryFn: async () => {
      const { data, error } = await supabase.from('cartoon_books').select('id,story_no,season,title,level').eq('series', SERIES).order('season');
      if (error) throw error;
      return (data ?? []) as Book[];
    },
  });

  if (book && episode !== null) {
    return <Reader book={book} episode={episode} s={s} onBack={() => setEpisode(null)} onNext={(n) => setEpisode(n)} />;
  }
  if (book) return <ChapterList book={book} s={s} onBack={() => setBook(null)} onOpen={setEpisode} />;

  const list = books.data ?? [];
  const stories = [...new Set(list.map((b) => b.story_no ?? 1))].sort();
  return (
    <div className="max-w-2xl mx-auto space-y-5 pb-10">
      <div>
        <h1 className="text-2xl font-extrabold text-gray-900 dark:text-white flex items-center gap-2"><BookOpen size={24} style={{ color: PRIMARY }} /> {s.title}</h1>
        <p className="text-sm text-gray-500 dark:text-slate-400">{s.subtitle}</p>
      </div>
      {books.isLoading && <div className="flex items-center gap-2 text-sm text-gray-400"><Loader2 className="animate-spin" size={16} /> {s.loading}</div>}
      {books.isError && <p className="text-sm text-red-500">{s.error}</p>}
      {!books.isLoading && !books.isError && list.length === 0 && <p className="text-sm text-gray-500">{s.empty}</p>}
      {stories.map((st) => (
        <section key={st} className="space-y-2">
          <h2 className="text-xs font-bold uppercase tracking-wide text-gray-400">{s.story} {st}</h2>
          <div className="grid grid-cols-3 gap-3">
            {list.filter((b) => (b.story_no ?? 1) === st).map((b) => (
              <button key={b.id} onClick={() => setBook(b)} className="rounded-2xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-4 text-left hover:border-blue-400 transition">
                <div className="text-2xl font-extrabold" style={{ color: PRIMARY }}>{b.season}</div>
                <div className="text-sm font-bold text-gray-800 dark:text-slate-100">{s.season} {b.season}</div>
                <div className="text-xs text-gray-400 mt-1">{b.level}</div>
              </button>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}

function ChapterList({ book, s, onBack, onOpen }: { book: Book; s: Strings; onBack: () => void; onOpen: (n: number) => void }) {
  const q = useQuery({
    queryKey: ['book-chapters', book.id],
    queryFn: async () => {
      const { data, error } = await supabase.from('cartoon_book_chapters').select('id,episode,title,level,audio_duration_ms').eq('book_id', book.id).order('episode');
      if (error) throw error;
      return (data ?? []) as ChapterRow[];
    },
  });
  return (
    <div className="max-w-2xl mx-auto space-y-4 pb-10">
      <button onClick={onBack} className="flex items-center gap-1 text-sm text-gray-500"><ArrowLeft size={16} /> {s.back}</button>
      <h1 className="text-2xl font-extrabold text-gray-900 dark:text-white">{s.season} {book.season}</h1>
      {q.isLoading && <div className="flex items-center gap-2 text-sm text-gray-400"><Loader2 className="animate-spin" size={16} /> {s.loading}</div>}
      {q.isError && <p className="text-sm text-red-500">{s.error}</p>}
      <div className="space-y-2">
        {(q.data ?? []).map((c) => (
          <button key={c.id} onClick={() => onOpen(c.episode)} className="w-full flex items-center gap-3 rounded-2xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-3 text-left hover:border-blue-400 transition">
            <span className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold text-white" style={{ background: PRIMARY }}>{c.episode}</span>
            <span className="flex-1 font-semibold text-gray-800 dark:text-slate-100">{c.title}</span>
            {c.audio_duration_ms ? <span className="text-xs text-gray-400">{Math.max(1, Math.round(c.audio_duration_ms / 60000))} {s.min}</span> : null}
          </button>
        ))}
      </div>
    </div>
  );
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

function Reader({ book, episode, s, onBack, onNext }: { book: Book; episode: number; s: Strings; onBack: () => void; onNext: (n: number) => void }) {
  const q = useQuery({
    queryKey: ['book-chapter', book.id, episode],
    queryFn: async () => {
      const { data, error } = await supabase.from('cartoon_book_chapters').select('id,episode,title,level,audio_duration_ms,audio_path,words,paragraphs,quiz,timeline').eq('book_id', book.id).eq('episode', episode).single();
      if (error) throw error;
      return data as Chapter;
    },
  });
  const ch = q.data;
  const audioRef = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [active, setActive] = useState<string | null>(null); // "p-s"
  const [rate, setRate] = useState(1);
  const [wordOpen, setWordOpen] = useState<BookWord | null>(null);

  useEffect(() => { window.scrollTo({ top: 0 }); setActive(null); setPlaying(false); setWordOpen(null); }, [episode]);

  const sentenceTimes = useMemo(() => (ch?.timeline ?? []).filter((t) => t.kind === 'sentence'), [ch]);
  const wordMap = useMemo(() => new Map((ch?.words ?? []).map((w) => [w.word.toLowerCase(), w])), [ch]);

  const onTime = () => {
    const t = audioRef.current?.currentTime ?? 0;
    const hit = sentenceTimes.find((x) => t >= x.start && t < x.end);
    setActive(hit ? `${hit.p}-${hit.s}` : null);
  };
  const toggle = () => {
    const a = audioRef.current; if (!a) return;
    if (a.paused) { a.playbackRate = rate; void a.play(); } else a.pause();
  };
  const seek = (p: number, si: number) => {
    const a = audioRef.current; const hit = sentenceTimes.find((x) => x.p === p && x.s === si);
    if (!a || !hit) return;
    a.currentTime = hit.start; a.playbackRate = rate; void a.play();
  };
  const cycleRate = () => {
    const next = rate === 1 ? 0.8 : rate === 0.8 ? 1.2 : 1;
    setRate(next); if (audioRef.current) audioRef.current.playbackRate = next;
  };

  if (q.isLoading) return <div className="max-w-2xl mx-auto flex items-center gap-2 text-sm text-gray-400"><Loader2 className="animate-spin" size={16} /> {s.loading}</div>;
  if (q.isError || !ch) return <div className="max-w-2xl mx-auto space-y-3"><button onClick={onBack} className="flex items-center gap-1 text-sm text-gray-500"><ArrowLeft size={16} /> {s.back}</button><p className="text-sm text-red-500">{s.error}</p></div>;

  return (
    <div className="max-w-2xl mx-auto space-y-5 pb-28">
      <button onClick={onBack} className="flex items-center gap-1 text-sm text-gray-500"><ArrowLeft size={16} /> {s.back}</button>
      <div>
        <div className="text-xs font-bold text-gray-400">{s.season} {book.season} · {episode}</div>
        <h1 className="text-2xl font-extrabold text-gray-900 dark:text-white">{ch.title}</h1>
        <p className="text-xs text-gray-400 mt-1">{s.tapHint}</p>
      </div>

      <article className="space-y-4 text-lg leading-8 text-gray-800 dark:text-slate-100">
        {ch.paragraphs.map((par, pi) => (
          <p key={pi}>
            {par.map((sen, si) => {
              const on = active === `${pi}-${si}`;
              return (
                <span key={si} onClick={() => seek(pi, si)} className={`rounded px-0.5 transition-colors cursor-pointer ${on ? 'bg-yellow-200 dark:bg-yellow-700/50' : ''}`}>
                  <SentenceText sen={sen} onWord={(w) => setWordOpen(wordMap.get(w.toLowerCase()) ?? null)} />{' '}
                </span>
              );
            })}
          </p>
        ))}
      </article>

      {wordOpen && (
        <div className="fixed left-1/2 -translate-x-1/2 bottom-24 z-20 w-[min(92vw,28rem)] rounded-2xl bg-white dark:bg-slate-800 border border-blue-300 dark:border-blue-700 shadow-xl p-4" onClick={() => setWordOpen(null)}>
          <div className="font-extrabold text-lg" style={{ color: PRIMARY }}>{wordOpen.word}{wordOpen.type ? <span className="ml-2 text-xs font-medium text-gray-400">{wordOpen.type}</span> : null}</div>
          <div className="text-sm text-gray-700 dark:text-slate-200 mt-1">{wordOpen.definition}</div>
        </div>
      )}

      <section className="rounded-2xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-4 space-y-2">
        <h2 className="text-sm font-bold text-gray-700 dark:text-slate-200">{s.wordsTitle}</h2>
        {ch.words.map((w) => (
          <div key={w.word} className="text-sm"><span className="font-bold" style={{ color: PRIMARY }}>{w.word}</span> <span className="text-gray-400">{w.type}</span> — <span className="text-gray-700 dark:text-slate-300">{w.definition}</span></div>
        ))}
      </section>

      {ch.quiz.length > 0 && <Quiz key={ch.id} quiz={ch.quiz} s={s} />}

      {episode < 10 && (
        <button onClick={() => onNext(episode + 1)} className="w-full rounded-2xl py-3 text-sm font-bold text-white" style={{ background: PRIMARY }}>{s.next} →</button>
      )}

      {ch.audio_path && (
        <div className="fixed bottom-0 left-0 right-0 z-10 bg-white/95 dark:bg-slate-900/95 backdrop-blur border-t border-gray-200 dark:border-slate-700 px-4 py-3">
          <div className="max-w-2xl mx-auto flex items-center gap-3">
            <button onClick={toggle} className="w-11 h-11 rounded-full flex items-center justify-center text-white" style={{ background: PRIMARY }} aria-label={playing ? s.pause : s.play}>
              {playing ? <Pause size={20} /> : <Play size={20} />}
            </button>
            <span className="text-sm font-semibold text-gray-700 dark:text-slate-200">{playing ? s.pause : s.play}</span>
            <button onClick={cycleRate} className="ml-auto rounded-full border border-gray-300 dark:border-slate-600 px-3 py-1 text-xs font-bold text-gray-600 dark:text-slate-300">{rate}x</button>
          </div>
          <audio ref={audioRef} src={AUDIO_BASE + ch.audio_path} preload="metadata" onTimeUpdate={onTime} onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onEnded={() => { setPlaying(false); setActive(null); }} />
        </div>
      )}
    </div>
  );
}

function SentenceText({ sen, onWord }: { sen: Sentence; onWord: (w: string) => void }) {
  const parts: React.ReactNode[] = [];
  let pos = 0;
  [...(sen.highlights ?? [])].sort((a, b) => a[0] - b[0]).forEach(([a, b, w], i) => {
    if (a > pos) parts.push(sen.text.slice(pos, a));
    parts.push(
      <button key={i} type="button" onClick={(e) => { e.stopPropagation(); onWord(w); }} className="font-bold underline decoration-dotted underline-offset-4" style={{ color: PRIMARY }}>
        {sen.text.slice(a, b)}
      </button>,
    );
    pos = b;
  });
  if (pos < sen.text.length) parts.push(sen.text.slice(pos));
  return <>{parts}</>;
}

function Quiz({ quiz, s }: { quiz: QuizQ[]; s: Strings }) {
  const [round, setRound] = useState(0);
  const opts = useMemo(() => quiz.map((x) => shuffle(x.options.includes(x.correct) ? x.options : [...x.options, x.correct])), [quiz, round]); // eslint-disable-line react-hooks/exhaustive-deps
  const [picked, setPicked] = useState<Record<number, string>>({});
  const [done, setDone] = useState(false);
  const score = quiz.filter((x, i) => picked[i] === x.correct).length;
  return (
    <section className="rounded-2xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-4 space-y-4">
      <h2 className="text-sm font-bold text-gray-700 dark:text-slate-200">{s.quiz}</h2>
      {quiz.map((x, i) => (
        <div key={i} className="space-y-2">
          <div className="text-sm font-semibold text-gray-800 dark:text-slate-100">{i + 1}. {x.question}</div>
          <div className="space-y-1.5">
            {opts[i].map((o) => {
              const sel = picked[i] === o;
              const ok = done && o === x.correct;
              const bad = done && sel && o !== x.correct;
              return (
                <button key={o} disabled={done} onClick={() => setPicked((p) => ({ ...p, [i]: o }))}
                  className={`w-full text-left text-sm rounded-xl border px-3 py-2 flex items-center gap-2 ${ok ? 'border-green-500 bg-green-50 dark:bg-green-900/20' : bad ? 'border-red-400 bg-red-50 dark:bg-red-900/20' : sel ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20' : 'border-gray-200 dark:border-slate-600'}`}>
                  {ok && <Check size={14} className="text-green-600" />}{o}
                </button>
              );
            })}
          </div>
        </div>
      ))}
      {!done ? (
        <button disabled={Object.keys(picked).length < quiz.length} onClick={() => setDone(true)} className="w-full rounded-xl py-2.5 text-sm font-bold text-white disabled:opacity-40" style={{ background: PRIMARY }}>{s.check}</button>
      ) : (
        <div className="flex items-center justify-between">
          <span className="font-bold text-gray-800 dark:text-slate-100">{s.score}: {score}/{quiz.length}</span>
          <button onClick={() => { setPicked({}); setDone(false); setRound((r) => r + 1); }} className="text-sm font-bold" style={{ color: PRIMARY }}>{s.again}</button>
        </div>
      )}
    </section>
  );
}
