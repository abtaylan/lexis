// src/app/(app)/clip.tsx — "Lexis Clip" / Müzikle Öğren, mobil sürümü (Aralık 2026).
// Web karşılığı: web/src/app/(app)/clip/page.tsx (AYNI akış ve kurallar). Tasarım: content/muzikle-ogrenme/PROJE.md.
// Akış: şarkı listesi (seviye filtresi) -> kurulum (oyun zorluğu + 6 mod) -> oyun -> sonuç.
// İki bağımsız eksen: ŞARKI SEVİYESİ (A1-C2) ve OYUN ZORLUĞU (basic..pro, çarpan X2..X10).
// Canlar bitince: 1. devam ödüllü reklam, sonrakiler artan XP (25, 50, 75...); XP yetmezse şarkıdan çıkılır.
// Geri butonu standardı: BackBar (altta, mavi, önceki ekrana). expo-audio STATİK import EDİLMEZ (lib/questSounds.ts notu).
import { useOfflineAudioUri } from '@/lib/offline/media';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Heart, Music2 } from 'lucide-react-native';
import { useLocale } from '@/i18n';
import { useAuth } from '@/store/auth';
import { useThemeColors } from '@/hooks/useThemeColors';
import { radius, spacing, mixHex } from '@/constants/theme';
import { useIsKidMode } from '@/store/kidMode';
import { useKidTint } from '@/store/kidTint';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { Card } from '@/components/ui/Card';
import { BackBar } from '@/components/lexo/BackBar';
import { isRewardedAvailable, showRewardedAd } from '@/lib/adsManager';
import { clipsApi, type ClipContinueOffer, type ClipPlayResult, type ClipSong, type ClipSongDetail } from '@/api/clips';
import {
  ANSWER_WINDOW_SEC, DIFFS, DIFF_KEYS, LEVELS, MODELS, buildQs, dictHint, dictJudge, dictationSet, karaokeMasked, lineTokens, norm,
  orderLabel, orderingSet, pairsSet, shuffle, songBounds,
  type ClipDifficulty, type ClipModel, type ELine, type EWord, type Q, type SongLevel,
} from '@/lib/clipEngine';
import { clipT, fmt, type ClipStrings } from '@/i18n/clipStrings';
import { kidPremT } from '@/lib/kidPremiumStrings';

type Stage = 'songs' | 'setup' | 'loading' | 'play' | 'result' | 'exited';
type FinishArg = { good: number; total: number };
// Çocuk modunda şarkı kartının rengi (kidTint) bu iki rengi ve diğer mavileri belirler; Clip() her render'da günceller.
let STAGE_BG = '#1d3d8c';
let PRIMARY = '#378ADD';
let ACCENT_BTN = '#2563eb';
let SOFT_BADGE = '#E6F1FB';

// ───────────────────────── ses (expo-audio, isteğe bağlı yükleme) ─────────────────────────
type AudioPlayerLike = {
  playing: boolean; currentTime: number; duration: number;
  play: () => void; pause: () => void; seekTo: (s: number) => void | Promise<void>;
  setPlaybackRate?: (r: number) => void; remove?: () => void; release?: () => void;
};
type ExpoAudioModule = {
  createAudioPlayer: (source: { uri: string }) => AudioPlayerLike;
  setAudioModeAsync?: (m: { playsInSilentMode?: boolean }) => Promise<void>;
};
let expoAudio: ExpoAudioModule | null = null;
try { expoAudio = require('expo-audio'); } catch { expoAudio = null; }

