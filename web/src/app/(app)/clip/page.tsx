'use client';

// app/(app)/clip/page.tsx — "Lexis Clip" / Müzikle Öğren, web sürümü (Aralık 2026).
// Mobil karşılığı: mobile/src/app/(app)/clip.tsx (AYNI akış ve kurallar). Tasarım: content/muzikle-ogrenme/PROJE.md.
// Akış: şarkı listesi (dil + seviye filtresi) -> kurulum (oyun zorluğu + 6 mod) -> oyun -> sonuç.
// İki bağımsız eksen: ŞARKI SEVİYESİ (A1-C2) ve OYUN ZORLUĞU (basic..pro, çarpan X2..X10).
// Kurallar (sunucu uygular): doğru başına 10 XP; çarpan yalnız hatasız bitişte (modlar 1,2,4,5,6); aynı şarkı+mod+zorlukta
// günde yalnız ilk oyun XP verir; yanlış/süre dolması = 1 can; canlar bitince 1. devam reklam, sonrakiler artan XP.
// Özellik her dilde görünür; o dilde şarkı yoksa "Yakında" gösterilir. Geri çubuğu (app)/layout.tsx'ten gelir.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useBackHandler } from '@/lib/navBack';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Heart, Loader2, Music2, Play } from 'lucide-react';
import { useLocale } from '@/lib/i18n';
import { useAuth } from '@/store/auth';
import { clipsApi, type ClipContinueOffer, type ClipPlayResult, type ClipSong, type ClipSongDetail } from '@/lib/clipsApi';
import {
  ANSWER_WINDOW_SEC, DIFFS, DIFF_KEYS, LEVELS, MODELS, buildQs, dictHint, dictJudge, dictationSet, karaokeMasked, lineTokens, norm,
  orderLabel, orderingSet, pairsSet, shuffle, songBounds,
  type ClipDifficulty, type ClipModel, type ELine, type EWord, type Q, type SongLevel,
} from '@/lib/clipEngine';
import { clipT, fmt, type ClipStrings } from '@/lib/clipStrings';

const CARD = 'rounded-2xl bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800 shadow-sm';
const BTN = 'rounded-2xl px-5 py-2.5 text-sm font-extrabold transition-colors';
const BTN_PRIMARY = `${BTN} bg-[#378ADD] text-white hover:bg-[#2b74be] disabled:opacity-50`;
const BTN_GHOST = `${BTN} border-2 border-gray-200 dark:border-slate-700 text-gray-800 dark:text-white hover:border-[#378ADD]`;
const STAGE_BG = 'rounded-2xl p-4 text-white bg-gradient-to-b from-[#1b3a8a] to-[#b46a12]';

type Stage = 'songs' | 'setup' | 'loading' | 'play' | 'result' | 'exited';
type FinishArg = { good: number; total: number };

// ───────────────────────── ses (tarayıcı <audio>) ─────────────────────────
interface AudioCtl {
  play: (from?: number) => void; seek: (t: number) => void; pause: () => void; time: () => number; ended: () => boolean;
  setRate: (r: number) => void; range: (start: number, end: number, rate: number) => void; stop: () => void;
}
function useAudio(url: string): AudioCtl {
  const el = useRef<HTMLAudioElement | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    const a = new Audio(url);
    a.preload = 'auto';
    el.current = a;
    return () => { if (timer.current) clearTimeout(timer.current); a.pause(); el.current = null; };
  }, [url]);
  return useMemo<AudioCtl>(() => ({
    play: (from) => {
      const a = el.current; if (!a) return;
      if (from !== undefined) { try { a.currentTime = from; } catch { /* henüz yüklenmedi */ } }
      void a.play().catch(() => {});
    },
    seek: (t) => { const a = el.current; if (a) { try { a.currentTime = t; } catch { /* */ } } },
    pause: () => { el.current?.pause(); },
    time: () => el.current?.currentTime ?? 0,
    ended: () => !!el.current?.ended,
    setRate: (r) => { if (el.current) el.current.playbackRate = r; },
    range: (start, end, rate) => {
      const a = el.current; if (!a) return;
      if (timer.current) clearTimeout(timer.current);
      a.playbackRate = rate;
      try { a.currentTime = Math.max(0, start - 0.1); } catch { /* */ }
      void a.play().catch(() => {});
      timer.current = setTimeout(() => a.pause(), ((end - start + 0.25) * 1000) / rate);
    },
    stop: () => { if (timer.current) clearTimeout(timer.current); el.current?.pause(); },
  }), []);
}

// ───────────────────────── oyun bağlamı ─────────────────────────
interface Ctx {
  song: ClipSongDetail; diff: ClipDifficulty; model: ClipModel; s: ClipStrings; premium: boolean;
  lives: number | null;                                   // null = sınırsız
  loseLife: () => Promise<boolean>;                       // true = canlar bitti
  lifeOut: (resume: () => void, stats: string, arg: FinishArg) => void;   // devam teklifi; arg = çıkılırsa kaydedilecek ilerleme
  finish: (r: FinishArg) => void;
  exit: (r: FinishArg) => void;
}

