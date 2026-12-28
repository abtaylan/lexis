// src/app/(app)/digital-book-reader.tsx — Dijital Kitap bölüm okuyucusu (4 Aralık 2026).
// Web karşılığı: web/src/app/(app)/digital-book/[series]/[season]/[episode]/page.tsx.
// Özellikler: bölüm açılış kartı, sayfalı okuma (yazı boyutu), cümle senkronlu sesli okuma (hız),
// vurgulu kelimeye dokununca anlam, EN/TR anlatım (Kutsal Yolculuk), bölüm sonu mini quiz,
// cihazda okuma ilerlemesi, sonraki bölüm / bölüm listesi.
// expo-audio STATİK import EDİLMEZ (bkz. lib/questSounds.ts'deki 11 Eylül notu): native modül yoksa
// ses sessizce devre dışı kalır, okuma çalışmaya devam eder.
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { useLocale } from '@/i18n';
import {
  SERIES, bookT, booksApi, getNarrationPref, lang2, levelColors, markRead, readKey, setNarrationPref,
  NARRATIONS, NARRATION_NAMES,
  type BookStrings, type BookWord, type Narration, type QuizQ, type Sentence, type TimelineItem,
} from '@/api/books';
import { useThemeColors } from '@/hooks/useThemeColors';
import { radius, spacing } from '@/constants/theme';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { BackBar } from '@/components/lexo/BackBar';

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

function fmt(t: number): string {
  if (!isFinite(t) || t < 0) return '0:00';
  return `${Math.floor(t / 60)}:${Math.floor(t % 60).toString().padStart(2, '0')}`;
}

const BUDGET = [420, 340, 270] as const;
const FONT = [16, 19, 22] as const;
interface PageBlock { pi: number; sens: { si: number; sen: Sentence }[] }

/** Paragrafları sayfalara böler (karakter bütçesi; yazı boyutuna göre). */
function paginate(paras: Sentence[][], budget: number): PageBlock[][] {
  const pages: PageBlock[][] = [];
  let cur: PageBlock[] = [];
  let used = 0;
  paras.forEach((par, pi) => {
    let block: PageBlock | null = null;
    par.forEach((sen, si) => {
      const len = sen.text.length + 1;
      if (used + len > budget && cur.length > 0) { pages.push(cur); cur = []; used = 0; block = null; }
      if (!block) { block = { pi, sens: [] }; cur.push(block); used += 30; }
      block.sens.push({ si, sen });
      used += len;
    });
  });
  if (cur.length) pages.push(cur);
  return pages;
}

function shuffle<T>(a: T[]): T[] {
  const r = [...a];
  for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; }
  return r;
}

export default function DigitalBookReaderScreen() {
  const { series: sp, season: ssn, episode: epp, bookId: bp } = useLocalSearchParams<{ series: string; season: string; episode: string; bookId: string }>();
  const series = typeof sp === 'string' ? sp : '';
  const seasonNo = Number(ssn);
  const ep = Number(epp);
  const bookId = typeof bp === 'string' ? bp : '';
  // key: bölüm değişince oynatıcı/okuma durumu sıfırlanır.
  return <Reader key={`${series}:${seasonNo}:${ep}`} series={series} seasonNo={seasonNo} ep={ep} bookId={bookId} />;
}

