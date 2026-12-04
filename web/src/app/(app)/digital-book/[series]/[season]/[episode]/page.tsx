'use client';

// web/src/app/(app)/digital-book/[series]/[season]/[episode]/page.tsx — bölüm okuyucusu.
// Cümle senkronlu sesli okuma (sayfa akışında yapışkan oynatıcı: alttaki Geri/Ana Menü çubuğunu
// asla kapatmaz), vurgulu kelimeye dokununca anlam, bölüm sonu mini quiz, cihazda okuma ilerlemesi.
import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { ArrowRight, BookOpen, Check, Headphones, List, Loader2, Pause, Play, X } from 'lucide-react';
import { useLocale } from '@/lib/i18n';
import {
  AUDIO_BASE, SERIES, bookT, fetchBook, fetchChapter, fetchChapters, getNarrationPref, getSubsPref, lang2, markRead, readKey,
  setNarrationPref, setSubsPref,
  type BookWord, type Narration, type QuizQ, type Sentence, type Strings,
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
  const [started, setStarted] = useState(false);
  // Tercihler cihazdan okunur; ilk görünüm yükleme ekranı olduğundan hydration farkı oluşmaz.
  const [narr, setNarr] = useState<Narration>(getNarrationPref);
  const [subs, setSubs] = useState<boolean>(getSubsPref);

  useEffect(() => { window.scrollTo({ top: 0 }); }, []);

  // Çift dilli bölüm (Kutsal Yolculuk): EN veya TR anlatım. Türkçe katmanı olmayan bölümler hep EN.
  // TR düğmesi yalnızca Türkçe sesi de olan bölümde görünür; sadece TR metni olan bölümde EN anlatım + TR altyazı çalışır.
  const hasTr = !!ch?.paragraphs_tr;
  const hasTrAudio = hasTr && !!ch?.audio_path_tr;
  const mode: Narration = hasTrAudio ? narr : 'en';
  const view = useMemo(() => {
    if (!ch) return null;
    if (mode === 'tr' && ch.paragraphs_tr) {
      return { title: ch.title_tr ?? ch.title, paragraphs: ch.paragraphs_tr, words: ch.words_tr ?? ch.words, quiz: ch.quiz_tr ?? ch.quiz, timeline: ch.timeline_tr, audio: ch.audio_path_tr, ms: ch.audio_duration_ms_tr };
    }
    return { title: ch.title, paragraphs: ch.paragraphs, words: ch.words, quiz: ch.quiz, timeline: ch.timeline, audio: ch.audio_path, ms: ch.audio_duration_ms };
  }, [ch, mode]);

  const sentenceTimes = useMemo(() => (view?.timeline ?? []).filter((t) => t.kind === 'sentence'), [view]);
  const wordMap = useMemo(() => new Map((view?.words ?? []).map((w) => [w.word.toLowerCase(), w])), [view]);
  const changeMode = (m: Narration) => {
    setNarr(m); setNarrationPref(m);
    setPlaying(false); setActive(null); setNow(0); setDur(0);
  };
  const changeSubs = (on: boolean) => { setSubs(on); setSubsPref(on); };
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

  const total = dur || (view?.ms ? view.ms / 1000 : 0);
  const base = `/digital-book/${series}/${seasonNo}`;

  if (book.isLoading || chapter.isLoading) return <div className="max-w-2xl mx-auto flex items-center gap-2 text-sm text-gray-400"><Loader2 className="animate-spin" size={16} /> {s.loading}</div>;
  if (book.isError || chapter.isError || !ch || !view) return <div className="max-w-2xl mx-auto"><p className="text-sm text-red-500">{s.error}</p></div>;

  // Altyazı: o an okunan cümlenin diğer dildeki karşılığı (cümle bazlı eşleşme).
  const otherPars = mode === 'tr' ? ch.paragraphs : ch.paragraphs_tr;
  const subText = (() => {
    if (!subs || !hasTr || !active || !otherPars) return null;
    const [pi, si] = active.split('-').map(Number);
    return otherPars[pi]?.[si]?.text ?? null;
  })();
  const narrBar = hasTr ? <NarrationBar mode={mode} subs={subs} s={s} showModes={hasTrAudio} onMode={changeMode} onSubs={changeSubs} /> : null;

  const audioEl = view.audio ? (
    <audio key={mode} ref={audioRef} src={AUDIO_BASE + view.audio} preload="metadata" onTimeUpdate={onTime}
      onLoadedMetadata={(e) => setDur(e.currentTarget.duration)}
      onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)}
      onEnded={() => { setPlaying(false); setActive(null); done(); }} />
  ) : null;

  if (!started) {
    const intro = (view.paragraphs[0] ?? []).slice(0, 2).map((x) => x.text).join(' ');
    const words = (view.words ?? []).slice(0, 5);
    const minRead = Math.max(1, Math.round(view.paragraphs.flat().reduce((n, x) => n + x.text.split(/\s+/).length, 0) / 150));
    const chipColors = ['text-sky-600 bg-sky-50', 'text-violet-600 bg-violet-50', 'text-teal-600 bg-teal-50', 'text-amber-600 bg-amber-50', 'text-pink-600 bg-pink-50'];
    return (
      <div className="max-w-3xl mx-auto pb-6">
        {audioEl}
        <div className="overflow-hidden rounded-3xl bg-[#FBF6EC] dark:bg-slate-800 shadow-lg border border-amber-100 dark:border-slate-700 md:flex">
          <OpenerArt series={series} gradient={meta?.gradient ?? ''} cover={meta?.cover} label={`${meta?.title[lg] ?? ''} · ${s.season} ${seasonNo}`} />
          <div className="flex-1 p-6 sm:p-8 flex flex-col">
            <div className="font-serif text-7xl leading-none font-extrabold text-[#E6D9B8] dark:text-slate-600">{String(ep).padStart(2, '0')}</div>
            <h1 className="mt-2 font-serif text-3xl font-extrabold leading-tight text-[#1E2A44] dark:text-slate-100">{view.title}</h1>
            <div className="mt-3 flex flex-wrap items-center gap-2 text-xs font-bold text-[#8A7F6A] dark:text-slate-400">
              <span className="rounded-full bg-sky-100 text-sky-700 px-3 py-0.5">{ch.level ?? book.data?.level}</span>
              <span>{minRead} {s.readTime}</span>
              {total > 0 && <><span>·</span><span>{fmt(total)} {s.listenTime}</span></>}
            </div>
            {words.length > 0 && (
              <>
                <div className="mt-6 text-[11px] font-extrabold tracking-widest uppercase text-[#8A7F6A] dark:text-slate-400">{s.learnWords}</div>
                <div className="mt-2 flex flex-wrap gap-2">
                  {words.map((w, i) => <span key={w.word} className={`rounded-2xl px-3 py-1.5 text-sm font-extrabold shadow-sm ${chipColors[i % 5]}`}>{w.word}</span>)}
                </div>
              </>
            )}
            {intro && <p className="mt-5 font-serif text-[15px] leading-6 text-[#4A5068] dark:text-slate-300 line-clamp-4">{intro}</p>}
            <div className="flex-1 min-h-6" />
            {narrBar && <div className="mb-3">{narrBar}</div>}
            <div className="flex flex-col sm:flex-row gap-3">
              <button onClick={() => setStarted(true)} className="flex-1 flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-sky-500 to-violet-500 px-4 py-3.5 text-base font-extrabold text-white shadow-lg">
                <BookOpen size={18} /> {s.startRead}
              </button>
              {view.audio && (
                <button onClick={() => { setStarted(true); const a = audioRef.current; if (a) { a.playbackRate = rate; void a.play(); } }}
                  className="flex items-center justify-center gap-2 rounded-2xl border-2 border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-700 px-5 py-3 text-base font-extrabold text-[#2F3A5C] dark:text-slate-100">
                  <Headphones size={18} /> {s.startListen}
                </button>
              )}
            </div>
            <div className="mt-5 flex items-center justify-center gap-1.5">
              {Array.from({ length: maxEp || 10 }, (_, i) => (
                <span key={i} className={`h-2 rounded-full ${i + 1 === ep ? 'w-6 bg-sky-500' : 'w-2 bg-gray-300 dark:bg-slate-600'}`} />
              ))}
              <span className="ml-2 text-xs font-bold text-[#8A7F6A]">{s.chapter} {ep} / {maxEp || 10}</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-5 pb-6">
      <header className={`rounded-3xl bg-gradient-to-br ${meta?.gradient ?? 'from-sky-500 to-violet-500'} p-5 text-white shadow-lg`}>
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-white/85">
          <span>{meta?.title[lg]}</span><span>·</span><span>{s.season} {seasonNo}</span><span>·</span><span>{s.chapter} {ep}</span>
        </div>
        <h1 className="mt-1 text-2xl font-extrabold leading-snug">{view.title}</h1>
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

      {audioEl}
      {narrBar && <div className="rounded-2xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2.5 shadow-sm">{narrBar}</div>}
      <p className="text-xs text-gray-400 px-1">{s.tapHint}</p>

      <article className={`rounded-3xl border border-amber-100 dark:border-slate-700 bg-[#FBF6EC] dark:bg-slate-800 p-6 sm:p-9 shadow-sm space-y-5 font-serif text-[#2B2F42] dark:text-slate-100 ${TEXT_SIZES[size]}`}>
        {view.paragraphs.map((par, pi) => (
          <p key={pi} className={pi === 0 ? 'first-letter:float-left first-letter:mr-2 first-letter:text-6xl first-letter:leading-[0.85] first-letter:font-extrabold first-letter:text-sky-600 dark:first-letter:text-sky-300' : undefined}>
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
          {view.words.map((w) => (
            <div key={w.word} className="rounded-2xl bg-sky-50/70 dark:bg-slate-700/40 px-3 py-2.5">
              <div className="text-sm font-extrabold text-sky-600 dark:text-sky-300">{w.word} <span className="text-[11px] font-medium text-gray-400">{w.type}</span></div>
              <div className="text-sm text-gray-600 dark:text-slate-300">{w.definition}</div>
            </div>
          ))}
        </div>
      </section>

      {view.quiz.length > 0 && <Quiz key={`${ch.id}-${mode}`} quiz={view.quiz} s={s} onDone={done} />}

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
      {view.audio && (
        <div className="sticky bottom-3 z-20 space-y-2">
          {subText && (
            <div className="rounded-2xl bg-black/80 text-white text-sm leading-snug px-4 py-2.5 text-center shadow-xl">{subText}</div>
          )}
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

        </div>
      )}
      {!view.audio && wordOpen && (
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

function NarrationBar({ mode, subs, s, showModes, onMode, onSubs }: { mode: Narration; subs: boolean; s: Strings; showModes: boolean; onMode: (m: Narration) => void; onSubs: (on: boolean) => void }) {
  return (
    <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
      {showModes && <span className="text-gray-400">{s.narration}</span>}
      {showModes && (['en', 'tr'] as const).map((m) => (
        <button key={m} type="button" onClick={() => onMode(m)} aria-pressed={mode === m}
          className={`rounded-full px-3 py-1 ${mode === m ? 'bg-sky-500 text-white' : 'bg-gray-100 text-gray-600 dark:bg-slate-700 dark:text-slate-200'}`}>
          {m === 'en' ? s.narrEn : s.narrTr}
        </button>
      ))}
      <label className="ml-auto flex items-center gap-1.5 cursor-pointer text-gray-600 dark:text-slate-300">
        <input type="checkbox" checked={subs} onChange={(e) => onSubs(e.target.checked)} /> {s.subtitles}
      </label>
    </div>
  );
}

function OpenerArt({ series, gradient, cover, label }: { series: string; gradient: string; cover?: string; label: string }) {
  return (
    <div className={`relative h-56 md:h-auto md:w-[42%] shrink-0 overflow-hidden bg-gradient-to-br ${gradient}`}>
      {series === 'lexo-lexa' ? (
        <svg viewBox="0 0 470 700" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 w-full h-full" role="img" aria-label="Dolunay altında Kuru Kafa Adası ve açık denizde bir gemi">
          <defs>
            <linearGradient id="opSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#171C47" /><stop offset=".55" stopColor="#4F4496" /><stop offset="1" stopColor="#F0A06A" /></linearGradient>
            <radialGradient id="opMoon"><stop offset="0" stopColor="#FFF1C2" stopOpacity=".85" /><stop offset="1" stopColor="#FFF1C2" stopOpacity="0" /></radialGradient>
            <linearGradient id="opSea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3A5FB0" /><stop offset="1" stopColor="#16295F" /></linearGradient>
          </defs>
          <rect width="470" height="700" fill="url(#opSky)" />
          <circle cx="280" cy="200" r="190" fill="url(#opMoon)" /><circle cx="280" cy="200" r="78" fill="#FFF1C2" />
          <g fill="#fff" opacity=".85"><circle cx="50" cy="60" r="2.4" /><circle cx="140" cy="110" r="1.8" /><circle cx="210" cy="50" r="2.4" /><circle cx="400" cy="70" r="2" /><circle cx="430" cy="300" r="1.8" /><circle cx="70" cy="260" r="2" /></g>
          <path d="M0 470 Q70 380 150 430 Q210 340 290 410 Q370 380 470 450 L470 500 L0 500 Z" fill="#292C69" />
          <ellipse cx="290" cy="372" rx="48" ry="40" fill="#383C78" /><ellipse cx="274" cy="372" rx="10" ry="12" fill="#12163A" /><ellipse cx="306" cy="372" rx="10" ry="12" fill="#12163A" /><path d="M285 392 L295 392 L290 382 Z" fill="#12163A" />
          <rect y="486" width="470" height="214" fill="url(#opSea)" />
          <g stroke="#fff" strokeOpacity=".25" strokeWidth="3.5" fill="none" strokeLinecap="round"><path d="M30 540 q16 -9 32 0 t32 0" /><path d="M300 560 q16 -9 32 0 t32 0" /><path d="M140 610 q16 -9 32 0 t32 0" /><path d="M330 650 q16 -9 32 0 t32 0" /></g>
          <g transform="translate(70,430) scale(1.5)"><path d="M0 72 L100 72 L84 96 L16 96 Z" fill="#6B3F2A" /><rect x="48" y="0" width="4" height="72" fill="#4A2B1B" /><path d="M52 6 L52 64 L92 64 Z" fill="#F6EBD3" /><path d="M48 6 L48 58 L16 58 Z" fill="#EADBB8" /><path d="M52 0 L70 6 L52 12 Z" fill="#F2705A" /></g>
        </svg>
      ) : (
        <>
          <div className="absolute -right-10 -top-10 w-48 h-48 rounded-full bg-white/10" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {cover && <img src={cover} alt="" className="absolute left-1/2 top-1/2 h-[82%] -translate-x-1/2 -translate-y-1/2 rotate-2 rounded-xl shadow-2xl ring-1 ring-white/30" style={{ aspectRatio: '360 / 520' }} />}
        </>
      )}
      <div className="absolute left-4 top-4 rounded-full bg-white/25 px-3 py-1 text-[11px] font-extrabold uppercase tracking-widest text-white backdrop-blur-sm">{label}</div>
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