function Pips({ total, marks }: { total: number; marks: ('ok' | 'bad' | null)[] }) {
  return (
    <div className="flex items-center gap-2 mb-2">
      <div className="flex flex-1 gap-1">
        {Array.from({ length: total }, (_, i) => (
          <span key={i} className={`h-2 flex-1 rounded ${marks[i] === 'ok' ? 'bg-emerald-400' : marks[i] === 'bad' ? 'bg-rose-400' : 'bg-white/30'}`} />
        ))}
      </div>
      <span className="text-xs font-extrabold tabular-nums">{marks.filter(Boolean).length}/{total}</span>
    </div>
  );
}

// ───────────────────────── sözler ─────────────────────────
type TokState = 'blank' | 'ok' | 'bad' | 'mask' | 'normal';
function Lyrics({ song, t, tokState, onTap, showTr, trOn }: {
  song: ClipSongDetail; t: number;
  tokState: (line: number, k: number) => TokState; onTap?: (text: string) => void; showTr: boolean; trOn: boolean;
}) {
  const lyr = song.lyrics;
  const box = useRef<HTMLDivElement | null>(null);
  const cur = useMemo(() => {
    let c = -1;
    lyr.lines.forEach((ln, i) => { if (t >= ln.start - 0.2 && t < ln.end + 0.3) c = i; });
    return c;
  }, [lyr.lines, t]);
  useEffect(() => {
    const b = box.current; if (!b || cur < 0) return;
    const el = b.children[cur] as HTMLElement | undefined; if (!el) return;
    b.scrollTo({ top: el.offsetTop - b.clientHeight / 2 + el.clientHeight / 2, behavior: 'smooth' });
  }, [cur]);
  return (
    <div ref={box} className="relative h-56 overflow-y-auto rounded-xl bg-black/20 px-3 py-16 text-center">
      {lyr.lines.map((ln, i) => (
        <div key={ln.i} className={`py-1.5 transition-opacity ${i === cur ? 'opacity-100' : 'opacity-40'}`}>
          <p className="text-lg font-bold leading-snug">
            {lineTokens(lyr, ln).map((tk, idx) => {
              if (tk.k === null) return <span key={idx} className="mx-1">{tk.text}</span>;
              const st = tokState(ln.i, tk.k);
              const sung = tk.w && t >= tk.w.start && t < tk.w.end;
              const done = tk.w && t >= tk.w.end;
              let cls = 'mx-1 inline-block ';
              let txt = tk.text;
              if (st === 'blank') { cls += 'min-w-[56px] border-b-[3px] border-yellow-300 text-transparent'; txt = tk.text.replace(/[\p{L}\p{N}]/gu, '_'); }
              else if (st === 'ok') cls += 'text-emerald-300';
              else if (st === 'bad') cls += 'text-rose-300 line-through';
              else if (st === 'mask') { cls += 'opacity-40 tracking-widest'; txt = '•••'; }
              else cls += sung ? 'text-yellow-300' : done ? 'text-white' : 'text-white/90';
              if (onTap) cls += ' cursor-pointer border-b border-dotted border-white/40';
              return <span key={idx} className={cls} onClick={onTap ? () => onTap(tk.text) : undefined}>{txt}</span>;
            })}
          </p>
          {showTr && trOn && ln.tr ? <p className="text-xs text-white/80 mt-0.5">{ln.tr}</p> : null}
        </div>
      ))}
    </div>
  );
}

function useTick(ms: number, active: boolean, fn: () => void) {
  const ref = useRef(fn);
  useEffect(() => { ref.current = fn; });
  useEffect(() => {
    if (!active) return;
    const id = setInterval(() => ref.current(), ms);
    return () => clearInterval(id);
  }, [ms, active]);
}