function Reader({ series, seasonNo, ep, bookId }: { series: string; seasonNo: number; ep: number; bookId: string }) {
  const { locale } = useLocale();
  const s = bookT(locale);
  const lg = lang2(locale);
  const c = useThemeColors();
  const meta = SERIES.find((x) => x.slug === series);

  const chapterQ = useQuery({ queryKey: ['book-chapter', bookId, ep], queryFn: () => booksApi.chapter(bookId, ep), enabled: !!bookId });
  const listQ = useQuery({ queryKey: ['book-chapters', bookId], queryFn: () => booksApi.chapters(bookId), enabled: !!bookId });
  const ch = chapterQ.data?.chapter;
  const audioBase = chapterQ.data?.audio_base ?? '';
  const level = ch?.level ?? chapterQ.data?.book.level;
  const maxEp = Math.max(0, ...(listQ.data?.chapters ?? []).map((x) => x.episode));

  const [started, setStarted] = useState(false);
  const [size, setSize] = useState(1);
  const [cur, setCur] = useState(0);
  const [narr, setNarr] = useState<Narration>('en');
  const [wordOpen, setWordOpen] = useState<BookWord | null>(null);
  const [playing, setPlaying] = useState(false);
  const [rate, setRate] = useState(1);
  const [now, setNow] = useState(0);
  const [dur, setDur] = useState(0);
  const [active, setActive] = useState<string | null>(null);
  const playerRef = useRef<AudioPlayerLike | null>(null);
  const [barW, setBarW] = useState(1);

  useEffect(() => { void getNarrationPref().then(setNarr); }, []);

  // Tüm diller her bölümde görünür. Çevirisi olmayan dilde İngilizce metin kalır, "yakında gelecek" notu çıkar.
  const mode: Narration = narr;
  const other = mode !== 'en' && mode !== 'tr';
  const tq = useQuery({ queryKey: ['book-translation', bookId, ep, mode], queryFn: () => booksApi.translation(bookId, ep, mode), enabled: !!bookId && other, retry: false });
  const tl = other ? tq.data ?? null : null;
  const missingText = mode === 'tr' ? !!ch && !ch.paragraphs_tr : other && !tq.isLoading && !tl;
  const view = useMemo(() => {
    if (!ch) return null;
    if (mode === 'tr' && ch.paragraphs_tr) {
      return { title: ch.title_tr ?? ch.title, paragraphs: ch.paragraphs_tr, words: ch.words_tr ?? ch.words, quiz: ch.quiz_tr ?? ch.quiz, timeline: ch.timeline_tr, audio: ch.audio_path_tr, ms: ch.audio_duration_ms_tr };
    }
    if (tl) {
      return { title: tl.title, paragraphs: tl.paragraphs, words: tl.words, quiz: tl.quiz, timeline: tl.timeline, audio: tl.audio_path, ms: tl.audio_duration_ms };
    }
    return { title: ch.title, paragraphs: ch.paragraphs, words: ch.words, quiz: ch.quiz, timeline: ch.timeline, audio: ch.audio_path, ms: ch.audio_duration_ms };
  }, [ch, mode, tl]);

  const sentenceTimes = useMemo<TimelineItem[]>(() => (view?.timeline ?? []).filter((t) => t.kind === 'sentence'), [view]);
  const wordMap = useMemo(() => new Map((view?.words ?? []).map((w) => [w.word.toLowerCase(), w])), [view]);
  const pages = useMemo(() => paginate(view?.paragraphs ?? [], BUDGET[size]), [view, size]);
  const pageOf = useMemo(() => {
    const m = new Map<string, number>();
    pages.forEach((pg, i) => pg.forEach((b) => b.sens.forEach(({ si }) => m.set(`${b.pi}-${si}`, i))));
    return m;
  }, [pages]);
  const curC = Math.min(cur, Math.max(0, pages.length - 1));
  const done = useCallback(() => { void markRead(readKey(series, seasonNo, ep)); }, [series, seasonNo, ep]);

  // ── Ses oynatıcı (bölüm/anlatım dili değişince yeniden kurulur) ──
  const audioUri = view?.audio ? audioBase + view.audio : null;
  useEffect(() => {
    if (!expoAudio || !audioUri) return;
    let p: AudioPlayerLike | null = null;
    try {
      void expoAudio.setAudioModeAsync?.({ playsInSilentMode: true }).catch(() => {});
      p = expoAudio.createAudioPlayer({ uri: audioUri });
      playerRef.current = p;
    } catch { playerRef.current = null; return; }
    let wasPlaying = false;
    const id = setInterval(() => {
      const pl = playerRef.current; if (!pl) return;
      try {
        const t = pl.currentTime || 0;
        setNow(t);
        if (pl.duration && isFinite(pl.duration)) setDur(pl.duration);
        setPlaying(!!pl.playing);
        const hit = sentenceTimes.find((x) => t >= x.start && t < x.end);
        setActive(hit ? `${hit.p}-${hit.s}` : null);
        if (hit) {
          const pg = pageOf.get(`${hit.p}-${hit.s}`);
          if (pg !== undefined) setCur((prev) => (prev === pg ? prev : pg));
        }
        if (wasPlaying && !pl.playing && pl.duration && t >= pl.duration - 0.4) done();
        wasPlaying = !!pl.playing;
      } catch { /* oynatıcı serbest bırakılmış olabilir */ }
    }, 250);
    return () => {
      clearInterval(id);
      try { p?.pause(); } catch { /* yoksay */ }
      try { if (p?.remove) p.remove(); else p?.release?.(); } catch { /* yoksay */ }
      playerRef.current = null;
      setPlaying(false); setActive(null); setNow(0); setDur(0);
    };
  }, [audioUri, sentenceTimes, pageOf, done]);

  const toggle = () => {
    const p = playerRef.current; if (!p) return;
    try { if (p.playing) p.pause(); else { p.setPlaybackRate?.(rate); p.play(); } } catch { /* yoksay */ }
  };
  const seekSentence = (pi: number, si: number) => {
    const p = playerRef.current; const hit = sentenceTimes.find((x) => x.p === pi && x.s === si);
    if (!p || !hit) return;
    try { void p.seekTo(hit.start); p.setPlaybackRate?.(rate); p.play(); } catch { /* yoksay */ }
  };
  const cycleRate = () => {
    const next = rate === 1 ? 0.8 : rate === 0.8 ? 1.2 : 1;
    setRate(next);
    try { playerRef.current?.setPlaybackRate?.(next); } catch { /* yoksay */ }
  };
  const seekBar = (x: number) => {
    const p = playerRef.current; if (!p || !dur) return;
    try { void p.seekTo(Math.min(1, Math.max(0, x / barW)) * dur); } catch { /* yoksay */ }
  };
  const changeMode = (m: Narration) => { setNarr(m); void setNarrationPref(m); setCur(0); setWordOpen(null); };
  const total = dur || (view?.ms ? view.ms / 1000 : 0);

  // Geri/bölüm listesi: (app) Tabs olduğu için router.back() dashboard'a götürür; sezon sayfasına parametreyle gidilir.
  const listHref = { pathname: '/(app)/digital-book', params: { series, season: String(seasonNo) } };
  const listBtn = (
    <Pressable
      onPress={() => router.navigate(listHref as never)}
      style={{ flex: 1, alignItems: 'center', paddingVertical: spacing.md, borderRadius: radius.lg, borderWidth: 1, borderColor: c.border, backgroundColor: c.surface }}
    >
      <Text style={{ color: c.text, fontWeight: '700' }}>{s.toList}</Text>
    </Pressable>
  );

  if (chapterQ.isLoading) return <ScreenContainer><ActivityIndicator color={c.primary} style={{ marginTop: spacing.xxl }} /><BackBar fallback={listHref} /></ScreenContainer>;
  if (chapterQ.isError || !ch || !view) return <ScreenContainer><Text style={{ color: c.danger, marginTop: spacing.lg }}>{s.error}</Text><BackBar fallback={listHref} /></ScreenContainer>;

  // ── Bölüm açılış kartı ──
  const soonNote = missingText
    ? (lg === 'tr' ? `${NARRATION_NAMES[mode]}: metin ve seslendirme yakında gelecek.` : `${NARRATION_NAMES[mode]}: text and narration coming soon.`)
    : mode !== 'en' && !view.audio && !(other && tq.isLoading)
      ? (lg === 'tr' ? `${NARRATION_NAMES[mode]} seslendirme yakında gelecek.` : `${NARRATION_NAMES[mode]} narration is coming soon.`)
      : null;
  const trSoon = soonNote ? <Text style={{ color: '#8A7F6A', fontSize: 12, marginTop: spacing.xs }}>{soonNote}</Text> : null;
  // Arapça metin sağdan sola dizilir.
  const rtl = tl && mode === 'ar' ? ({ writingDirection: 'rtl', textAlign: 'right' } as const) : null;

  if (!started) {
    const intro = (view.paragraphs[0] ?? []).slice(0, 2).map((x) => x.text).join(' ');
    const words = (view.words ?? []).slice(0, 5);
    const minRead = Math.max(1, Math.round(view.paragraphs.flat().reduce((n, x) => n + x.text.split(/\s+/).length, 0) / 150));
    const chip = [['#E0F2FE', '#0369A1'], ['#EDE9FE', '#6D28D9'], ['#CCFBF1', '#0F766E'], ['#FEF3C7', '#B45309'], ['#FCE7F3', '#BE185D']];
    const lv = levelColors(level);
    return (
      <ScreenContainer>
        <ScrollView showsVerticalScrollIndicator={false}>
          <View style={{ borderRadius: radius.xl, backgroundColor: '#FBF6EC', padding: spacing.lg, borderWidth: 1, borderColor: '#F3E8CF' }}>
            <Text style={{ fontSize: 11, fontWeight: '800', color: '#8A7F6A', letterSpacing: 0.6 }}>
              {(meta?.title[lg] ?? '').toUpperCase()} · {s.season.toUpperCase()} {seasonNo}
            </Text>
            <Text style={{ fontSize: 60, fontWeight: '800', color: '#E6D9B8', lineHeight: 64, marginTop: spacing.xs }}>{String(ep).padStart(2, '0')}</Text>
            <Text style={{ fontSize: 26, fontWeight: '800', color: '#1E2A44', lineHeight: 32 }}>{view.title}</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginTop: spacing.sm, flexWrap: 'wrap' }}>
              <Text style={{ backgroundColor: lv.bg, color: lv.fg, fontSize: 12, fontWeight: '800', paddingHorizontal: 10, paddingVertical: 2, borderRadius: 99, overflow: 'hidden' }}>{level}</Text>
              <Text style={{ color: '#8A7F6A', fontSize: 12, fontWeight: '700' }}>{minRead} {s.readTime}</Text>
              {total > 0 ? <Text style={{ color: '#8A7F6A', fontSize: 12, fontWeight: '700' }}>· {fmt(total)} {s.listenTime}</Text> : null}
            </View>
            {words.length > 0 ? (
              <>
                <Text style={{ marginTop: spacing.lg, fontSize: 11, fontWeight: '800', color: '#8A7F6A', letterSpacing: 0.6 }}>{s.learnWords.toUpperCase()}</Text>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginTop: spacing.sm }}>
                  {words.map((w, i) => (
                    <Text key={w.word} style={{ backgroundColor: chip[i % 5][0], color: chip[i % 5][1], fontSize: 14, fontWeight: '800', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 14, overflow: 'hidden' }}>{w.word}</Text>
                  ))}
                </View>
              </>
            ) : null}
            {intro ? <Text numberOfLines={4} style={{ marginTop: spacing.md, color: '#4A5068', fontSize: 15, lineHeight: 22 }}>{intro}</Text> : null}
            <NarrationBar mode={mode} s={s} onMode={changeMode} />
            {trSoon}
            <Pressable onPress={() => setStarted(true)} style={{ marginTop: spacing.lg, backgroundColor: '#0EA5E9', borderRadius: radius.lg, paddingVertical: 14, alignItems: 'center' }}>
              <Text style={{ color: '#fff', fontSize: 16, fontWeight: '800' }}>📖 {s.startRead}</Text>
            </Pressable>
            {view.audio && expoAudio ? (
              <Pressable
                onPress={() => { setStarted(true); setTimeout(() => { const p = playerRef.current; try { p?.setPlaybackRate?.(rate); p?.play(); } catch { /* yoksay */ } }, 400); }}
                style={{ marginTop: spacing.sm, borderRadius: radius.lg, paddingVertical: 13, alignItems: 'center', borderWidth: 2, borderColor: '#CBD5E1', backgroundColor: '#fff' }}
              >
                <Text style={{ color: '#2F3A5C', fontSize: 16, fontWeight: '800' }}>🎧 {s.startListen}</Text>
              </Pressable>
            ) : null}
            <View style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 5, marginTop: spacing.lg }}>
              {Array.from({ length: maxEp || 10 }, (_, i) => (
                <View key={i} style={{ height: 8, width: i + 1 === ep ? 22 : 8, borderRadius: 4, backgroundColor: i + 1 === ep ? '#0EA5E9' : '#D6CFBE' }} />
              ))}
              <Text style={{ marginLeft: 8, color: '#8A7F6A', fontSize: 12, fontWeight: '700' }}>{s.chapter} {ep} / {maxEp || 10}</Text>
            </View>
          </View>
        </ScrollView>
        <BackBar fallback={listHref} />
      </ScreenContainer>
    );
  }

  // ── Okuma ekranı ──
  const page = pages[curC] ?? [];
  const lastPage = curC >= pages.length - 1;
  const fs = FONT[size];
  return (
    <ScreenContainer>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: spacing.xl }}>
        <View style={{ borderRadius: radius.xl, backgroundColor: meta?.colors[0] ?? c.primary, padding: spacing.md }}>
          <Text style={{ color: '#FFFFFFD9', fontSize: 11, fontWeight: '700', letterSpacing: 0.5 }}>
            {(meta?.title[lg] ?? '').toUpperCase()} · {s.season.toUpperCase()} {seasonNo} · {s.chapter.toUpperCase()} {ep}
          </Text>
          <Text style={{ color: '#fff', fontSize: 20, fontWeight: '800', marginTop: 2 }}>{view.title}</Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: spacing.sm, gap: spacing.sm }}>
            <Text style={{ color: '#fff', backgroundColor: '#FFFFFF40', fontSize: 11, fontWeight: '800', paddingHorizontal: 10, paddingVertical: 2, borderRadius: 99, overflow: 'hidden' }}>{level}</Text>
            <View style={{ flex: 1 }} />
            {[0, 1, 2].map((i) => (
              <Pressable key={i} onPress={() => { setSize(i); setCur(0); }} accessibilityLabel={s.fontSize}
                style={{ width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: size === i ? '#fff' : '#FFFFFF40' }}>
                <Text style={{ color: size === i ? '#1F2937' : '#fff', fontWeight: '800', fontSize: 11 + i * 3 }}>A</Text>
              </Pressable>
            ))}
          </View>
        </View>

        <View style={{ marginTop: spacing.sm }}><NarrationBar mode={mode} s={s} onMode={changeMode} /></View>
        {trSoon}
        <Text style={{ color: c.textMuted, fontSize: 12, marginTop: spacing.sm }}>{s.tapHint}</Text>

        {/* Kitap sayfası */}
        <View style={{ marginTop: spacing.sm, borderRadius: radius.xl, backgroundColor: '#FBF6EC', borderWidth: 1, borderColor: '#F3E8CF', padding: spacing.lg, minHeight: 260 }}>
          {page.map((b) => (
            <Text key={b.pi} style={[{ color: '#2B2F42', fontSize: fs, lineHeight: fs * 1.55, marginBottom: spacing.md }, rtl]}>
              {b.sens.map(({ si, sen }) => {
                const isActive = active === `${b.pi}-${si}`;
                return (
                  <Text key={si} onPress={() => seekSentence(b.pi, si)} style={isActive ? { backgroundColor: '#FDE68A' } : undefined}>
                    {renderSentence(sen, (w) => setWordOpen(wordMap.get(w.toLowerCase()) ?? null))}{' '}
                  </Text>
                );
              })}
            </Text>
          ))}
          <Text style={{ textAlign: 'center', color: '#8A7F6A', fontSize: 11, fontWeight: '700', marginTop: spacing.sm }}>
            {s.pageWord} {curC + 1} / {Math.max(1, pages.length)}
          </Text>
        </View>

        {wordOpen ? (
          <View style={{ marginTop: spacing.sm, borderRadius: radius.lg, borderWidth: 1, borderColor: '#BAE6FD', backgroundColor: c.surface, padding: spacing.md, flexDirection: 'row', gap: spacing.sm }}>
            <View style={{ flex: 1 }}>
              <Text style={{ color: '#0284C7', fontSize: 16, fontWeight: '800' }}>
                {wordOpen.word}{wordOpen.type ? <Text style={{ color: c.textMuted, fontSize: 12, fontWeight: '500' }}>{'  '}{wordOpen.type}</Text> : null}
              </Text>
              <Text style={{ color: c.text, fontSize: 14, marginTop: 2 }}>{wordOpen.definition}</Text>
            </View>
            <Pressable onPress={() => setWordOpen(null)} hitSlop={10}><Text style={{ color: c.textMuted, fontSize: 18 }}>✕</Text></Pressable>
          </View>
        ) : null}

        {/* Sayfa düğmeleri */}
        <View style={{ flexDirection: 'row', gap: spacing.sm, marginTop: spacing.md }}>
          <Pressable disabled={curC === 0} onPress={() => setCur(curC - 1)}
            style={{ flex: 1, alignItems: 'center', paddingVertical: spacing.md, borderRadius: radius.lg, borderWidth: 1, borderColor: c.border, backgroundColor: c.surface, opacity: curC === 0 ? 0.4 : 1 }}>
            <Text style={{ color: c.text, fontWeight: '700' }}>‹ {s.prevPage}</Text>
          </Pressable>
          <Pressable disabled={lastPage} onPress={() => setCur(curC + 1)}
            style={{ flex: 1, alignItems: 'center', paddingVertical: spacing.md, borderRadius: radius.lg, backgroundColor: c.primary, opacity: lastPage ? 0.4 : 1 }}>
            <Text style={{ color: '#fff', fontWeight: '800' }}>{s.nextPage} ›</Text>
          </Pressable>
        </View>

        {/* Oynatıcı */}
        {view.audio && expoAudio ? (
          <View style={{ marginTop: spacing.md, borderRadius: radius.lg, borderWidth: 1, borderColor: c.border, backgroundColor: c.surface, padding: spacing.md }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
              <Pressable onPress={toggle} accessibilityLabel={playing ? s.pause : s.play}
                style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: c.primary, alignItems: 'center', justifyContent: 'center' }}>
                <Text style={{ color: '#fff', fontSize: 18 }}>{playing ? '❚❚' : '▶'}</Text>
              </Pressable>
              <View style={{ flex: 1 }}>
                <Pressable
                  onLayout={(e) => setBarW(e.nativeEvent.layout.width || 1)}
                  onPress={(e) => seekBar(e.nativeEvent.locationX)}
                  style={{ height: 22, justifyContent: 'center' }}
                >
                  <View style={{ height: 6, borderRadius: 3, backgroundColor: c.border, overflow: 'hidden' }}>
                    <View style={{ height: 6, width: `${total ? Math.min(100, (now / total) * 100) : 0}%`, backgroundColor: c.primary }} />
                  </View>
                </Pressable>
                <Text style={{ color: c.textMuted, fontSize: 11 }}>{fmt(now)} / {fmt(total)}</Text>
              </View>
              <Pressable onPress={cycleRate} style={{ paddingHorizontal: 10, paddingVertical: 6, borderRadius: 99, backgroundColor: c.primarySoft }}>
                <Text style={{ color: c.primary, fontWeight: '800', fontSize: 12 }}>{rate}x</Text>
              </Pressable>
            </View>
          </View>
        ) : null}

        {/* Bölüm sonu: quiz + gezinme */}
        {lastPage ? (
          <>
            {view.quiz.length > 0 ? <Quiz key={`${ch.id}-${mode}`} quiz={view.quiz} s={s} onDone={done} /> : null}
            <View style={{ flexDirection: 'row', gap: spacing.sm, marginTop: spacing.lg }}>
              {listBtn}
              {ep < maxEp ? (
                <Pressable
                  onPress={() => router.replace({ pathname: '/(app)/digital-book-reader', params: { series, season: String(seasonNo), episode: String(ep + 1), bookId } } as never)}
                  style={{ flex: 1, alignItems: 'center', paddingVertical: spacing.md, borderRadius: radius.lg, backgroundColor: c.primary }}
                >
                  <Text style={{ color: '#fff', fontWeight: '800' }}>{s.next} ›</Text>
                </Pressable>
              ) : null}
            </View>
          </>
        ) : null}
      </ScrollView>
      <BackBar fallback={listHref} />
    </ScreenContainer>
  );
}