interface AudioCtl {
  play: (from?: number) => void; seek: (t: number) => void; pause: () => void; time: () => number; ended: () => boolean;
  setRate: (r: number) => void; range: (start: number, end: number, rate: number) => void; stop: () => void;
}
function useAudio(remoteUrl: string): AudioCtl {
  const url = useOfflineAudioUri(remoteUrl); // indirilmişse cihazdaki kopya (çevrimdışı mod)
  const pl = useRef<AudioPlayerLike | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    if (!expoAudio) return;
    let p: AudioPlayerLike | null = null;
    try {
      void expoAudio.setAudioModeAsync?.({ playsInSilentMode: true }).catch(() => {});
      p = expoAudio.createAudioPlayer({ uri: url });
      pl.current = p;
    } catch { pl.current = null; }
    return () => {
      if (timer.current) clearTimeout(timer.current);
      try { p?.pause(); } catch { /* yoksay */ }
      try { (p?.remove ?? p?.release)?.call(p); } catch { /* yoksay */ }
      pl.current = null;
    };
  }, [url]);
  return useMemo<AudioCtl>(() => ({
    play: (from) => {
      const p = pl.current; if (!p) return;
      try { if (from !== undefined) void p.seekTo(from); p.play(); } catch { /* yoksay */ }
    },
    seek: (t) => { try { void pl.current?.seekTo(t); } catch { /* yoksay */ } },
    pause: () => { try { pl.current?.pause(); } catch { /* yoksay */ } },
    time: () => { try { return pl.current?.currentTime ?? 0; } catch { return 0; } },
    ended: () => { try { const p = pl.current; return !!p && !p.playing && p.duration > 0 && p.currentTime >= p.duration - 0.3; } catch { return false; } },
    setRate: (r) => { try { pl.current?.setPlaybackRate?.(r); } catch { /* yoksay */ } },
    range: (start, end, rate) => {
      const p = pl.current; if (!p) return;
      if (timer.current) clearTimeout(timer.current);
      try { p.setPlaybackRate?.(rate); void p.seekTo(Math.max(0, start - 0.1)); p.play(); } catch { /* yoksay */ }
      timer.current = setTimeout(() => { try { p.pause(); } catch { /* yoksay */ } }, ((end - start + 0.25) * 1000) / rate);
    },
    stop: () => { if (timer.current) clearTimeout(timer.current); try { pl.current?.pause(); } catch { /* yoksay */ } },
  }), []);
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

// ───────────────────────── oyun bağlamı ─────────────────────────
interface Ctx {
  song: ClipSongDetail; diff: ClipDifficulty; model: ClipModel; s: ClipStrings; premium: boolean;
  lives: number | null;
  loseLife: () => Promise<boolean>;
  lifeOut: (resume: () => void, stats: string, arg: FinishArg) => void;
  finish: (r: FinishArg) => void;
  exit: (r: FinishArg) => void;
}

// ───────────────────────── küçük bileşenler ─────────────────────────
function Btn({ label, onPress, disabled, ghost, small }: { label: string; onPress: () => void; disabled?: boolean; ghost?: boolean; small?: boolean }) {
  const c = useThemeColors();
  return (
    <Pressable onPress={onPress} disabled={disabled} accessibilityRole="button"
      style={{ opacity: disabled ? 0.5 : 1, borderRadius: radius.lg, paddingVertical: small ? 8 : 12, paddingHorizontal: small ? 14 : 20, alignItems: 'center', backgroundColor: ghost ? 'transparent' : PRIMARY, borderWidth: ghost ? 2 : 0, borderColor: ghost ? c.border : PRIMARY }}>
      <Text style={{ color: ghost ? c.text : '#fff', fontWeight: '800', fontSize: small ? 13 : 15 }}>{label}</Text>
    </Pressable>
  );
}
function GhostLight({ label, onPress, disabled }: { label: string; onPress: () => void; disabled?: boolean }) {
  return (
    <Pressable onPress={onPress} disabled={disabled} style={{ opacity: disabled ? 0.5 : 1, borderRadius: radius.lg, paddingVertical: 10, paddingHorizontal: 16, borderWidth: 2, borderColor: 'rgba(255,255,255,0.4)', alignItems: 'center' }}>
      <Text style={{ color: '#fff', fontWeight: '800', fontSize: 14 }}>{label}</Text>
    </Pressable>
  );
}
function StageBox({ children }: { children: React.ReactNode }) {
  return <View style={{ backgroundColor: STAGE_BG, borderRadius: radius.lg, padding: spacing.md, gap: spacing.sm }}>{children}</View>;
}
function Pips({ total, marks }: { total: number; marks: ('ok' | 'bad' | null)[] }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
      <View style={{ flex: 1, flexDirection: 'row', gap: 4 }}>
        {Array.from({ length: total }, (_, i) => (
          <View key={i} style={{ flex: 1, height: 8, borderRadius: 4, backgroundColor: marks[i] === 'ok' ? '#34d399' : marks[i] === 'bad' ? '#fb7185' : 'rgba(255,255,255,0.3)' }} />
        ))}
      </View>
      <Text style={{ color: '#fff', fontSize: 12, fontWeight: '800' }}>{marks.filter(Boolean).length}/{total}</Text>
    </View>
  );
}
function OptBtn({ label, state, onPress, disabled }: { label: string; state?: 'right' | 'wrong'; onPress: () => void; disabled?: boolean }) {
  const bg = state === 'right' ? '#6ee7b7' : state === 'wrong' ? '#fda4af' : '#fff';
  return (
    <Pressable onPress={onPress} disabled={disabled} style={{ width: '48.5%', backgroundColor: bg, borderRadius: radius.md, paddingVertical: 12, paddingHorizontal: 6, alignItems: 'center' }}>
      <Text style={{ color: '#12306e', fontWeight: '800', fontSize: 16, textAlign: 'center' }}>{label}</Text>
    </Pressable>
  );
}