// ───────────────────────── Model 1 (durdurmalı) ve 2 (akışlı) ─────────────────────────
function StopPlay({ ctx, flow }: { ctx: Ctx; flow: boolean }) {
  const { song, diff, s } = ctx;
  const audio = useAudio(song.audio_url);
  const cfg = DIFFS[diff];
  const { firstStart, lastEnd } = useMemo(() => songBounds(song.lyrics), [song]);
  const qs = useMemo(() => buildQs(song.lyrics, diff), [song, diff]);
  const [t, setT] = useState(0);
  const [started, setStarted] = useState(false);
  const [cur, setCur] = useState<{ q: Q; opts: string[]; picked?: string; ok?: boolean; deadline: number } | null>(null);
  const [msg, setMsg] = useState('');
  const [secs, setSecs] = useState(ANSWER_WINDOW_SEC);
  const [res, setRes] = useState<Record<string, 'ok' | 'bad'>>({});
  const [marks, setMarks] = useState<('ok' | 'bad' | null)[]>(() => qs.map(() => null));
  const st = useRef({ done: new Set<Q>(), waiting: false, good: 0, answered: 0, over: false });
  const key = (q: Q) => `${q.line}:${q.k}`;

  const resume = useCallback(() => { st.current.waiting = false; audio.play(); }, [audio]);

  const answer = useCallback((q: Q, picked: string | null) => {
    if (!st.current.waiting || st.current.over) return;
    const ok = picked !== null && norm(picked) === norm(q.answer);
    st.current.done.add(q);
    const idx = st.current.answered++;
    if (ok) st.current.good++;
    setRes((r) => ({ ...r, [key(q)]: ok ? 'ok' : 'bad' }));
    setMarks((m) => m.map((x, i) => (i === idx ? (ok ? 'ok' : 'bad') : x)));
    setCur((c) => (c ? { ...c, picked: picked ?? '', ok } : c));
    setMsg(ok ? `${s.correct} ${s.plusXp}` : `${picked === null ? s.timeUp : s.wrong} ${s.answerWas}: ${q.answer}`);
    void (async () => {
      const dead = ok ? false : await ctx.loseLife();
      setTimeout(() => {
        setCur(null); setMsg('');
        if (dead) { ctx.lifeOut(resume, `${st.current.good} / ${qs.length}`, { good: st.current.good, total: qs.length }); return; }
        resume();
      }, ok ? 650 : 1500);
    })();
  }, [ctx, qs.length, resume, s]);

  const ask = useCallback((q: Q) => {
    st.current.waiting = true;
    audio.pause();
    if (!flow) audio.seek(q.pause_at);
    setCur({ q, opts: shuffle([q.answer, ...q.distractors]), deadline: Date.now() + ANSWER_WINDOW_SEC * 1000 });
    setSecs(ANSWER_WINDOW_SEC);
    setMsg(flow ? s.musicStopped : s.chooseWord);
  }, [audio, flow, s]);

  const finishNow = useCallback(() => {
    if (st.current.over) return;
    st.current.over = true; audio.stop();
    ctx.finish({ good: st.current.good, total: qs.length });
  }, [audio, ctx, qs.length]);

  const begin = useCallback(() => {
    setStarted(true);
    audio.setRate(cfg.speed);
    audio.play(Math.max(0, firstStart - 3));
  }, [audio, cfg.speed, firstStart]);

  const startGate = useCallback(() => {
    if (ctx.lives !== null && ctx.lives <= 0) { ctx.lifeOut(begin, '', { good: 0, total: 0 }); return; }
    begin();
  }, [begin, ctx]);

  useTick(60, started, () => {
    const now = audio.time();
    setT(now);
    if (st.current.over) return;
    if (!st.current.waiting) {
      for (const q of qs) {
        if (st.current.done.has(q)) continue;
        const tt = flow ? q.word_end : q.pause_at;
        if (now >= tt - 0.03 && now < tt + 0.6) { ask(q); return; }
      }
      if (now >= lastEnd || audio.ended()) finishNow();
    } else if (flow && cur && cur.picked === undefined) {
      const left = Math.max(0, cur.deadline - Date.now());
      setSecs(Math.ceil(left / 1000));
      if (left <= 0) answer(cur.q, null);
    }
  });

  const tokState = (line: number, k: number): TokState => {
    const q = qs.find((x) => x.line === line && x.k === k);
    if (q) { const r = res[key(q)]; return r ?? 'blank'; }
    return cfg.hide ? 'mask' : 'normal';
  };

  return (
    <div className={STAGE_BG}>
      <Pips total={qs.length} marks={marks} />
      <Lyrics song={song} t={t} tokState={tokState} showTr={cfg.showTr} trOn />
      <div className="mt-3 min-h-[120px]">
        {!started ? (
          <div className="flex justify-center pt-4"><button className={BTN_PRIMARY} onClick={startGate}><Play size={16} className="inline mr-1" />{s.start}</button></div>
        ) : cur ? (
          <div>
            <div className="flex justify-between text-xs font-bold mb-1"><span>{msg}</span>{flow && cur.picked === undefined ? <span>{secs} {s.secLeft}</span> : null}</div>
            {flow ? <div className="h-1.5 rounded bg-white/30 mb-2 overflow-hidden"><i className="block h-full bg-orange-400" style={{ width: `${(secs / ANSWER_WINDOW_SEC) * 100}%` }} /></div> : null}
            <div className="grid grid-cols-2 gap-2">
              {cur.opts.map((o) => {
                const right = cur.picked !== undefined && norm(o) === norm(cur.q.answer);
                const wrong = cur.picked !== undefined && o === cur.picked && !cur.ok;
                return (
                  <button key={o} disabled={cur.picked !== undefined} onClick={() => answer(cur.q, o)}
                    className={`rounded-xl py-3 text-lg font-extrabold ${right ? 'bg-emerald-300 text-emerald-950' : wrong ? 'bg-rose-300 text-rose-950' : 'bg-white text-[#12306e]'}`}>{o}</button>
                );
              })}
            </div>
          </div>
        ) : <p className="text-center text-sm min-h-[20px]">{msg}</p>}
      </div>
    </div>
  );
}

