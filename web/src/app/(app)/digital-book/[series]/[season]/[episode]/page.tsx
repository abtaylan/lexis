'use client';

// web/src/app/(app)/digital-book/[series]/[season]/[episode]/page.tsx — bölüm okuyucusu.
// Cümle senkronlu sesli okuma (sayfa akışında yapışkan oynatıcı: alttaki Geri/Ana Menü çubuğunu
// asla kapatmaz), vurgulu kelimeye dokununca anlam, bölüm sonu mini quiz, cihazda okuma ilerlemesi.
import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { ArrowRight, Check, Headphones, List, Loader2, Pause, Play, X } from 'lucide-react';
import { useLocale } from '@/lib/i18n';
import {
  AUDIO_BASE, SERIES, bookT, fetchBook, fetchChapter, fetchChapters, lang2, markRead, readKey,
  type BookWord, type QuizQ, type Sentence, type Strings,
} from '@/lib/bookApi';

const TEXT_SIZES = ['text-base leading-7', 'text-lg leading-8', 'text-xl leading-9'] as const;

function fmt(t: number): string {
  if (!isFinite(t) || t < 0) return '0:00';
  const m = Math.floor(t / 60);
  const s = Math.floor(t % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export default function ReaderPage() {
  const { series, season, episode } = useParams<{ series: string; season: string; episode: string }>();
  // key: bölüm değişince oynatıcı/okuma durumu sıfırlanır (efekt içinde setState gerekmez).
  return <Reader key={`${series}:${season}:${episode}`} series={series} season={season} episode={episode} />;
}

function Reader({ series, season, episode }: { series: string; season: string; episode: string }) {
  const seasonNo = Number(season);
  const ep = Number(episode);
  const { locale } = useLocale();
  const s = bookT(locale);
  const lg = lang2(locale);
  const meta = SERIES.find((x) => x.slug === series);

  const book = useQuery({ queryKey: ['book', series, seasonNo], queryFn: () => fetchBook(series, seasonNo) });
  const chapters = useQuery({ queryKey: ['book-chapters', book.data?.id], queryFn: () => fetchChapters(book.data!.id), enabled: !!book.data });
  const chapter = useQuery({ queryKey: ['book-chapter', book.data?.id, ep], queryFn: () => fetchChapter(book.data!.id, ep), enabled: !!book.data });
  const ch = chapter.data;
  const maxEp = Math.max(0, ...(chapters.data ?? []).map((c) => c.episode));

  const audioRef = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [active, setActive] = useState<string | null>(null);
  const [rate, setRate] = useState(1);
  const [now, setNow] = useState(0);
  const [dur, setDur] = useState(0);
  const [wordOpen, setWordOpen] = useState<BookWord | null>(null);
  const [size, setSize] = useState(1);

  useEffect(() => { window.scrollTo({ top: 0 }); }, []);

  const sentenceTimes = useMemo(() => (ch?.timeline ?? []).filter((t) => t.kind === 'sentence'), [ch]);
  const wordMap = useMemo(() => new Map((ch?.words ?? []).map((w) => [w.word.toLowerCase(), w])), [ch]);
  const done = () => markRead(readKey(series, seasonNo, ep));

  const onTime = () => {
    const a = audioRef.current; if (!a) return;
    setNow(a.currentTime);
    const hit = sentenceTimes.find((x) => a.currentTime >= x.start && a.currentTime < x.end);
    setActive(hit ? `${hit.p}-${hit.s}` : null);
  };
  const toggle = () => {
    const a = audioRef.current; if (!a) return;
    if (a.paused) { a.playbackRate = rate; void a.play(); } else a.pause();
  };
  const seekSentence = (p: number, si: number) => {
    const a = audioRef.current; const hit = sentenceTimes.find((x) => x.p === p && x.s === si);
    if (!a || !hit) return;
    a.currentTime = hit.start; a.playbackRate = rate; void a.play();
  };
  const seekBar = (e: React.MouseEvent<HTMLDivElement>) => {
    const a = audioRef.current; if (!a || !dur) return;
    const r = e.currentTarget.getBoundingClientRect();
    a.currentTime = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)) * dur;
  };
  const cycleRate = () => {
    const next = rate === 1 ? 0.8 : rate === 0.8 ? 1.2 : 1;
    setRate(next); if (audioRef.current) audioRef.current.playbackRate = next;
  };

  const total = dur || (ch?.audio_duration_ms ? ch.audio_duration_ms / 1000 : 0);
  const base = `/digital-book/${series}/${seasonNo}`;

  if (book.isLoading || chapter.isLoading) return <div className="max-w-2xl mx-auto flex items-center gap-2 text-sm text-gray-400"><Loader2 className="animate-spin" size={16} /> {s.loading}</div>;
  if (book.isError || chapter.isError || !ch) return <div className="max-w-2xl mx-auto"><p className="text-sm text-red-500">{s.error}</p></div>;

  return (
    <div className="max-w-2xl mx-auto space-y-5 pb-6">
      <header className={`rounded-3xl bg-gradient-to-br ${meta?.gradient ?? 'from-sky-500 to-violet-500'} p-5 text-white shadow-lg`}>
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-white/85">
          <span>{meta?.title[lg]}</span><span>·</span><span>{s.season} {seasonNo}</span><span>·</span><span>{s.chapter} {ep}</span>
        </div>
        <h1 className="mt-1 text-2xl font-extrabold leading-snug">{ch.title}</h1>
        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs font-semibold">
          <span className="rounded-full bg-white/25 px-3 py-0.5">{ch.level ?? book.data?.level}</span>
          {total > 0 && <span className="flex items-center gap-1 rounded-full bg-white/25 px-3 py-0.5"><Headphones size={12} /> {Math.max(1, Math.round(total / 60))} {s.min}</span>}
          <span className="ml-auto flex items-center gap-1" aria-label={s.fontSize}>
            {[0, 1, 2].map((i) => (
              <button key={i} onClick={() => setSize(i)} className={`w-7 h-7 rounded-full font-bold ${size === i ? 'bg-white text-gray-800' : 'bg-white/25 text-white'}`} style={{ fontSize: 11 + i * 3 }}>A</button>
            ))}
          </span>
        </div>
      </header>

      <p className="text-xs text-gray-400 px-1">{s.tapHint}</p>

      <article className={`rounded-3xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-5 sm:p-7 shadow-sm space-y-5 text-gray-800 dark:text-slate-100 ${TEXT_SIZES[size]}`}>
        {ch.paragraphs.map((par, pi) => (
          <p key={pi}>
            {par.map((sen, si) => {
              const on = active === `${pi}-${si}`;
              return (
                <span key={si} onClick={() => seekSentence(pi, si)} className={`rounded-md px-0.5 -mx-0.5 cursor-pointer transition-colors duration-200 ${on ? 'bg-yellow-200/80 dark:bg-yellow-600/40' : 'hover:bg-gray-50 dark:hover:bg-slate-700/40'}`}>
                  <SentenceText sen={sen} onWord={(w) => setWordOpen(wordMap.get(w.toLowerCase()) ?? null)} />{' '}
                </span>
              );
            })}
          </p>
        ))}
      </article>

      <section className="rounded-3xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-5 shadow-sm">
        <h2 className="text-sm font-extrabold text-gray-800 dark:text-slate-100 mb-3">{s.wordsTitle}</h2>
        <div className="grid gap-2 sm:grid-cols-2">
          {ch.words.map((w) => (
            <div key={w.word} className="rounded-2xl bg-sky-50/70 dark:bg-slate-700/40 px-3 py-2.5">
              <div className="text-sm font-extrabold text-sky-600 dark:text-sky-300">{w.word} <span className="text-[11px] font-medium text-gray-400">{w.type}</span></div>
              <div className="text-sm text-gray-600 dark:text-slate-300">{w.definition}</div>
            </div>
          ))}
        </div>
      </section>

      {ch.quiz.length > 0 && <Quiz key={ch.id} quiz={ch.quiz} s={s} onDone={done} />}

      <div className="flex gap-3">
        <Link href={base} className="flex items-center justify-center gap-2 rounded-2xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-3 text-sm font-bold text-gray-700 dark:text-slate-200">
          <List size={16} /> {s.toList}
        </Link>
        {ep < maxEp && (
          <Link href={`${base}/${ep + 1}`} onClick={done} className="flex-1 flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-sky-500 to-violet-500 px-4 py-3 text-sm font-bold text-white shadow-md">
            {s.next} <ArrowRight size={16} />
          </Link>
        )}
      </div>

      {/* Yapışkan oynatıcı: sayfa akışının sonunda durur, ekranın altına yapışarak okurken görünür kalır;
          içerik bittiğinde yerine oturur ve alttaki Geri / Ana Menü çubuğunu kapatmaz. */}
      {ch.audio_path && (
        <div className="sticky bottom-3 z-20 space-y-2">
          {wordOpen && (
            <div className="rounded-2xl border border-sky-200 dark:border-sky-700 bg-white/95 dark:bg-slate-800/95 backdrop-blur shadow-xl p-4 flex items-start gap-3">
              <div className="flex-1">
                <div className="text-base font-extrabold text-sky-600 dark:text-sky-300">{wordOpen.word}{wordOpen.type ? <span className="ml-2 text-xs font-medium text-gray-400">{wordOpen.type}</span> : null}</div>
                <div className="text-sm text-gray-700 dark:text-slate-200 mt-0.5">{wordOpen.definition}</div>
              </div>
              <button onClick={() => setWordOpen(null)} className="text-gray-400 hover:text-gray-600" aria-label="close"><X size={18} /></button>
            </div>
          )}
          <div className="rounded-2xl border border-gray-200 dark:border-slate-700 bg-white/95 dark:bg-slate-800/95 backdrop-blur shadow-xl px-4 py-3">
            <div className="flex items-center gap-3">
              <button onClick={toggle} className="w-11 h-11 shrink-0 rounded-full flex items-center justify-center text-white bg-gradient-to-br from-sky-500 to-violet-500 shadow-md" aria-label={playing ? s.pause : s.play}>
                {playing ? <Pause size={20} /> : <Play size={20} className="ml-0.5" />}
              </button>
              <div className="flex-1 min-w-0">
                <div className="h-2 rounded-full bg-gray-200 dark:bg-slate-600 cursor-pointer overflow-hidden" onClick={seekBar}>
                  <div className="h-full rounded-full bg-gradient-to-r from-sky-500 to-violet-500" style={{ width: total ? `${Math.min(100, (now / total) * 100)}%` : '0%' }} />
                </div>
                <div className="mt-1 flex justify-between text-[11px] font-medium text-gray-400"><span>{fmt(now)}</span><span>{fmt(total)}</span></div>
              </div>
              <button onClick={cycleRate} className="shrink-0 rounded-full border border-gray-300 dark:border-slate-600 px-3 py-1 text-xs font-bold text-gray-600 dark:text-slate-300">{rate}x</button>
            </div>
          </div>
          <audio ref={audioRef} src={AUDIO_BASE + ch.audio_path} preload="metadata" onTimeUpdate={onTime}
            onLoadedMetadata={(e) => setDur(e.currentTarget.duration)}
            onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)}
            onEnded={() => { setPlaying(false); setActive(null); done(); }} />
        </div>
      )}
      {!ch.audio_path && wordOpen && (
        <div className="sticky bottom-3 z-20 rounded-2xl border border-sky-200 dark:border-sky-700 bg-white/95 dark:bg-slate-800/95 backdrop-blur shadow-xl p-4 flex items-start gap-3">
          <div className="flex-1">
            <div className="text-base font-extrabold text-sky-600 dark:text-sky-300">{wordOpen.word}</div>
            <div className="text-sm text-gray-700 dark:text-slate-200 mt-0.5">{wordOpen.definition}</div>
          </div>
          <button onClick={() => setWordOpen(null)} className="text-gray-400" aria-label="close"><X size={18} /></button>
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
      <button key={i} type="button" onClick={(e) => { e.stopPropagation(); onWord(w); }}
        className="font-bold text-sky-600 dark:text-sky-300 underline decoration-dotted decoration-2 underline-offset-4 hover:bg-sky-50 dark:hover:bg-sky-900/30 rounded">
        {sen.text.slice(a, b)}
      </button>,
    );
    pos = b;
  });
  if (pos < sen.text.length) parts.push(sen.text.slice(pos));
  return <>{parts}</>;
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

