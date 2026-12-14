// src/app/(app)/harf.tsx — Harf Çemberi (15 Aralık 2026), web app/(app)/harf/page.tsx'in mobil karşılığı.
// Geri standardı: altta mavi BackBar (bir üst ekran = Oyunlar).
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import Svg, { Circle, G, Text as SvgText } from 'react-native-svg';
import { useLocale } from '@/i18n';
import { HARF_EXAMS, HARF_SECONDS, HARF_STRINGS } from '@/i18n/harfStrings';
import { harfApi, type HarfLetter, type HarfOptions, type HarfState } from '@/api/focus';
import { useThemeColors } from '@/hooks/useThemeColors';
import { radius, spacing } from '@/constants/theme';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { BackBar } from '@/components/lexo/BackBar';

const COLORS: Record<HarfLetter['status'], string> = { pending: '#4C6FFF', pass: '#F97316', correct: '#22C55E', wrong: '#EF4444' };
type Source = 'exam' | 'pool' | 'own';
type Reveal = { letter: string; word: string; meaning: string; status: string }[];

const fmt = (sec: number) => `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;

function Wheel({ letters, current, size, center }: { letters: HarfLetter[]; current: number | null; size: number; center: React.ReactNode }) {
  const n = Math.max(letters.length, 1);
  const R = 118;
  return (
    <View style={{ width: size, height: size, alignSelf: 'center' }}>
      <Svg width={size} height={size} viewBox="0 0 300 300">
        <Circle cx={150} cy={150} r={R} fill="none" stroke="#CBD5E1" strokeWidth={1.5} />
        {letters.map((l, i) => {
          const a = (i / n) * Math.PI * 2 - Math.PI / 2;
          const x = 150 + R * Math.cos(a);
          const y = 150 + R * Math.sin(a);
          const cur = current === i;
          return (
            <G key={l.letter + i}>
              <Circle cx={x} cy={y} r={cur ? 19 : 15} fill={COLORS[l.status]} stroke={cur ? '#fff' : 'none'} strokeWidth={cur ? 3 : 0} />
              {cur && <Circle cx={x} cy={y} r={22} fill="none" stroke={COLORS[l.status]} strokeWidth={2} opacity={0.5} />}
              <SvgText x={x} y={y + 5} textAnchor="middle" fontSize={cur ? 16 : 13} fontWeight="700" fill="#fff">{l.letter}</SvgText>
            </G>
          );
        })}
      </Svg>
      <View style={{ position: 'absolute', left: size * 0.22, top: size * 0.22, width: size * 0.56, height: size * 0.56, alignItems: 'center', justifyContent: 'center' }}>
        {center}
      </View>
    </View>
  );
}

export default function HarfScreen() {
  const { locale } = useLocale();
  const c = useThemeColors();
  const t = HARF_STRINGS[locale] ?? HARF_STRINGS.en;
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
    try { setResult(await harfApi.finish(id)); } catch { setErr(t.error); }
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
              size={280}
              center={
                <>
                  <Text style={{ fontSize: 28, fontWeight: '800', color: remaining <= 20 ? '#DC2626' : c.text }}>{fmt(remaining)}</Text>
                  <View style={{ flexDirection: 'row', gap: 8, marginTop: 2 }}>
                    <Text style={{ color: '#16A34A', fontWeight: '700' }}>{state.correct}</Text>
                    <Text style={{ color: '#DC2626', fontWeight: '700' }}>{state.wrong}</Text>
                    <Text style={{ color: '#EA580C', fontWeight: '700' }}>{state.letters.filter((l) => l.status === 'pass').length}</Text>
                  </View>
                </>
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
                    {HARF_EXAMS.map((e) => (
                      <Pressable key={e} onPress={() => setExam(e)} style={chip(exam === e)}><Text style={chipText(exam === e)}>{e.toUpperCase()}</Text></Pressable>
                    ))}
                  </View>
                  {!!opts && <Text style={{ color: c.textMuted, fontSize: 12 }}>{t.examCards.replace('{n}', String(exam ? opts.exams[exam] ?? 0 : opts.exam_cards))}</Text>}
                </>
              )}
            </View>
            <View style={[card, { gap: 10 }]}>
              <Text style={{ color: c.text, fontWeight: '700' }}>{t.time}</Text>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                {HARF_SECONDS.map((s) => (
                  <Pressable key={s} onPress={() => setSeconds(s)} style={chip(seconds === s)}><Text style={chipText(seconds === s)}>{s / 60} {t.min}</Text></Pressable>
                ))}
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