// ───────────────────────── sözler ─────────────────────────
type TokState = 'blank' | 'ok' | 'bad' | 'mask' | 'normal';
function Lyrics({ song, t, tokState, onTap, showTr }: {
  song: ClipSongDetail; t: number;
  tokState: (line: number, k: number) => TokState; onTap?: (text: string) => void; showTr: boolean;
}) {
  const lyr = song.lyrics;
  const box = useRef<ScrollView | null>(null);
  const ys = useRef<Record<number, { y: number; h: number }>>({});
  const [boxH, setBoxH] = useState(230);
  const cur = useMemo(() => {
    let c = -1;
    lyr.lines.forEach((ln, i) => { if (t >= ln.start - 0.2 && t < ln.end + 0.3) c = i; });
    return c;
  }, [lyr.lines, t]);
  useEffect(() => {
    const p = ys.current[cur]; if (!p) return;
    box.current?.scrollTo({ y: Math.max(0, p.y - boxH / 2 + p.h / 2), animated: true });
  }, [cur, boxH]);
  return (
    <ScrollView ref={box} onLayout={(e) => setBoxH(e.nativeEvent.layout.height)} style={{ height: 230, backgroundColor: 'rgba(0,0,0,0.22)', borderRadius: radius.md }}
      contentContainerStyle={{ paddingVertical: 80, paddingHorizontal: 12 }} nestedScrollEnabled>
      {lyr.lines.map((ln, i) => (
        <View key={ln.i} onLayout={(e) => { ys.current[i] = { y: e.nativeEvent.layout.y, h: e.nativeEvent.layout.height }; }} style={{ paddingVertical: 6, opacity: i === cur ? 1 : 0.45 }}>
          <Text style={{ textAlign: 'center', fontSize: 18, fontWeight: '700', color: '#fff', lineHeight: 26 }}>
            {lineTokens(lyr, ln).map((tk, idx) => {
              if (tk.k === null) return <Text key={idx}>{idx > 0 ? ' ' : ''}{tk.text}</Text>;
              const st = tokState(ln.i, tk.k);
              const sung = tk.w && t >= tk.w.start && t < tk.w.end;
              const done = tk.w && t >= tk.w.end;
              let color = sung ? '#fde047' : done ? '#fff' : 'rgba(255,255,255,0.9)';
              let txt = tk.text; let deco: 'none' | 'underline' | 'line-through' = 'none';
              if (st === 'blank') { color = '#fde047'; txt = tk.text.replace(/[\p{L}\p{N}]/gu, '_'); deco = 'underline'; }
              else if (st === 'ok') color = '#6ee7b7';
              else if (st === 'bad') { color = '#fda4af'; deco = 'line-through'; }
              else if (st === 'mask') { color = 'rgba(255,255,255,0.4)'; txt = '•••'; }
              return (
                <Text key={idx}>
                  {idx > 0 ? ' ' : ''}
                  <Text onPress={onTap ? () => onTap(tk.text) : undefined} style={{ color, textDecorationLine: deco }}>{txt}</Text>
                </Text>
              );
            })}
          </Text>
          {showTr && ln.tr ? <Text style={{ textAlign: 'center', fontSize: 12, color: 'rgba(255,255,255,0.8)', marginTop: 2 }}>{ln.tr}</Text> : null}
        </View>
      ))}
    </ScrollView>
  );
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
    <StageBox>
      <Pips total={qs.length} marks={marks} />
      <Lyrics song={song} t={t} tokState={tokState} showTr={cfg.showTr} />
      <View style={{ minHeight: 120, marginTop: spacing.sm }}>
        {!started ? (
          <View style={{ alignItems: 'center', paddingTop: 12 }}><Btn label={`▶ ${s.start}`} onPress={startGate} /></View>
        ) : cur ? (
          <View style={{ gap: 6 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <Text style={{ color: '#fff', fontSize: 12, fontWeight: '700', flex: 1 }}>{msg}</Text>
              {flow && cur.picked === undefined ? <Text style={{ color: '#fff', fontSize: 12, fontWeight: '700' }}>{secs} {s.secLeft}</Text> : null}
            </View>
            {flow ? <View style={{ height: 6, borderRadius: 3, backgroundColor: 'rgba(255,255,255,0.3)', overflow: 'hidden' }}><View style={{ height: 6, width: `${(secs / ANSWER_WINDOW_SEC) * 100}%`, backgroundColor: '#fb923c' }} /></View> : null}
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'space-between' }}>
              {cur.opts.map((o) => {
                const right = cur.picked !== undefined && norm(o) === norm(cur.q.answer);
                const wrong = cur.picked !== undefined && o === cur.picked && !cur.ok;
                return <OptBtn key={o} label={o} state={right ? 'right' : wrong ? 'wrong' : undefined} disabled={cur.picked !== undefined} onPress={() => answer(cur.q, o)} />;
              })}
            </View>
          </View>
        ) : <Text style={{ color: '#fff', textAlign: 'center', fontSize: 13 }}>{msg}</Text>}
      </View>
    </StageBox>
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
  const wordAt = (line: number, k: number): EWord | null => song.lyrics.words.filter((w) => w.line === line)[k] ?? null;
  const tokState = (line: number, k: number): TokState => {
    if (cfg.hide) return rev.has(`${line}:${k}`) ? 'normal' : 'mask';
    if (!karaokeMasked(diff, line, k)) return 'normal';
    if (rev.has(`${line}:${k}`)) return 'normal';
    const w = wordAt(line, k);
    if (!cfg.kperm && w && t >= w.end) return 'normal';
    return 'mask';
  };
  const onTap = (text: string) => {
    const nk = norm(text); const g = song.lyrics.glossary[nk];
    setCard(`${text.replace(/[,.!?]/g, '')} = ${g ?? s.noGloss}`);
    song.lyrics.lines.forEach((ln) => lineTokens(song.lyrics, ln).forEach((tk) => {
      if (tk.k !== null && norm(tk.text) === nk) setRev((r) => new Set(r).add(`${ln.i}:${tk.k}`));
    }));
  };
  return (
    <StageBox>
      <Lyrics song={song} t={t} tokState={tokState} onTap={onTap} showTr={cfg.showTr} />
      <View style={{ backgroundColor: 'rgba(0,0,0,0.3)', borderRadius: radius.md, padding: 10, minHeight: 44 }}>
        <Text style={{ color: '#fff', fontSize: 14 }}>{card || s.tapWordHint}</Text>
      </View>
      <View style={{ alignItems: 'center', marginTop: 6 }}>
        {!started ? <Btn label={`▶ ${s.start}`} onPress={() => { setStarted(true); audio.setRate(cfg.speed); audio.play(Math.max(0, firstStart - 3)); }} />
          : done ? <Btn label={s.finishLbl} onPress={() => ctx.finish({ good: 0, total: 0 })} /> : null}
      </View>
    </StageBox>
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
    <StageBox>
      <Text style={{ color: '#fff', fontSize: 12 }}>{s.sortInfo}</Text>
      {mixed.map((ln) => (
        <View key={ln.i} style={{ flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: 'rgba(255,255,255,0.95)', borderRadius: radius.md, padding: 8, opacity: chosen.includes(ln) ? 0.3 : 1 }}>
          <Pressable onPress={() => audio.range(ln.start, ln.end, rate)} style={{ backgroundColor: ACCENT_BTN, borderRadius: 8, paddingHorizontal: 10, paddingVertical: 6 }}><Text style={{ color: '#fff' }}>▶</Text></Pressable>
          <Pressable style={{ flex: 1 }} disabled={checked || chosen.includes(ln)} onPress={() => setChosen((c) => [...c, ln])}>
            <Text style={{ color: '#12306e', fontWeight: '700' }}>{orderLabel(diff, ln, tag.get(ln) ?? 0)}</Text>
          </Pressable>
        </View>
      ))}
      <Text style={{ color: '#fff', fontWeight: '800', marginTop: 6 }}>{s.yourOrder}</Text>
      {chosen.map((ln, i) => (
        <Pressable key={ln.i} disabled={checked} onPress={() => setChosen((c) => c.filter((x) => x !== ln))}
          style={{ backgroundColor: checked ? (ln === win[i] ? '#a7f3d0' : '#fecdd3') : 'rgba(255,255,255,0.95)', borderRadius: radius.md, padding: 10 }}>
          <Text style={{ color: '#12306e', fontWeight: '700' }}>{i + 1}. {checked ? ln.text : orderLabel(diff, ln, tag.get(ln) ?? 0)}</Text>
        </Pressable>
      ))}
      <Text style={{ color: '#fff', fontSize: 13, minHeight: 18 }}>{info}</Text>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <Btn small label={s.check} disabled={checked} onPress={() => void check()} />
        <GhostLight label={s.reset} disabled={checked} onPress={() => { setChosen([]); setInfo(''); }} />
      </View>
    </StageBox>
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
  const bg = (k: string, sel: string | null) => (matched.includes(k) ? '#6ee7b7' : bad.includes(k) ? '#fda4af' : sel === k ? '#fde047' : '#fff');
  return (
    <StageBox>
      <Text style={{ color: '#fff', fontSize: 12 }}>{s.pairsInfo}{cfg.hide ? ' 🔊' : ''}</Text>
      {cfg.timer > 0 ? <Text style={{ color: '#fff', fontWeight: '700' }}>{s.timeLbl}: {sec} {s.secLeft}</Text> : null}
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <View style={{ flex: 1, gap: 8 }}>
          {L.map((k, i) => (
            <Pressable key={'L' + k} disabled={matched.includes(k)} style={{ backgroundColor: bg(k, selL), opacity: matched.includes(k) ? 0.6 : 1, borderRadius: radius.md, paddingVertical: 12, alignItems: 'center' }}
              onPress={() => { setSelL(k); evaluate(k, selR); if (cfg.hide) { const w = word(k); if (w) audio.range(w.start, w.end, 1); } }}>
              <Text style={{ color: '#12306e', fontWeight: '800', fontSize: 15 }}>{cfg.hide ? `🔊 ${i + 1}` : k}</Text>
            </Pressable>
          ))}
        </View>
        <View style={{ flex: 1, gap: 8 }}>
          {R.map((k) => (
            <Pressable key={'R' + k} disabled={matched.includes(k)} style={{ backgroundColor: bg(k, selR), opacity: matched.includes(k) ? 0.6 : 1, borderRadius: radius.md, paddingVertical: 12, alignItems: 'center' }}
              onPress={() => { setSelR(k); evaluate(selL, k); }}>
              <Text style={{ color: '#12306e', fontWeight: '800', fontSize: 15 }}>{song.lyrics.glossary[k] ?? k}</Text>
            </Pressable>
          ))}
        </View>
      </View>
    </StageBox>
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
    <StageBox>
      <Text style={{ color: '#fff', fontSize: 12 }}>{s.dictInfo}</Text>
      <Text style={{ color: '#fff', fontSize: 16, fontWeight: '800' }}>{idx + 1} / {qs.length}</Text>
      <Text style={{ color: '#fff', fontSize: 14, opacity: 0.9, minHeight: 20 }}>{dictHint(diff, ln, s.wordsLbl)}</Text>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <Btn small label={`▶ ${s.listen}`} onPress={() => play(false)} />
        {cfg.slowOk ? <GhostLight label={`▶ ${s.slow}`} onPress={() => play(true)} /> : null}
      </View>
      {cfg.listens ? <Text style={{ color: '#fff', fontSize: 12 }}>{s.listensLeft}: {Math.max(0, cfg.listens - listens)}/{cfg.listens}</Text> : null}
      <TextInput value={input} onChangeText={setInput} placeholder={s.typeHere} editable={!judged} autoCapitalize="none" autoCorrect={false}
        style={{ backgroundColor: '#fff', color: '#12306e', borderRadius: radius.md, paddingHorizontal: 12, paddingVertical: 10, fontSize: 16 }} />
      {judged ? (
        <View style={{ gap: 6 }}>
          <Text>{judged.parts.map((p, i) => <Text key={i} style={{ fontWeight: '800', color: p.ok ? '#6ee7b7' : '#fda4af' }}>{p.w} </Text>)}</Text>
          <Text style={{ color: '#fff', fontSize: 13 }}>{judged.ok} / {judged.total} {s.ofWords}</Text>
          <Btn small label={idx + 1 >= qs.length && !dead ? s.finishLbl : s.nextLbl} onPress={next} />
        </View>
      ) : <Btn small label={s.check} disabled={!input.trim()} onPress={() => void check()} />}
    </StageBox>
  );
}

// ───────────────────────── can bitti: devam teklifi ─────────────────────────
function LifeOut({ songId, stats, s, onGranted, onExit, kid }: { songId: string; stats: string; s: ClipStrings; onGranted: () => void; onExit: () => void; kid?: boolean }) {
  const kp = kidPremT(useLocale().locale);
  const [offer, setOffer] = useState<ClipContinueOffer | null>(null);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [adLeft, setAdLeft] = useState<number | null>(null);
  useEffect(() => { clipsApi.continueOffer(songId).then(setOffer).catch(() => setErr(s.genericErr)); }, [songId, s.genericErr]);
  const grant = async (ad: boolean) => {
    try { await clipsApi.continueSong(songId, ad); onGranted(); } catch { setErr(s.genericErr); setAdLeft(null); setBusy(false); }
  };
  const watchAd = async () => {
    if (busy) return;
    setBusy(true); setErr('');
    if (isRewardedAvailable()) {
      let watched = false;
      try { watched = await showRewardedAd(); } catch { watched = false; }
      if (watched) { await grant(true); } else { setBusy(false); setErr(s.genericErr); }
      return;
    }
    // Reklam yüklenmediyse 5 sn'lik bekleme (yer tutucu); reklam hazır olunca yukarıdaki yol kullanılır.
    let n = 5; setAdLeft(n);
    const id = setInterval(() => { n -= 1; setAdLeft(n); if (n <= 0) { clearInterval(id); void grant(true); } }, 1000);
  };
  return (
    <View style={{ backgroundColor: '#0f172a', borderRadius: radius.lg, padding: spacing.lg, alignItems: 'center', gap: spacing.sm }}>
      <Text style={{ color: '#fff', fontSize: 20, fontWeight: '800' }}>{s.lifeOutTitle}</Text>
      {stats ? <Text style={{ color: 'rgba(255,255,255,0.8)', fontSize: 13 }}>{stats}</Text> : null}
      {!offer && !err ? <ActivityIndicator color="#fff" /> : null}
      {adLeft !== null ? (<><Text style={{ color: '#fff', fontSize: 13 }}>{s.adWait}</Text><Text style={{ color: '#fff', fontSize: 32, fontWeight: '800' }}>{adLeft}</Text></>) : null}
      {offer && adLeft === null ? (offer.method === 'ad' && kid ? (
        // Çocuk modunda reklam yok: yer tutucu bekleme ile bedava can VERİLMEZ; hak ana hesabın premium durumuna bağlı.
        <Text style={{ color: '#fff', fontSize: 14, textAlign: 'center' }}>{kp.lifeOut}</Text>
      ) : offer.method === 'ad' ? (
        <>
          <Text style={{ color: '#fff', fontSize: 14, textAlign: 'center' }}>{s.lifeOutAd}</Text>
          <Btn label={`▶ ${s.lifeOutAdBtn}`} disabled={busy} onPress={() => void watchAd()} />
        </>
      ) : offer.allowed ? (
        <>
          <Text style={{ color: '#fff', fontSize: 14, textAlign: 'center' }}>{fmt(s.lifeOutXp, { cost: offer.cost, bal: offer.balance })}</Text>
          <Btn label={fmt(s.lifeOutXpBtn, { cost: offer.cost })} disabled={busy} onPress={() => { setBusy(true); void grant(false); }} />
        </>
      ) : <Text style={{ color: '#fff', fontSize: 14, textAlign: 'center' }}>{fmt(s.lifeOutNoXp, { cost: offer.cost, bal: offer.balance })}</Text>) : null}
      {err ? <Text style={{ color: '#fda4af', fontSize: 13 }}>{err}</Text> : null}
      {adLeft === null ? <GhostLight label={s.exitSong} onPress={onExit} /> : null}
    </View>
  );
}

// ───────────────────────── ana ekran ─────────────────────────
export default function ClipScreen() {
  const { locale } = useLocale();
  const s = clipT(locale);
  const c = useThemeColors();
  const kidMode = useIsKidMode();
  const kidTint = useKidTint();
  if (kidMode && kidTint) { STAGE_BG = mixHex(kidTint, '#0A1240', 0.45); PRIMARY = mixHex(kidTint, '#FFFFFF', 0.05); ACCENT_BTN = mixHex(kidTint, '#0A1240', 0.2); SOFT_BADGE = mixHex(kidTint, '#FFFFFF', 0.82); }
  else { STAGE_BG = '#1d3d8c'; PRIMARY = '#378ADD'; ACCENT_BTN = '#2563eb'; SOFT_BADGE = '#E6F1FB'; }
  const router = useRouter();
  const { song: songParam } = useLocalSearchParams<{ song?: string }>();
  const consumedParam = useRef<string | null>(null);
  const { user } = useAuth();
  const qc = useQueryClient();
  const lang = user?.learning_lang ?? 'en';
  const premium = !!user?.is_premium;
  const admin = !!user?.is_admin;

  const [stage, setStage] = useState<Stage>('songs');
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

  const songsQ = useQuery({ queryKey: ['clip-songs', lang, admin], queryFn: () => clipsApi.songs(lang, undefined, admin) });
  useEffect(() => {
    if (!songParam || consumedParam.current === songParam || !songsQ.data) return;
    const hit = songsQ.data.find((x) => x.id === songParam);
    if (hit) {
      consumedParam.current = songParam;
      setPickedSong(hit);
      setStage('setup');
    }
  }, [songParam, songsQ.data]);
  const shown = (songsQ.data ?? []).filter((x) => level === 'all' || x.level === level);

  const livesQ = useQuery({ queryKey: ['clip-lives'], queryFn: () => clipsApi.lives() });
  const lives: number | null = livesLocal !== undefined ? livesLocal : livesQ.data && !livesQ.data.premium ? livesQ.data.left : null;
  const { refetch: refetchLives } = livesQ;
  const refreshLives = useCallback(async () => {
    try { const r = await refetchLives(); if (r.data) setLives(r.data.premium ? null : r.data.left); } catch { /* sessiz */ }
  }, [refetchLives]);

  const start = async () => {
    if (!pickedSong) return;
    setStage('loading'); setError('');
    try { setSong(await clipsApi.song(pickedSong.id)); await refreshLives(); setRunKey((k) => k + 1); setLifeOut(null); setStage('play'); }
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
  const chip = (on: boolean) => ({ paddingVertical: 6, paddingHorizontal: 12, borderRadius: 999, backgroundColor: on ? PRIMARY : c.surface, borderWidth: 1.5, borderColor: on ? PRIMARY : c.border });

  // Alttaki mavi geri çubuğu: şarkı listesinde oyunlara, diğer aşamalarda şarkı listesine döner.
  const onBack = () => {
    if (stage === 'songs') { router.navigate((songParam || kidMode ? '/(app)/kids-songs' : '/(app)/game') as never); return; }
    setLifeOut(null);
    if (kidMode) { router.navigate('/(app)/kids-songs' as never); return; } // çocuk modunda yetişkin şarkı listesine ASLA düşme
    setStage('songs');
  };
  const toSongs = () => (kidMode ? router.navigate('/(app)/kids-songs' as never) : setStage('songs'));

  return (
    <ScreenContainer>
      <View style={{ gap: spacing.md }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <View style={{ flex: 1, paddingRight: 8 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <Music2 size={22} color={PRIMARY} />
              <Text style={{ color: c.text, fontSize: 22, fontWeight: '800' }}>{s.title}</Text>
            </View>
            <Text style={{ color: c.textMuted, fontSize: 13 }}>{s.sub}</Text>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: kidMode ? c.surface : '#ffe4e6', borderRadius: 999, paddingHorizontal: 12, paddingVertical: 5 }}>
            <Heart size={14} color={kidMode ? c.accent : '#e11d48'} />
            <Text style={{ color: kidMode ? c.text : '#e11d48', fontWeight: '800' }}>{premium ? '∞' : lives ?? '–'}</Text>
          </View>
        </View>

        {stage === 'songs' ? (
          songsQ.isLoading || (songParam && consumedParam.current !== songParam) ? <ActivityIndicator color={PRIMARY} /> :
          (songsQ.data ?? []).length === 0 ? (
            <Card style={{ alignItems: 'center', gap: 6 }}>
              <Text style={{ backgroundColor: '#fef3c7', color: '#b45309', fontWeight: '800', fontSize: 12, paddingHorizontal: 10, paddingVertical: 2, borderRadius: 999, overflow: 'hidden' }}>{s.soonBadge}</Text>
              <Text style={{ color: c.textMuted, textAlign: 'center' }}>{s.soonMsg}</Text>
            </Card>
          ) : (
            <>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                {(['all', ...LEVELS] as const).map((l) => (
                  <Pressable key={l} onPress={() => setLevel(l)} style={chip(level === l)}>
                    <Text style={{ color: level === l ? '#fff' : c.text, fontWeight: '800', fontSize: 12 }}>{l === 'all' ? s.allLevels : l}</Text>
                  </Pressable>
                ))}
              </View>
              <Text style={{ color: c.text, fontWeight: '700' }}>{s.pickSong}</Text>
              {shown.map((sg) => (
                <Pressable key={sg.id} onPress={() => { setPickedSong(sg); setStage('setup'); setError(''); }}>
                  <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 12 }}>
                    <Text style={{ backgroundColor: SOFT_BADGE, color: PRIMARY, fontWeight: '800', paddingHorizontal: 10, paddingVertical: 3, borderRadius: 8, overflow: 'hidden' }}>{sg.level}</Text>
                    <Text style={{ flex: 1, color: c.text, fontWeight: '600' }}>{sg.title}</Text>
                    {sg.is_published === false ? <Text style={{ color: '#d97706', fontSize: 11, fontWeight: '700' }}>{s.adminTest}</Text> : null}
                  </Card>
                </Pressable>
              ))}
              <Text style={{ color: c.textMuted, fontSize: 11, textAlign: 'center' }}>{s.ageNote}</Text>
            </>
          )
        ) : null}

        {stage === 'setup' && pickedSong ? (
          <View style={{ gap: spacing.md }}>
            <Card>
              <Text style={{ color: c.textMuted, fontSize: 12 }}>{s.songLevelLbl}: <Text style={{ fontWeight: '800' }}>{pickedSong.level}</Text></Text>
              <Text style={{ color: c.text, fontSize: 18, fontWeight: '800' }}>{pickedSong.title}</Text>
              <Pressable onPress={toSongs}><Text style={{ color: PRIMARY, fontWeight: '700', fontSize: 12, marginTop: 4 }}>{s.changeSong}</Text></Pressable>
            </Card>
            <View>
              <Text style={{ color: c.text, fontWeight: '700', marginBottom: 6 }}>{s.gameDiffLbl}</Text>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                {DIFF_KEYS.map((d) => (
                  <Pressable key={d} onPress={() => setDiff(d)} style={chip(diff === d)}>
                    <Text style={{ color: diff === d ? '#fff' : c.text, fontWeight: '800', fontSize: 13 }}>{diffLabel(d)[0]} · X{DIFFS[d].mult}</Text>
                  </Pressable>
                ))}
              </View>
              <Text style={{ color: c.textMuted, fontSize: 12, marginTop: 6 }}>{diffLabel(diff)[1]} · {s.multLbl} X{DIFFS[diff].mult}</Text>
            </View>
            <View style={{ gap: 8 }}>
              <Text style={{ color: c.text, fontWeight: '700' }}>{s.pickMode}</Text>
              {MODELS.map((m) => (
                <Pressable key={m} onPress={() => setModel(m)}>
                  <Card style={{ paddingVertical: 12, borderColor: model === m ? PRIMARY : c.border, borderWidth: model === m ? 2 : 1 }}>
                    <Text style={{ color: c.text, fontWeight: '800', fontSize: 14 }}>{m}. {modeLabel(m)[0]}</Text>
                    <Text style={{ color: c.textMuted, fontSize: 12, marginTop: 2 }}>{modeLabel(m)[1]}</Text>
                  </Card>
                </Pressable>
              ))}
            </View>
            {error ? <Text style={{ color: '#ef4444' }}>{error}</Text> : null}
            <Btn label={s.start} onPress={() => void start()} />
          </View>
        ) : null}

        {stage === 'loading' ? <ActivityIndicator color={PRIMARY} /> : null}

        {stage === 'play' && ctx ? (
          <View style={{ gap: spacing.md }} key={runKey}>
            {lifeOut ? (
              <LifeOut songId={ctx.song.id} stats={lifeOut.stats} s={s} kid={kidMode}
                onGranted={() => { const r = lifeOut.resume; setLifeOut(null); void refreshLives().then(r); }}
                onExit={() => { setLifeOut(null); ctx.exit(lastArg); }} />
            ) : null}
            <View style={lifeOut ? { display: 'none' } : undefined}>
              {model === 1 ? <StopPlay ctx={ctx} flow={false} /> : model === 2 ? <StopPlay ctx={ctx} flow /> : model === 3 ? <KaraokePlay ctx={ctx} />
                : model === 4 ? <OrderPlay ctx={ctx} /> : model === 5 ? <PairsPlay ctx={ctx} /> : <DictPlay ctx={ctx} />}
            </View>
          </View>
        ) : null}

        {(stage === 'result' || stage === 'exited') && result ? (
          <Card style={{ alignItems: 'center', gap: spacing.sm, padding: spacing.xl }}>
            <Text style={{ color: c.text, fontSize: 22, fontWeight: '800' }}>{stage === 'exited' ? s.exitedTitle : s.resultTitle}</Text>
            {model !== 3 ? (
              <>
                <Text style={{ color: c.text }}>{fmt(s.correctOf, { good: result.good, total: result.total })}</Text>
                <Text style={{ color: c.textMuted, textAlign: 'center', fontSize: 13 }}>
                  {result.flawless && result.multiplier > 1 ? fmt(s.flawlessMult, { mult: result.multiplier }) : s.noMultNote}{' '}
                  <Text style={{ fontWeight: '800', color: c.text }}>{result.xp_gained} {s.xpEarned}</Text>
                </Text>
                {result.xp_gained === 0 && !result.first_today ? <Text style={{ color: c.textMuted, fontSize: 11 }}>{s.practiceNote}</Text> : null}
              </>
            ) : <Text style={{ color: c.textMuted }}>{s.karaokeDone}</Text>}
            <View style={{ flexDirection: 'row', gap: 8, marginTop: 4 }}>
              <Btn small label={s.playAgain} onPress={() => void start()} />
              <Btn small ghost label={s.otherSong} onPress={toSongs} />
            </View>
          </Card>
        ) : null}

        <BackBar fallback={kidMode ? "/(app)/kids-songs" : "/(app)/game"} onPress={onBack} />
      </View>
    </ScreenContainer>
  );
}
