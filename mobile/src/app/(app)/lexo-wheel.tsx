// src/app/(app)/lexo-wheel.tsx — "Çark Bulmaca" (D2, 26 Aralık 2026). Web: web/src/app/(app)/lexo-games/wheel/page.tsx
import React, { useRef, useState } from 'react';
import { I18nManager, Text, View } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { useLocale } from '@/i18n';
import { wheelT } from '@/i18n/wheelStrings';
import { useThemeColors } from '@/hooks/useThemeColors';
import { radius, spacing } from '@/constants/theme';
import { gamesT, lexoGamesApi, type WheelWord } from '@/api/lexoGames';
import { GameFrame, ResultCard, BigButton } from '@/components/lexo/GameFrame';

const COLOR = '#0F766E';
/** Büyük harf: tr İ/I kurallarına uyar; ß "SS"e dönüşmesin. */
const upper = (ch: string, lang: string) => (ch === 'ß' ? ch : ch.toLocaleUpperCase(lang));
const cellsOf = (w: WheelWord) => [...w.word].map((ch, i) => ({ ch, key: w.dir === 'h' ? `${w.row}-${w.col + i}` : `${w.row + i}-${w.col}` }));

export default function WheelScreen() {
  const { locale } = useLocale();
  const g = gamesT(locale);
  const t = wheelT(locale);
  const c = useThemeColors();
  const [session, setSession] = useState(0);
  const [found, setFound] = useState<string[]>([]);
  const [extra, setExtra] = useState<string[]>([]);
  const [revealed, setRevealed] = useState<string[]>([]);
  const [path, setPath] = useState<number[]>([]);
  const [order, setOrder] = useState<number[] | null>(null);
  const [note, setNote] = useState('');
  const pathRef = useRef<number[]>([]);
  const moved = useRef(false);
  const q = useQuery({ queryKey: ['lexo-game', 'wheel', session], queryFn: () => lexoGamesApi.wheel(), staleTime: Infinity, gcTime: 0 });
  const puzzle = q.data?.puzzle ?? null;
  const lang = q.data?.lang ?? 'en';
  const letters = puzzle?.letters ?? [];
  const seats = order ?? letters.map((_, i) => i);
  const shownCells = new Map<string, string>();
  const gridCells = new Set<string>();
  puzzle?.words.forEach((w) => cellsOf(w).forEach(({ ch, key }) => {
    gridCells.add(key);
    if (found.includes(w.word) || revealed.includes(key)) shownCells.set(key, ch);
  }));
  // Kesişimlerden tamamen açılan kelime de bulunmuş sayılır.
  const solved = puzzle ? puzzle.words.filter((w) => cellsOf(w).every(({ key }) => shownCells.has(key))) : [];
  const done = !!puzzle && solved.length === puzzle.words.length;
  const score = puzzle ? puzzle.words.filter((w) => found.includes(w.word)).length : 0;

  const setSelection = (next: number[]) => { pathRef.current = next; setPath(next); };
  const submit = (selection: number[]) => {
    setSelection([]);
    if (!puzzle || selection.length < 3) return;
    const word = selection.map((i) => letters[i]).join('');
    if (found.includes(word) || extra.includes(word)) setNote(t.already);
    else if (puzzle.words.some((w) => w.word === word)) { setFound((f) => [...f, word]); setNote(''); }
    else if (puzzle.bonus.includes(word)) { setExtra((f) => [...f, word]); setNote(t.bonusFound); }
    else setNote(t.notWord);
  };
  const hint = () => {
    const hidden = puzzle?.words.flatMap((w) => cellsOf(w)).find(({ key }) => !shownCells.has(key));
    if (hidden) setRevealed((r) => [...r, hidden.key]);
  };
  const shuffle = () => { setSelection([]); setOrder([...seats].sort(() => Math.random() - 0.5)); };
  const again = () => { setSession((s) => s + 1); setFound([]); setExtra([]); setRevealed([]); setSelection([]); setOrder(null); setNote(''); };
  const current = path.map((i) => upper(letters[i], lang)).join('');

  const SIZE = 240;
  const KNOB = 56;
  const spot = (seat: number) => {
    const angle = (2 * Math.PI * seat) / Math.max(1, letters.length) - Math.PI / 2;
    const radiusPx = SIZE / 2 - KNOB / 2 - 4;
    return { x: SIZE / 2 + radiusPx * Math.cos(angle), y: SIZE / 2 + radiusPx * Math.sin(angle) };
  };
  const hit = (px: number, y: number) => {
    const x = I18nManager.isRTL ? SIZE - px : px; // RTL arayüzde "left" sağdan ölçülür
    const seat = seats.findIndex((_, s) => Math.hypot(spot(s).x - x, spot(s).y - y) <= KNOB / 2);
    return seat < 0 ? null : seats[seat];
  };
  // Basınca harf eklenir, kaydırınca sıradakiler eklenir; kaydırma bitince gönderilir, tek dokunuş biriktirir.
  const press = (x: number, y: number) => {
    moved.current = false;
    const i = hit(x, y);
    if (i !== null && !pathRef.current.includes(i)) { setNote(''); setSelection([...pathRef.current, i]); }
  };
  const move = (x: number, y: number) => {
    const i = hit(x, y);
    if (i !== null && !pathRef.current.includes(i)) { moved.current = true; setSelection([...pathRef.current, i]); }
  };
  const release = () => { if (moved.current) submit(pathRef.current); moved.current = false; };
  const origin = useRef({ x: 0, y: 0 });
  const [width, setWidth] = useState(320);
  const cell = puzzle ? Math.min(36, Math.floor((width - 4) / puzzle.cols) - 3) : 36;

  return (
    <GameFrame g={g} emoji="🎡" title={g.wheelName} noSource loading={q.isLoading} error={q.isError} empty={!q.isLoading && !q.isError && !puzzle} emptyText={q.data && !q.data.supported ? t.soon : g.empty}>
      {puzzle ? (
        <View style={{ gap: spacing.md, alignItems: 'center', alignSelf: 'stretch' }} onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
          <View style={{ gap: 3 }}>
            {Array.from({ length: puzzle.rows }, (_, r) => (
              // Arapça yatay kelimeler sağdan sola okunur.
              <View key={r} style={{ flexDirection: (lang === 'ar') !== I18nManager.isRTL ? 'row-reverse' : 'row', gap: 3 }}>
                {Array.from({ length: puzzle.cols }, (_, col) => {
                  const key = `${r}-${col}`;
                  const ch = shownCells.get(key);
                  return (
                    <View key={key} style={{ width: cell, height: cell, borderRadius: 6, alignItems: 'center', justifyContent: 'center', backgroundColor: !gridCells.has(key) ? 'transparent' : ch ? COLOR : c.surface, borderWidth: gridCells.has(key) && !ch ? 1.5 : 0, borderColor: c.border }}>
                      {ch ? <Text style={{ color: '#FFFFFF', fontWeight: '800', fontSize: cell * 0.55 }}>{upper(ch, lang)}</Text> : null}
                    </View>
                  );
                })}
              </View>
            ))}
          </View>

          {solved.map((w) => (
            <Text key={`${w.word}-${w.row}-${w.col}`} style={{ color: c.textMuted, fontSize: 13 }}><Text style={{ color: c.text, fontWeight: '800' }}>{w.word}</Text> — {w.meaning}</Text>
          ))}

          {done ? (
            <View style={{ alignSelf: 'stretch' }}>
              <ResultCard g={g} emoji="🎡" title={g.wheelDone} lines={[`${score}/${puzzle.words.length}`, t.bonus.replace('{n}', String(extra.length))]} color={COLOR} onAgain={again} game="wheel" score={score} total={puzzle.words.length} />
            </View>
          ) : (
            <>
              <Text accessibilityLiveRegion="polite" style={{ color: c.text, fontSize: 22, fontWeight: '800', minHeight: 30 }}>{current || note}</Text>
              <View
                style={{ width: SIZE, height: SIZE, borderRadius: SIZE / 2, backgroundColor: c.surface, borderWidth: 1, borderColor: c.border }}
                onStartShouldSetResponder={() => true}
                onMoveShouldSetResponder={() => true}
                onResponderTerminationRequest={() => false}
                onResponderGrant={(e) => {
                  const { pageX, pageY, locationX, locationY } = e.nativeEvent;
                  origin.current = { x: pageX - locationX, y: pageY - locationY };
                  press(locationX, locationY);
                }}
                onResponderMove={(e) => move(e.nativeEvent.pageX - origin.current.x, e.nativeEvent.pageY - origin.current.y)}
                onResponderRelease={release}
                onResponderTerminate={release}
              >
                {seats.map((i, seat) => (
                  <View key={i} pointerEvents="none" style={{ position: 'absolute', left: spot(seat).x - KNOB / 2, top: spot(seat).y - KNOB / 2, width: KNOB, height: KNOB, borderRadius: KNOB / 2, alignItems: 'center', justifyContent: 'center', backgroundColor: path.includes(i) ? COLOR : c.border }}>
                    <Text style={{ color: path.includes(i) ? '#FFFFFF' : c.text, fontSize: 24, fontWeight: '800' }}>{upper(letters[i], lang)}</Text>
                  </View>
                ))}
              </View>
              <Text style={{ color: c.textMuted, fontSize: 12, textAlign: 'center' }}>{t.intro}</Text>
              <BigButton label={t.submit} color={COLOR} disabled={path.length < 3} onPress={() => submit(path)} style={{ alignSelf: 'stretch' }} />
              <View style={{ flexDirection: 'row', gap: spacing.sm, alignSelf: 'stretch' }}>
                <BigButton label={t.clear} color="#64748B" disabled={path.length === 0} onPress={() => setSelection([])} style={{ flex: 1, borderRadius: radius.lg }} />
                <BigButton label={t.shuffle} color="#64748B" onPress={shuffle} style={{ flex: 1 }} />
                <BigButton label={t.hint} color="#64748B" onPress={hint} style={{ flex: 1 }} />
              </View>
              <Text style={{ color: c.textMuted }}>{t.bonus.replace('{n}', String(extra.length))}</Text>
            </>
          )}
        </View>
      ) : null}
    </GameFrame>
  );
}