// ───────────────────────── Model 3 (karaoke + dokun-çevir) ─────────────────────────
function KaraokePlay({ ctx }: { ctx: Ctx }) {
  const { song, diff, s } = ctx;
  const audio = useAudio(song.audio_url);
  const cfg = DIFFS[diff];
  const { firstStart, lastEnd } = useMemo(() => songBounds(song.lyrics), [song]);
  const [t, setT] = useState(0);
  const [started, setStarted] = useState(false);
  const [done, setDone] = useState(false);
  const [rev, setRev] = useState<Set<string>>(new Set());
  const [card, setCard] = useState('');
  useTick(80, started && !done, () => {
    const now = audio.time(); setT(now);
    if (now >= lastEnd || audio.ended()) { audio.stop(); setDone(true); }
  });
  const wordAt = (line: number, k: number): EWord | null => {
    const ws = song.lyrics.words.filter((w) => w.line === line);
    return ws[k] ?? null;
  };
  const tokState = (line: number, k: number): TokState => {
    if (cfg.hide) return rev.has(`${line}:${k}`) ? 'normal' : 'mask';
    if (!karaokeMasked(diff, line, k)) return 'normal';
    if (rev.has(`${line}:${k}`)) return 'normal';
    const w = wordAt(line, k);
    if (!cfg.kperm && w && t >= w.end) return 'normal';
    return 'mask';
  };
  // Dokunma: hangi satır/kelime? Lyrics bileşeni metni döndürür; anahtarı buradan çözeriz.
  const onTap = (text: string) => {
    const nk = norm(text); const g = song.lyrics.glossary[nk];
    setCard(`${text.replace(/[,.!?]/g, '')} = ${g ?? s.noGloss}`);
    song.lyrics.lines.forEach((ln) => lineTokens(song.lyrics, ln).forEach((tk) => {
      if (tk.k !== null && norm(tk.text) === nk) setRev((r) => new Set(r).add(`${ln.i}:${tk.k}`));
    }));
  };
  return (
    <div className={STAGE_BG}>
      <Lyrics song={song} t={t} tokState={tokState} onTap={onTap} showTr={cfg.showTr} trOn />
      <div className="mt-3 rounded-xl bg-black/30 px-3 py-2 text-sm min-h-[40px]">{card || s.tapWordHint}</div>
      <div className="flex justify-center mt-3">
        {!started ? <button className={BTN_PRIMARY} onClick={() => { setStarted(true); audio.setRate(cfg.speed); audio.play(Math.max(0, firstStart - 3)); }}><Play size={16} className="inline mr-1" />{s.start}</button>
          : done ? <button className={BTN_PRIMARY} onClick={() => ctx.finish({ good: 0, total: 0 })}>{s.finishLbl}</button> : null}
      </div>
    </div>
  );
}

// ───────────────────────── Model 4 (satır sıralama) ─────────────────────────
function OrderPlay({ ctx }: { ctx: Ctx }) {
  const { song, diff, s } = ctx;
  const audio = useAudio(song.audio_url);
  const [{ win, mixed }] = useState(() => orderingSet(song.lyrics, diff));
  const [chosen, setChosen] = useState<ELine[]>([]);
  const [checked, setChecked] = useState(false);
  const [info, setInfo] = useState('');
  const tag = useMemo(() => new Map(mixed.map((l, i) => [l, i])), [mixed]);
  const rate = DIFFS[diff].speed;
  const check = async () => {
    if (chosen.length < win.length) { setInfo(s.fillAll); return; }
    setChecked(true);
    const g = chosen.filter((l, i) => l === win[i]).length;
    setInfo(`${g} / ${win.length} ${s.ofRight}`);
    if (g < win.length) await ctx.loseLife();
    setTimeout(() => ctx.finish({ good: g, total: win.length }), 1600);
  };
  return (
    <div className={STAGE_BG}>
      <p className="text-xs mb-2">{s.sortInfo}</p>
      <div className="space-y-2">
        {mixed.map((ln) => (
          <div key={ln.i} className={`flex items-center gap-2 rounded-xl bg-white/95 px-3 py-2 text-[#12306e] ${chosen.includes(ln) ? 'opacity-30' : ''}`}>
            <button className="rounded-lg bg-[#2563eb] px-2.5 py-1 text-white" onClick={() => audio.range(ln.start, ln.end, rate)}>▶</button>
            <button className="flex-1 text-left font-bold" disabled={checked || chosen.includes(ln)} onClick={() => setChosen((c) => [...c, ln])}>{orderLabel(diff, ln, tag.get(ln) ?? 0)}</button>
          </div>
        ))}
      </div>
      <p className="text-sm font-extrabold mt-3 mb-1">{s.yourOrder}</p>
      <div className="space-y-2 min-h-[40px]">
        {chosen.map((ln, i) => (
          <button key={ln.i} disabled={checked} onClick={() => setChosen((c) => c.filter((x) => x !== ln))}
            className={`w-full text-left rounded-xl px-3 py-2 font-bold text-[#12306e] ${checked ? (ln === win[i] ? 'bg-emerald-200' : 'bg-rose-200') : 'bg-white/95'}`}>
            {i + 1}. {checked ? ln.text : orderLabel(diff, ln, tag.get(ln) ?? 0)}
          </button>
        ))}
      </div>
      <p className="text-sm mt-2 min-h-[20px]">{info}</p>
      <div className="flex gap-2 mt-2">
        <button className={BTN_PRIMARY} disabled={checked} onClick={() => void check()}>{s.check}</button>
        <button className={BTN_GHOST} disabled={checked} onClick={() => { setChosen([]); setInfo(''); }}>{s.reset}</button>
      </div>
    </div>
  );
}