/** Cümleyi, vurgulu kelimeler dokunulabilir olacak şekilde parçalar. */
function renderSentence(sen: Sentence, onWord: (w: string) => void): React.ReactNode {
  const hs = [...(sen.highlights ?? [])].sort((a, b) => a[0] - b[0]);
  if (hs.length === 0) return sen.text;
  const out: React.ReactNode[] = [];
  let pos = 0;
  hs.forEach(([a, b, w], i) => {
    if (a < pos) return;
    if (a > pos) out.push(sen.text.slice(pos, a));
    out.push(
      <Text key={i} onPress={() => onWord(w)} style={{ color: '#0284C7', fontWeight: '800', textDecorationLine: 'underline' }}>
        {sen.text.slice(a, b)}
      </Text>,
    );
    pos = b;
  });
  if (pos < sen.text.length) out.push(sen.text.slice(pos));
  return out;
}

function NarrationBar({ mode, s, onMode }: { mode: Narration; s: BookStrings; onMode: (m: Narration) => void }) {
  const c = useThemeColors();
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: spacing.sm, marginTop: spacing.md }}>
      <Text style={{ color: c.textMuted, fontSize: 12, fontWeight: '700' }}>{s.narration}</Text>
      {NARRATIONS.map((m) => (
        <Pressable key={m} onPress={() => onMode(m)}
          style={{ paddingHorizontal: 14, paddingVertical: 6, borderRadius: 99, backgroundColor: mode === m ? c.primary : c.primarySoft }}>
          <Text style={{ color: mode === m ? '#fff' : c.primary, fontWeight: '800', fontSize: 12 }}>{NARRATION_NAMES[m]}</Text>
        </Pressable>
      ))}
    </View>
  );
}