function Quiz({ quiz, s, onDone }: { quiz: QuizQ[]; s: Strings; onDone: () => void }) {
  const [round, setRound] = useState(0);
  const opts = useMemo(() => quiz.map((x) => shuffle(x.options.includes(x.correct) ? x.options : [...x.options, x.correct])), [quiz, round]); // eslint-disable-line react-hooks/exhaustive-deps
  const [picked, setPicked] = useState<Record<number, string>>({});
  const [checked, setChecked] = useState(false);
  const score = quiz.filter((x, i) => picked[i] === x.correct).length;
  return (
    <section className="rounded-3xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-5 shadow-sm space-y-5">
      <h2 className="text-sm font-extrabold text-gray-800 dark:text-slate-100">{s.quiz}</h2>
      {quiz.map((x, i) => (
        <div key={i} className="space-y-2">
          <div className="text-sm font-semibold text-gray-800 dark:text-slate-100">{i + 1}. {x.question}</div>
          <div className="space-y-1.5">
            {opts[i].map((o) => {
              const sel = picked[i] === o;
              const ok = checked && o === x.correct;
              const bad = checked && sel && o !== x.correct;
              return (
                <button key={o} disabled={checked} onClick={() => setPicked((p) => ({ ...p, [i]: o }))}
                  className={`w-full text-left text-sm rounded-xl border px-3.5 py-2.5 flex items-center gap-2 transition ${ok ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-900/20' : bad ? 'border-red-400 bg-red-50 dark:bg-red-900/20' : sel ? 'border-sky-500 bg-sky-50 dark:bg-sky-900/20' : 'border-gray-200 dark:border-slate-600 hover:border-sky-300'}`}>
                  {ok && <Check size={14} className="text-emerald-600 shrink-0" />}{o}
                </button>
              );
            })}
          </div>
        </div>
      ))}
      {!checked ? (
        <button disabled={Object.keys(picked).length < quiz.length} onClick={() => { setChecked(true); onDone(); }}
          className="w-full rounded-xl py-3 text-sm font-bold text-white bg-gradient-to-r from-sky-500 to-violet-500 disabled:opacity-40">{s.check}</button>
      ) : (
        <div className="flex items-center justify-between">
          <div>
            <div className="font-extrabold text-gray-800 dark:text-slate-100">{s.score}: {score}/{quiz.length}</div>
            <div className="text-xs text-gray-500">{score === quiz.length ? s.perfect : s.keep}</div>
          </div>
          <button onClick={() => { setPicked({}); setChecked(false); setRound((r) => r + 1); }} className="text-sm font-bold text-sky-600">{s.again}</button>
        </div>
      )}
    </section>
  );
}