// ───────────────────────── Model 5 (kelime eşleştirme) ─────────────────────────
function PairsPlay({ ctx }: { ctx: Ctx }) {
  const { song, diff, s } = ctx;
  const audio = useAudio(song.audio_url);
  const cfg = DIFFS[diff];
  const [pick] = useState(() => pairsSet(song.lyrics, diff));
  const [L] = useState(() => shuffle(pick));
  const [R] = useState(() => shuffle(pick));
  const [selL, setSelL] = useState<string | null>(null);
  const [selR, setSelR] = useState<string | null>(null);
  const [matched, setMatched] = useState<string[]>([]);
  const [bad, setBad] = useState<string[]>([]);
  const [mist, setMist] = useState(0);
  const [sec, setSec] = useState(cfg.timer);
  const [running, setRunning] = useState(true);
  const fin = useRef(false);
  const finish = useCallback((m: number, ms: number) => {
    if (fin.current) return; fin.current = true; setRunning(false);
    ctx.finish({ good: Math.max(0, Math.min(pick.length, m) - ms), total: pick.length });
  }, [ctx, pick.length]);
  const timeUp = () => {
    setRunning(false);
    void (async () => {
      const dead = await ctx.loseLife();
      if (dead) ctx.lifeOut(() => { setSec(cfg.timer); setRunning(true); }, `${matched.length} / ${pick.length}`, { good: matched.length, total: pick.length });
      else finish(matched.length, mist);
    })();
  };
  useTick(1000, running && cfg.timer > 0, () => {
    const n = sec - 1; setSec(n);
    if (n <= 0) timeUp();
  });
  const evaluate = (l: string | null, r: string | null) => {
    if (l === null || r === null) return;
    if (l === r) {
      const m = [...matched, l]; setMatched(m); setSelL(null); setSelR(null);
      if (m.length === pick.length) finish(m.length, mist);
      return;
    }
    setBad([l, r]); setMist((x) => x + 1); setSelL(null); setSelR(null);
    setTimeout(() => setBad([]), 500);
    void (async () => {
      const dead = await ctx.loseLife();
      if (dead) { setRunning(false); ctx.lifeOut(() => setRunning(true), `${matched.length} / ${pick.length}`, { good: matched.length, total: pick.length }); }
    })();
  };
  const word = (k: string) => song.lyrics.words.find((x) => norm(x.w) === k);
  return (
    <div className={STAGE_BG}>
      <p className="text-xs mb-1">{s.pairsInfo}{cfg.hide ? ' 🔊' : ''}</p>
      {cfg.timer > 0 ? <p className="text-sm font-bold mb-2">{s.timeLbl}: {sec} {s.secLeft}</p> : null}
      <div className="grid grid-cols-2 gap-2">
        {L.map((k, i) => (
          <PairBtn key={'L' + k} label={cfg.hide ? `🔊 ${i + 1}` : k} done={matched.includes(k)} sel={selL === k} err={bad.includes(k)} onClick={() => {
            setSelL(k); evaluate(k, selR);
            if (cfg.hide) { const w = word(k); if (w) audio.range(w.start, w.end, 1); }
          }} />
        ))}
        {R.map((k) => (
          <PairBtn key={'R' + k} label={song.lyrics.glossary[k] ?? k} done={matched.includes(k)} sel={selR === k} err={bad.includes(k)} onClick={() => { setSelR(k); evaluate(selL, k); }} />
        ))}
      </div>
    </div>
  );
}

function PairBtn({ label, done, sel, err, onClick }: { label: string; done: boolean; sel: boolean; err: boolean; onClick: () => void }) {
  return (
    <button disabled={done} onClick={onClick}
      className={`rounded-xl py-3 text-base font-extrabold ${done ? 'bg-emerald-300 text-emerald-950 opacity-60' : err ? 'bg-rose-300 text-rose-950' : sel ? 'bg-yellow-300 text-[#3b2a00]' : 'bg-white text-[#12306e]'}`}>{label}</button>
  );
}

// ───────────────────────── Model 6 (dinle ve yaz) ─────────────────────────
function DictPlay({ ctx }: { ctx: Ctx }) {
  const { song, diff, s } = ctx;
  const audio = useAudio(song.audio_url);
  const cfg = DIFFS[diff];
  const [qs] = useState(() => dictationSet(song.lyrics, diff));
  const [idx, setIdx] = useState(0);
  const [perfect, setPerfect] = useState(0);
  const [listens, setListens] = useState(0);
  const [input, setInput] = useState('');
  const [judged, setJudged] = useState<ReturnType<typeof dictJudge> | null>(null);
  const [dead, setDead] = useState(false);
  const ln = qs[idx];
  const play = (slow: boolean) => {
    if (cfg.listens && listens >= cfg.listens) return;
    setListens((x) => x + 1);
    audio.range(ln.start, ln.end, slow ? 0.6 : cfg.speed);
  };
  const check = async () => {
    const j = dictJudge(ln, input); setJudged(j);
    if (j.ratio >= 1) setPerfect((x) => x + 1);
    if (j.ratio < cfg.pass) setDead(await ctx.loseLife());
  };
  const next = () => {
    const go = () => {
      if (idx + 1 >= qs.length) { ctx.finish({ good: perfect, total: qs.length }); return; }
      setIdx(idx + 1); setListens(0); setInput(''); setJudged(null); setDead(false);
    };
    if (dead) { ctx.lifeOut(go, `${perfect} / ${qs.length}`, { good: perfect, total: qs.length }); return; }
    go();
  };
  if (!ln) return null;
  return (
    <div className={STAGE_BG}>
      <p className="text-xs">{s.dictInfo}</p>
      <p className="text-base font-extrabold mt-1">{idx + 1} / {qs.length}</p>
      <p className="text-sm opacity-90 min-h-[20px]">{dictHint(diff, ln, s.wordsLbl)}</p>
      <div className="flex gap-2 my-2">
        <button className={BTN_PRIMARY} onClick={() => play(false)}>▶ {s.listen}</button>
        {cfg.slowOk ? <button className={BTN_GHOST + ' !text-white !border-white/40'} onClick={() => play(true)}>▶ {s.slow}</button> : null}
      </div>
      {cfg.listens ? <p className="text-xs mb-1">{s.listensLeft}: {Math.max(0, cfg.listens - listens)}/{cfg.listens}</p> : null}
      <input value={input} onChange={(e) => setInput(e.target.value)} placeholder={s.typeHere} disabled={!!judged}
        className="w-full rounded-xl px-3 py-2.5 text-[#12306e] text-base" />
      {judged ? (
        <div className="mt-2 text-sm">
          <p>{judged.parts.map((p, i) => <span key={i} className={`mr-1 font-extrabold ${p.ok ? 'text-emerald-300' : 'text-rose-300'}`}>{p.w}</span>)}</p>
          <p className="opacity-90 mt-1">{judged.ok} / {judged.total} {s.ofWords}</p>
          <button className={`${BTN_PRIMARY} mt-2`} onClick={next}>{idx + 1 >= qs.length && !dead ? s.finishLbl : s.nextLbl}</button>
        </div>
      ) : <button className={`${BTN_PRIMARY} mt-2`} disabled={!input.trim()} onClick={() => void check()}>{s.check}</button>}
    </div>
  );
}