function Quiz({ quiz, s, onDone }: { quiz: QuizQ[]; s: BookStrings; onDone: () => void }) {
  const c = useThemeColors();
  const [round, setRound] = useState(0);
  const [picked, setPicked] = useState<Record<number, string>>({});
  const [checked, setChecked] = useState(false);
  const opts = useMemo(
    () => quiz.map((x) => shuffle(x.options.includes(x.correct) ? x.options : [...x.options, x.correct])),
    [quiz, round], // eslint-disable-line react-hooks/exhaustive-deps
  );
  const score = quiz.filter((x, i) => picked[i] === x.correct).length;
  return (
    <View style={{ marginTop: spacing.lg, borderRadius: radius.xl, borderWidth: 1, borderColor: c.border, backgroundColor: c.surface, padding: spacing.md }}>
      <Text style={{ color: c.text, fontSize: 15, fontWeight: '800' }}>{s.quiz}</Text>
      {quiz.map((x, i) => (
        <View key={i} style={{ marginTop: spacing.md }}>
          <Text style={{ color: c.text, fontSize: 14, fontWeight: '700' }}>{i + 1}. {x.question}</Text>
          <View style={{ gap: 6, marginTop: 6 }}>
            {opts[i].map((o) => {
              const sel = picked[i] === o;
              const good = checked && o === x.correct;
              const bad = checked && sel && o !== x.correct;
              return (
                <Pressable key={o} disabled={checked} onPress={() => setPicked((p) => ({ ...p, [i]: o }))}
                  style={{
                    paddingVertical: 10, paddingHorizontal: 12, borderRadius: radius.md, borderWidth: 1.5,
                    borderColor: good ? c.success : bad ? c.danger : sel ? c.primary : c.border,
                    backgroundColor: good ? c.successSoft : bad ? c.dangerSoft : sel ? c.primarySoft : c.surface,
                  }}>
                  <Text style={{ color: c.text, fontSize: 14 }}>{o}</Text>
                </Pressable>
              );
            })}
          </View>
        </View>
      ))}
      {!checked ? (
        <Pressable disabled={Object.keys(picked).length < quiz.length} onPress={() => { setChecked(true); onDone(); }}
          style={{ marginTop: spacing.md, alignItems: 'center', paddingVertical: 12, borderRadius: radius.lg, backgroundColor: c.primary, opacity: Object.keys(picked).length < quiz.length ? 0.5 : 1 }}>
          <Text style={{ color: '#fff', fontWeight: '800' }}>{s.check}</Text>
        </Pressable>
      ) : (
        <View style={{ marginTop: spacing.md, alignItems: 'center' }}>
          <Text style={{ color: c.text, fontWeight: '800', fontSize: 16 }}>{s.score}: {score}/{quiz.length}</Text>
          <Text style={{ color: c.textMuted, fontSize: 12, marginTop: 2 }}>{score === quiz.length ? s.perfect : s.keep}</Text>
          <Pressable onPress={() => { setPicked({}); setChecked(false); setRound((r) => r + 1); }} style={{ marginTop: spacing.sm }}>
            <Text style={{ color: c.primary, fontWeight: '700' }}>{s.again}</Text>
          </Pressable>
        </View>
      )}
    </View>
  );
}
