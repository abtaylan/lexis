// src/app/(app)/harf.tsx — Harf Çemberi (15 Aralık 2026), web app/(app)/harf/page.tsx'in mobil karşılığı.
// Geri standardı: altta mavi BackBar (bir üst ekran = Oyunlar).
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, TextInput, View, useWindowDimensions } from 'react-native';
import Svg, { Circle, G, Path, Rect, Text as SvgText } from 'react-native-svg';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useLocale } from '@/i18n';
import { examDisplayName } from '@/constants/examLabels';
import { HARF_LEVELS, HARF_STRINGS, HARF_UI } from '@/i18n/harfStrings';
import { harfApi, type HarfLetter, type HarfOptions, type HarfState } from '@/api/focus';
import { useThemeColors } from '@/hooks/useThemeColors';
import { radius, spacing } from '@/constants/theme';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { BackBar } from '@/components/lexo/BackBar';

const COLORS: Record<HarfLetter['status'], string> = { pending: '#B59B5E', pass: '#F97316', correct: '#22C55E', wrong: '#EF4444' };
type Source = 'exam' | 'pool' | 'own';
type Reveal = { letter: string; word: string; meaning: string; status: string }[];

const fmt = (sec: number) => `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;

const TILE: Record<HarfLetter['status'], { bg: string; fg: string }> = {
  pending: { bg: '#F5EBD2', fg: '#3B2A14' }, pass: { bg: '#F97316', fg: '#FFFFFF' },
  correct: { bg: '#22C55E', fg: '#FFFFFF' }, wrong: { bg: '#EF4444', fg: '#FFFFFF' },
};

// Karanlık çalışma odası + masada karakter + harf karoları (web HarfWheel ile aynı koordinatlar).
function Wheel({ letters, current, size, onPick, timer }: { letters: HarfLetter[]; current: number | null; size: number; onPick?: (i: number) => void; timer?: React.ReactNode }) {
  const n = Math.max(letters.length, 1);
  const R = 112;
  return (
    <View style={{ width: size, height: size * (320 / 300), alignSelf: 'center', borderRadius: 24, overflow: 'hidden', backgroundColor: '#14161c' }}>
      <Svg width={size} height={size * (320 / 300)} viewBox="0 0 300 320">
        <Circle cx={150} cy={140} r={150} fill="#2a2618" opacity={0.55} />
        <Rect x={0} y={206} width={300} height={114} fill="#6b4423" />
        <Rect x={0} y={206} width={300} height={8} fill="#8a5a2f" />
        <G transform="translate(150 170)">
          <Rect x={-26} y={14} width={52} height={40} rx={8} fill="#2a9d8f" />
          <Rect x={-20} y={-26} width={40} height={40} rx={8} fill="#f1c9a0" />
          <Rect x={-22} y={-32} width={44} height={14} rx={6} fill="#5b3a1e" />
          <Circle cx={-8} cy={-6} r={2.6} fill="#2b2118" />
          <Circle cx={8} cy={-6} r={2.6} fill="#2b2118" />
          <Rect x={-5} y={4} width={10} height={3} rx={1.5} fill="#b4785a" />
        </G>
        <Rect x={76} y={196} width={30} height={8} rx={2} fill="#c7b58a" />
        <Rect x={80} y={188} width={26} height={8} rx={2} fill="#8c3b3b" />
        <Rect x={196} y={190} width={12} height={16} rx={3} fill="#e8e1d0" />
        <Path d="M202 182 q-4 -6 0 -12 q4 6 0 12z" fill="#fbbf24" />
        <Rect x={216} y={194} width={14} height={12} rx={3} fill="#f3efe6" />
        {letters.map((l, i) => {
          const a = (i / n) * Math.PI * 2 - Math.PI / 2;
          const x = 150 + R * Math.cos(a);
          const y = 140 + R * Math.sin(a);
          const rot = (a * 180) / Math.PI + 90;
          const cur = current === i;
          const col = TILE[l.status];
          const open = l.status === 'pending' || l.status === 'pass';
          const sz = cur ? 27 : 22;
          return (
            <G key={l.letter + i} transform={`translate(${x} ${y}) rotate(${rot})`} onPress={open && onPick ? () => onPick(i) : undefined}>
              <Rect x={-sz / 2} y={-sz / 2} width={sz} height={sz} rx={4} fill={col.bg} stroke={cur ? '#4C6FFF' : '#00000033'} strokeWidth={cur ? 3 : 1} />
              <SvgText x={0} y={cur ? 6 : 5} textAnchor="middle" fontSize={cur ? 16 : 13} fontWeight="800" fill={col.fg}>{l.letter}</SvgText>
            </G>
          );
        })}
      </Svg>
      {!!timer && <View style={{ position: 'absolute', left: 0, right: 0, bottom: 10, alignItems: 'center' }}>{timer}</View>}
    </View>
  );
}

export default function HarfScreen() {
  const { locale } = useLocale();
  const c = useThemeColors();
  const { width } = useWindowDimensions();
  const t = HARF_STRINGS[locale] ?? HARF_STRINGS.en;
  const ui = HARF_UI[locale] ?? HARF_UI.en;
  const [best, setBest] = useState(0);
  useEffect(() => { AsyncStorage.getItem('harf_best').then((v) => setBest(Number(v || 0))).catch(() => {}); }, []);
  const [opts, setOpts] = useState<HarfOptions | null>(null);
  const [source, setSource] = useState<Source>('exam');
  const [exam, setExam] = useState<string | null>(null);
  const [seconds, setSeconds] = useState(300);
  const [state, setState] = useState<HarfState | null>(null);
  const [remaining, setRemaining] = useState(0);
  const [guess, setGuess] = useState('');
  const [busy, setBusy] = useState(false);
  const [flash, setFlash] = useState<{ ok: boolean; word?: string } | null>(null);
  const [err, setErr] = useState('');
  const [result, setResult] = useState<{ state: HarfState; reveal: Reveal } | null>(null);
  const endRef = useRef(0);
  const finishing = useRef(false);
  const inputRef = useRef<TextInput>(null);

  useEffect(() => { harfApi.options().then(setOpts).catch(() => setErr(t.error)); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const finish = useCallback(async (id: string) => {
    if (finishing.current) return;
    finishing.current = true;
    try {
      const r = await harfApi.finish(id);
      setResult(r);
      AsyncStorage.getItem('harf_best').then((v) => {
        if (r.state.correct > Number(v || 0)) { void AsyncStorage.setItem('harf_best', String(r.state.correct)); setBest(r.state.correct); }
      }).catch(() => {});
    } catch { setErr(t.error); }
  }, [t.error]);

  const apply = useCallback((s: HarfState) => {
    setState(s);
    endRef.current = Date.now() + s.remaining_seconds * 1000;
    setRemaining(s.remaining_seconds);
    if (s.status === 'finished' || !s.current) void finish(s.id);
  }, [finish]);

  useEffect(() => {
    if (!state || result) return;
    const id = setInterval(() => {
      const left = Math.max(0, Math.round((endRef.current - Date.now()) / 1000));
      setRemaining(left);
      if (left <= 0) void finish(state.id);
    }, 250);
    return () => clearInterval(id);
  }, [state, result, finish]);

  const curIndex = state?.current?.index;
  useEffect(() => { if (curIndex !== undefined && !flash) inputRef.current?.focus(); }, [curIndex, flash]);

  const start = async () => {
    setErr(''); setBusy(true); finishing.current = false; setResult(null);
    try { apply(await harfApi.start(source, source === 'exam' ? exam : null, seconds)); }
    catch (e: unknown) {
      const status = (e as { response?: { status?: number } })?.response?.status;
      setErr(status === 409 ? t.notEnough : status === 400 ? t.unsupported : t.error);
    } finally { setBusy(false); }
  };

  const submit = async () => {
    if (!state?.current || busy || flash || !guess.trim()) return;
    setBusy(true);
    try {
      const r = await harfApi.answer(state.id, guess);
      if (r.result === 'timeout' || r.result === 'finished') { apply(r.state); }
      else {
        setFlash({ ok: r.result === 'correct', word: r.word });
        setTimeout(() => { setFlash(null); setGuess(''); apply(r.state); }, r.result === 'correct' ? 650 : 1500);
      }
    } catch { setErr(t.error); } finally { setBusy(false); }
  };

  const pass = async () => {
    if (!state?.current || busy || flash) return;
    setBusy(true);
    try { const r = await harfApi.pass(state.id); setGuess(''); apply(r.state); }
    catch { setErr(t.error); } finally { setBusy(false); }
  };

  const pick = async (i: number) => {
    if (!state || busy || flash || state.current?.index === i) return;
    setBusy(true);
    try { const r = await harfApi.goto(state.id, i); setGuess(''); apply(r.state); }
    catch { setErr(t.error); } finally { setBusy(false); }
  };

  const reset = () => { setState(null); setResult(null); setFlash(null); setGuess(''); setErr(''); };

  const card = { borderRadius: radius.lg, borderWidth: 1, borderColor: c.border, backgroundColor: c.surface, padding: spacing.md } as const;
  const chip = (on: boolean) => ({
    borderRadius: 999, borderWidth: 1, paddingHorizontal: 14, paddingVertical: 8,
    borderColor: on ? '#4F46E5' : c.border, backgroundColor: on ? '#4F46E5' : c.surface,
  }) as const;
  const chipText = (on: boolean) => ({ fontSize: 14, fontWeight: '700', color: on ? '#fff' : c.text }) as const;

  // ── Sonuç ──
  if (result) {
    const s = result.state;
    return (
      <ScreenContainer>
        <ScrollView contentContainerStyle={{ gap: spacing.md, paddingBottom: spacing.lg }}>
          <View style={[card, { alignItems: 'center' }]}>
            <Text style={{ color: c.text, fontSize: 22, fontWeight: '800' }}>{s.remaining_seconds <= 0 ? t.timeUp : t.done}</Text>
            <View style={{ flexDirection: 'row', gap: 16, marginTop: 8 }}>
              <Text style={{ color: '#16A34A', fontWeight: '700' }}>{t.correct}: {s.correct}</Text>
              <Text style={{ color: '#DC2626', fontWeight: '700' }}>{t.wrong}: {s.wrong}</Text>
              <Text style={{ color: '#EA580C', fontWeight: '700' }}>{t.passed}: {s.letters.filter((l) => l.status === 'pass' || l.status === 'pending').length}</Text>
            </View>
            <Text style={{ color: c.textMuted, marginTop: 6 }}>{s.xp > 0 ? t.xp.replace('{n}', String(s.xp)) : t.noXp}</Text>
          </View>
          <View style={card}>
            <Text style={{ color: c.text, fontWeight: '700', marginBottom: 8 }}>{t.yourWords}</Text>
            {result.reveal.map((r) => (
              <View key={r.letter} style={{ flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 4 }}>
                <View style={{ width: 24, height: 24, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS[(r.status as HarfLetter['status']) ?? 'pending'] }}>
                  <Text style={{ color: '#fff', fontSize: 12, fontWeight: '800' }}>{r.letter}</Text>
                </View>
                <Text style={{ color: c.text, fontWeight: '700' }}>{r.word}</Text>
                <Text style={{ color: c.textMuted, flex: 1 }} numberOfLines={1}>{r.meaning}</Text>
              </View>
            ))}
          </View>
          <Pressable onPress={reset} style={{ backgroundColor: '#4F46E5', borderRadius: radius.md, paddingVertical: 14, alignItems: 'center' }}>
            <Text style={{ color: '#fff', fontWeight: '800' }}>{t.again}</Text>
          </Pressable>
        </ScrollView>
        <BackBar fallback="/(app)/game" />
      </ScreenContainer>
    );
  }

  // ── Oyun ──
  if (state) {
    const cur = state.current;
    const posLabel = cur ? t.pos[cur.pos] ?? cur.pos : '';
    return (
      <ScreenContainer>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
          <ScrollView contentContainerStyle={{ gap: spacing.md, paddingBottom: spacing.md }} keyboardShouldPersistTaps="handled">
            <Wheel
              letters={state.letters}
              current={cur?.index ?? null}
              size={Math.min(width - 32, 340)}
              onPick={pick}
              timer={
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: 'rgba(0,0,0,0.55)', borderRadius: 999, paddingHorizontal: 16, paddingVertical: 6 }}>
                  <Text style={{ fontSize: 22, fontWeight: '800', color: remaining <= 20 ? '#F87171' : '#fff' }}>{fmt(remaining)}</Text>
                  <Text style={{ color: '#4ADE80', fontWeight: '800' }}>{state.correct}</Text>
                  <Text style={{ color: '#F87171', fontWeight: '800' }}>{state.wrong}</Text>
                  <Text style={{ color: '#FB923C', fontWeight: '800' }}>{state.letters.filter((l) => l.status === 'pass').length}</Text>
                </View>
              }
            />
            {cur && (
              <View style={[card, { gap: 8 }]}>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8 }}>
                  <Text style={{ backgroundColor: '#E0E7FF', color: '#4338CA', fontSize: 12, fontWeight: '800', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 999, overflow: 'hidden' }}>
                    {t.startsWith.replace('{l}', cur.letter)}
                  </Text>
                  <Text style={{ color: c.textMuted, fontSize: 12, fontWeight: '600' }}>{t.letters.replace('{n}', String(cur.length))}{posLabel ? ` · ${posLabel}` : ''}</Text>
                </View>
                <Text style={{ color: c.text, fontSize: 18, fontWeight: '700' }}>{cur.meaning || cur.definition}</Text>
                {!!cur.meaning && !!cur.definition && <Text style={{ color: c.textMuted, fontStyle: 'italic' }}>{cur.definition}</Text>}
                {flash && (
                  <Text style={{ borderRadius: 8, padding: 8, fontWeight: '700', overflow: 'hidden', backgroundColor: flash.ok ? '#DCFCE7' : '#FEE2E2', color: flash.ok ? '#15803D' : '#B91C1C' }}>
                    {flash.ok ? t.correct : `${t.answerWas}: ${flash.word}`}
                  </Text>
                )}
                <TextInput
                  ref={inputRef}
                  value={guess}
                  onChangeText={setGuess}
                  editable={!busy && !flash}
                  autoCapitalize="none"
                  autoCorrect={false}
                  spellCheck={false}
                  placeholder={t.placeholder}
                  placeholderTextColor={c.textMuted}
                  onSubmitEditing={submit}
                  returnKeyType="send"
                  style={{ borderWidth: 1, borderColor: c.border, borderRadius: radius.md, paddingHorizontal: 12, paddingVertical: 10, fontSize: 16, color: c.text, backgroundColor: c.background }}
                />
                <View style={{ flexDirection: 'row', gap: 8 }}>
                  <Pressable onPress={submit} disabled={busy || !!flash || !guess.trim()} style={{ flex: 1, backgroundColor: '#16A34A', borderRadius: radius.md, paddingVertical: 12, alignItems: 'center', opacity: busy || flash || !guess.trim() ? 0.4 : 1 }}>
                    <Text style={{ color: '#fff', fontWeight: '800' }}>{t.send}</Text>
                  </Pressable>
                  <Pressable onPress={pass} disabled={busy || !!flash} style={{ flex: 1, backgroundColor: '#F97316', borderRadius: radius.md, paddingVertical: 12, alignItems: 'center', opacity: busy || flash ? 0.4 : 1 }}>
                    <Text style={{ color: '#fff', fontWeight: '800' }}>{t.pass}</Text>
                  </Pressable>
                </View>
              </View>
            )}
            {!!err && <Text style={{ color: '#DC2626' }}>{err}</Text>}
          </ScrollView>
        </KeyboardAvoidingView>
      </ScreenContainer>
    );
  }

  // ── Kurulum ──
  const supported = opts?.supported !== false;
  return (
    <ScreenContainer>
      <ScrollView contentContainerStyle={{ gap: spacing.md, paddingBottom: spacing.lg }}>
        <View>
          <Text style={{ color: c.text, fontSize: 22, fontWeight: '800' }}>{t.title}</Text>
          <Text style={{ color: c.textMuted, marginTop: 2 }}>{t.subtitle}</Text>
        </View>
        {!supported ? (
          <View style={card}><Text style={{ color: c.text }}>{t.unsupported}</Text></View>
        ) : (
          <>
            <View style={[card, { gap: 10 }]}>
              <Text style={{ color: c.text, fontWeight: '700' }}>{t.source}</Text>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                {(['exam', 'pool', 'own'] as Source[]).map((s) => (
                  <Pressable key={s} onPress={() => setSource(s)} style={chip(source === s)}>
                    <Text style={chipText(source === s)}>{s === 'exam' ? t.srcExam : s === 'pool' ? t.srcPool : t.srcOwn}</Text>
                  </Pressable>
                ))}
              </View>
              {source === 'exam' && (
                <>
                  <Text style={{ color: c.text, fontWeight: '700' }}>{t.exam}</Text>
                  <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                    <Pressable onPress={() => setExam(null)} style={chip(exam === null)}><Text style={chipText(exam === null)}>{t.examAll}</Text></Pressable>
                    {Object.keys(opts?.exams ?? {}).filter((k) => (opts?.exams[k] ?? 0) > 0).map((e) => (
                      <Pressable key={e} onPress={() => setExam(e)} style={chip(exam === e)}><Text style={chipText(exam === e)}>{examDisplayName(e)}</Text></Pressable>
                    ))}
                  </View>
                  {!!opts && <Text style={{ color: c.textMuted, fontSize: 12 }}>{t.examCards.replace('{n}', String(exam ? opts.exams[exam] ?? 0 : opts.exam_cards))}</Text>}
                </>
              )}
            </View>
            <View style={[card, { gap: 10 }]}>
              <View style={{ alignItems: 'center', gap: 4 }}>
                <Text style={{ color: c.text, fontSize: 18, fontWeight: '800' }}>{ui.summary.replace('{l}', String(opts?.letters ?? 26)).replace('{s}', String(seconds))}</Text>
                {best > 0 && <Text style={{ backgroundColor: '#FFEDD5', color: '#EA580C', fontSize: 12, fontWeight: '800', paddingHorizontal: 10, paddingVertical: 2, borderRadius: 999, overflow: 'hidden' }}>{ui.record.replace('{n}', String(best))}</Text>}
              </View>
              <View style={{ flexDirection: 'row', gap: 8 }}>
                {HARF_LEVELS.map((lv) => (
                  <Pressable key={lv.key} onPress={() => setSeconds(lv.seconds)} style={[chip(seconds === lv.seconds), { flex: 1, alignItems: 'center' }]}><Text style={chipText(seconds === lv.seconds)}>{ui[lv.key]}</Text></Pressable>
                ))}
              </View>
              <Text style={{ color: c.textMuted, fontSize: 12, textAlign: 'center' }}>{ui.hint}</Text>
              <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 14 }}>
                <Text style={{ color: '#16A34A', fontWeight: '700', fontSize: 12 }}>● {t.correct}</Text>
                <Text style={{ color: '#DC2626', fontWeight: '700', fontSize: 12 }}>● {t.wrong}</Text>
                <Text style={{ color: '#EA580C', fontWeight: '700', fontSize: 12 }}>● {t.pass}</Text>
              </View>
            </View>
            {!!err && <Text style={{ color: '#DC2626' }}>{err}</Text>}
            <Pressable onPress={start} disabled={busy} style={{ backgroundColor: '#4F46E5', borderRadius: radius.md, paddingVertical: 14, alignItems: 'center', opacity: busy ? 0.6 : 1 }}>
              {busy ? <ActivityIndicator color="#fff" /> : <Text style={{ color: '#fff', fontWeight: '800' }}>{t.start}</Text>}
            </Pressable>
          </>
        )}
      </ScrollView>
      <BackBar fallback="/(app)/game" />
    </ScreenContainer>
  );
}