// ───────────────────────── can bitti: devam teklifi ─────────────────────────
function LifeOut({ songId, stats, s, onGranted, onExit }: { songId: string; stats: string; s: ClipStrings; onGranted: () => void; onExit: () => void }) {
  const [offer, setOffer] = useState<ClipContinueOffer | null>(null);
  const [err, setErr] = useState('');
  const [adLeft, setAdLeft] = useState<number | null>(null);
  useEffect(() => { clipsApi.continueOffer(songId).then(setOffer).catch(() => setErr(s.genericErr)); }, [songId, s.genericErr]);
  const grant = async (ad: boolean) => {
    try { await clipsApi.continueSong(songId, ad); onGranted(); } catch { setErr(s.genericErr); setAdLeft(null); }
  };
  // Web'de henüz ödüllü reklam SDK'sı yok: 5 sn'lik yer tutucu. Gerçek reklam entegre edilince bu fonksiyon değişecek.
  const watchAd = () => {
    setAdLeft(5);
    let n = 5;
    const id = setInterval(() => { n -= 1; setAdLeft(n); if (n <= 0) { clearInterval(id); void grant(true); } }, 1000);
  };
  return (
    <div className="rounded-2xl bg-slate-900/95 text-white p-5 text-center space-y-3">
      <h2 className="text-xl font-extrabold">{s.lifeOutTitle}</h2>
      {stats ? <p className="text-sm opacity-80">{stats}</p> : null}
      {!offer && !err ? <Loader2 className="animate-spin mx-auto" /> : null}
      {adLeft !== null ? <><p className="text-sm">{s.adWait}</p><p className="text-3xl font-extrabold">{adLeft}</p></> : null}
      {offer && adLeft === null ? (offer.method === 'ad' ? (
        <>
          <p className="text-sm">{s.lifeOutAd}</p>
          <button className={BTN_PRIMARY} onClick={watchAd}>▶ {s.lifeOutAdBtn}</button>
        </>
      ) : offer.allowed ? (
        <>
          <p className="text-sm">{fmt(s.lifeOutXp, { cost: offer.cost, bal: offer.balance })}</p>
          <button className={BTN_PRIMARY} onClick={() => void grant(false)}>{fmt(s.lifeOutXpBtn, { cost: offer.cost })}</button>
        </>
      ) : <p className="text-sm">{fmt(s.lifeOutNoXp, { cost: offer.cost, bal: offer.balance })}</p>) : null}
      {err ? <p className="text-sm text-rose-300">{err}</p> : null}
      {adLeft === null ? <div><button className={`${BTN_GHOST} !text-white !border-white/30`} onClick={onExit}>{s.exitSong}</button></div> : null}
    </div>
  );
}

// ───────────────────────── ana sayfa ─────────────────────────
export default function ClipPage() {
  const { locale } = useLocale();
  const s = clipT(locale);
  const { user } = useAuth();
  const qc = useQueryClient();
  const lang = user?.learning_lang ?? 'en';
  const premium = !!user?.is_premium;
  const admin = !!user?.is_admin;

  const [stage, setStage] = useState<Stage>('songs');

  // Geri kuralı (12 Aralık 2026): alttaki Geri butonu bir ÜST aşamaya döner (şarkı listesi → hazırlık → oyun → sonuç).
  // Çocuk Şarkılar listesinden ?song=<id> ile gelindiyse: şarkı hazırlık aşamasında açılır, geri her zaman /kids/songs'a döner.
  const [songParam, setSongParam] = useState<string | null>(null);
  const consumedParam = useRef<string | null>(null);
  useEffect(() => { setSongParam(new URLSearchParams(window.location.search).get('song')); }, []);
  const router = useRouter();
  useBackHandler(() => {
    if (songParam && stage !== 'play') { router.push('/kids/songs'); return true; }
    if (stage === 'songs') return false;
    setStage(stage === 'setup' || stage === 'result' || stage === 'exited' ? 'songs' : 'setup');
    return true;
  });
  const [level, setLevel] = useState<SongLevel | 'all'>('all');
  const [pickedSong, setPickedSong] = useState<ClipSong | null>(null);
  const [song, setSong] = useState<ClipSongDetail | null>(null);
  const [diff, setDiff] = useState<ClipDifficulty>('basic');
  const [model, setModel] = useState<ClipModel>(1);
  const [livesLocal, setLives] = useState<number | null | undefined>(undefined);
  const [result, setResult] = useState<(ClipPlayResult & { good: number; total: number }) | null>(null);
  const [lifeOut, setLifeOut] = useState<{ resume: () => void; stats: string } | null>(null);
  const [runKey, setRunKey] = useState(0);
  const [error, setError] = useState('');
  const [lastArg, setLastArg] = useState<FinishArg>({ good: 0, total: 0 });

  const songsQ = useQuery({ queryKey: ['clip-songs', lang, admin], queryFn: () => clipsApi.songs(lang, admin) });
  const shown = (songsQ.data ?? []).filter((x) => level === 'all' || x.level === level);

  const livesQ = useQuery({ queryKey: ['clip-lives'], queryFn: () => clipsApi.lives() });
  const lives: number | null = livesLocal !== undefined ? livesLocal : livesQ.data && !livesQ.data.premium ? livesQ.data.left : null;
  const { refetch: refetchLives } = livesQ;
  const refreshLives = useCallback(async () => {
    try { const r = await refetchLives(); if (r.data) setLives(r.data.premium ? null : r.data.left); } catch { /* sessiz */ }
  }, [refetchLives]);

  useEffect(() => {
    if (!songParam || consumedParam.current === songParam || !songsQ.data) return;
    const hit = songsQ.data.find((x) => x.id === songParam);
    consumedParam.current = songParam;
    if (hit) { setPickedSong(hit); setStage('setup'); setError(''); }
  }, [songParam, songsQ.data]);

  const openSong = async (sg: ClipSong) => {
    setPickedSong(sg); setStage('setup'); setError('');
  };
  const start = async () => {
    if (!pickedSong) return;
    setStage('loading'); setError('');
    try { setSong(await clipsApi.song(pickedSong.id)); await refreshLives(); setRunKey((k) => k + 1); setStage('play'); }
    catch { setError(s.genericErr); setStage('setup'); }
  };

  const loseLife = useCallback(async (): Promise<boolean> => {
    if (premium) return false;
    try { const l = await clipsApi.loseLife(1); const left = l.premium ? null : l.left; setLives(left); return left !== null && left <= 0; }
    catch { return false; }
  }, [premium]);

  const save = async (r: FinishArg, exited: boolean) => {
    if (!song) return;
    let out: ClipPlayResult = { xp_gained: 0, multiplier: 1, flawless: false, first_today: true };
    if (model !== 3 && r.total > 0) {
      try { out = await clipsApi.savePlay({ song_id: song.id, model, difficulty: diff, good: r.good, total: r.total }); } catch { /* sonuç yine gösterilir */ }
      qc.invalidateQueries({ queryKey: ['xp'] }); qc.invalidateQueries({ queryKey: ['stats-summary'] });
    }
    setResult({ ...out, good: r.good, total: r.total });
    setStage(exited ? 'exited' : 'result');
  };

  const ctx: Ctx | null = song ? {
    song, diff, model, s, premium, lives, loseLife,
    lifeOut: (resume, stats, arg) => { setLastArg(arg); setLifeOut({ resume, stats }); },
    finish: (r) => void save(r, false),
    exit: (r) => void save(r, true),
  } : null;

  const modeLabel = (m: ClipModel) => ({ 1: [s.m1, s.m1d], 2: [s.m2, s.m2d], 3: [s.m3, s.m3d], 4: [s.m4, s.m4d], 5: [s.m5, s.m5d], 6: [s.m6, s.m6d] } as Record<number, [string, string]>)[m];
  const diffLabel = (d: ClipDifficulty) => ({ basic: [s.d_basic, s.dd_basic], normal: [s.d_normal, s.dd_normal], advance: [s.d_advance, s.dd_advance], extreme: [s.d_extreme, s.dd_extreme], pro: [s.d_pro, s.dd_pro] } as Record<string, [string, string]>)[d];

  return (
    <div className="mx-auto max-w-xl p-4 md:p-6 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900 dark:text-white flex items-center gap-2"><Music2 className="text-[#378ADD]" size={24} />{s.title}</h1>
          <p className="text-sm text-gray-500">{s.sub}</p>
        </div>
        <span className="flex items-center gap-1 rounded-full bg-rose-50 dark:bg-rose-950 px-3 py-1 text-sm font-extrabold text-rose-600">
          <Heart size={14} />{premium ? '∞' : lives ?? '–'}
        </span>
      </div>

      {stage === 'songs' ? (
        songsQ.isLoading ? <Loader2 className="animate-spin mx-auto" /> :
        (songsQ.data ?? []).length === 0 ? (
          <div className={`${CARD} p-5 text-center`}><span className="inline-block rounded-full bg-amber-100 px-3 py-0.5 text-xs font-extrabold text-amber-700 mb-2">{s.soonBadge}</span><p className="text-sm text-gray-600 dark:text-slate-300">{s.soonMsg}</p></div>
        ) : (
          <>
            <div className="flex flex-wrap gap-2">
              {(['all', ...LEVELS] as const).map((l) => (
                <button key={l} onClick={() => setLevel(l)} className={`rounded-full px-3 py-1 text-xs font-extrabold ${level === l ? 'bg-[#378ADD] text-white' : 'bg-gray-100 dark:bg-slate-800 text-gray-700 dark:text-slate-200'}`}>{l === 'all' ? s.allLevels : l}</button>
              ))}
            </div>
            <p className="text-sm font-bold text-gray-700 dark:text-slate-200">{s.pickSong}</p>
            <div className="space-y-2">
              {shown.map((sg) => (
                <button key={sg.id} onClick={() => void openSong(sg)} className={`${CARD} w-full flex items-center gap-3 px-4 py-3 text-left hover:border-[#378ADD]`}>
                  <span className="rounded-lg bg-[#E6F1FB] px-2.5 py-1 text-sm font-extrabold text-[#378ADD]">{sg.level}</span>
                  <span className="flex-1 font-semibold text-gray-800 dark:text-slate-100">{sg.title}</span>
                  {sg.is_published === false ? <span className="text-[11px] font-bold text-amber-600">{s.adminTest}</span> : null}
                </button>
              ))}
            </div>
            <p className="text-[11px] text-gray-400 text-center">{s.ageNote}</p>
          </>
        )
      ) : null}

      {stage === 'setup' && pickedSong ? (
        <div className="space-y-4">
          <div className={`${CARD} p-4`}>
            <p className="text-xs text-gray-500">{s.songLevelLbl}: <b>{pickedSong.level}</b></p>
            <p className="text-lg font-extrabold text-gray-900 dark:text-white">{pickedSong.title}</p>
            <button className="text-xs font-bold text-[#378ADD] mt-1" onClick={() => setStage('songs')}>{s.changeSong}</button>
          </div>
          <div>
            <p className="text-sm font-bold mb-1.5 text-gray-700 dark:text-slate-200">{s.gameDiffLbl}</p>
            <div className="flex flex-wrap gap-2">
              {DIFF_KEYS.map((d) => (
                <button key={d} onClick={() => setDiff(d)} className={`rounded-full px-3 py-1.5 text-sm font-extrabold ${diff === d ? 'bg-[#378ADD] text-white' : 'bg-gray-100 dark:bg-slate-800 text-gray-700 dark:text-slate-200'}`}>{diffLabel(d)[0]} · X{DIFFS[d].mult}</button>
              ))}
            </div>
            <p className="text-xs text-gray-500 mt-1.5">{diffLabel(diff)[1]} · {s.multLbl} X{DIFFS[diff].mult}</p>
          </div>
          <div className="space-y-2">
            <p className="text-sm font-bold text-gray-700 dark:text-slate-200">{s.pickMode}</p>
            {MODELS.map((m) => (
              <button key={m} onClick={() => setModel(m)} className={`${CARD} w-full text-left px-4 py-3 ${model === m ? 'border-[#378ADD] ring-2 ring-[#378ADD]/30' : ''}`}>
                <p className="text-sm font-extrabold text-gray-900 dark:text-white">{m}. {modeLabel(m)[0]}</p>
                <p className="text-xs text-gray-500 mt-0.5">{modeLabel(m)[1]}</p>
              </button>
            ))}
          </div>
          {error ? <p className="text-sm text-red-500">{error}</p> : null}
          <button className={`${BTN_PRIMARY} w-full`} onClick={() => void start()}>{s.start}</button>
        </div>
      ) : null}

      {stage === 'loading' ? <Loader2 className="animate-spin mx-auto" /> : null}

      {stage === 'play' && ctx ? (
        <div className="space-y-3" key={runKey}>
          {lifeOut ? (
            <LifeOut songId={ctx.song.id} stats={lifeOut.stats} s={s}
              onGranted={() => { const r = lifeOut.resume; setLifeOut(null); void refreshLives().then(r); }}
              onExit={() => { setLifeOut(null); ctx.exit(lastArg); }} />
          ) : null}
          <div style={lifeOut ? { display: 'none' } : undefined}>
            {model === 1 ? <StopPlay ctx={ctx} flow={false} /> : model === 2 ? <StopPlay ctx={ctx} flow /> : model === 3 ? <KaraokePlay ctx={ctx} />
              : model === 4 ? <OrderPlay ctx={ctx} /> : model === 5 ? <PairsPlay ctx={ctx} /> : <DictPlay ctx={ctx} />}
          </div>
        </div>
      ) : null}

      {(stage === 'result' || stage === 'exited') && result ? (
        <div className={`${CARD} p-6 text-center space-y-3`}>
          <h2 className="text-2xl font-extrabold text-gray-900 dark:text-white">{stage === 'exited' ? s.exitedTitle : s.resultTitle}</h2>
          {model !== 3 ? (
            <>
              <p className="text-gray-700 dark:text-slate-200">{fmt(s.correctOf, { good: result.good, total: result.total })}</p>
              <p className="text-sm text-gray-600 dark:text-slate-300">
                {result.flawless && result.multiplier > 1 ? fmt(s.flawlessMult, { mult: result.multiplier }) : s.noMultNote}
                {' '}<b>{result.xp_gained} {s.xpEarned}</b>
                {result.xp_gained === 0 && !result.first_today ? <span className="block text-xs text-gray-400 mt-1">{s.practiceNote}</span> : null}
              </p>
            </>
          ) : <p className="text-gray-600">{s.karaokeDone}</p>}
          <div className="flex justify-center gap-2">
            <button className={BTN_PRIMARY} onClick={() => void start()}>{s.playAgain}</button>
            <button className={BTN_GHOST} onClick={() => setStage('songs')}>{s.otherSong}</button>
          </div>
        </div>
      ) : null}
    </div>
  );
}

