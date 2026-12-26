// src/app/(app)/lexo-harf.tsx — "Harf Çemberi" (çocuk): çemberdeki harfle başlayan kelimeyi bul.
// Seçenekli (4 şık), süresiz; "Geç" denen harfler tur sonunda geri gelir. Web ile birebir aynı akış.
import React, { useMemo, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import Svg, { Circle, G, Text as SvgText } from 'react-native-svg';
import { useQuery } from '@tanstack/react-query';
import { useLocale } from '@/i18n';
import { useThemeColors } from '@/hooks/useThemeColors';
import { spacing } from '@/constants/theme';
import { gamesT, lexoGamesApi, shuffle } from '@/api/lexoGames';
import { GameFrame, ResultCard, BigButton, PromptCard } from '@/components/lexo/GameFrame';
import { AnimatedMascot } from '@/components/lexo/AnimatedMascot';
import { withSource } from '@/components/lexo/SourcePicker';
import { gameSourceParam } from '@/store/gameSource';
import { lowerL, upperL, playable } from '@/lib/gameText';

const MAX_LETTERS = 8;
type St = 'pending' | 'pass' | 'ok' | 'bad';
const FILL: Record<St, string> = { pending: '#F5EBD2', pass: '#F97316', ok: '#22C55E', bad: '#EF4444' };

function HarfKidsScreen() {
  const { locale } = useLocale();
  const g = gamesT(locale);
  const c = useThemeColors();
  const [session, setSession] = useState(0);
  const q = useQuery({ queryKey: ['lexo-game', 'harf', session, gameSourceParam() ?? 'system'], queryFn: () => lexoGamesApi.pool(30), staleTime: Infinity, gcTime: 0 });
  const rounds = useMemo(() => {
    const all = (q.data ?? []).filter((w) => playable(w.word, 3, 12));
    const seen = new Set<string>();
    const picked = all.filter((w) => { const l = lowerL(w.word[0], w.lang); if (seen.has(l)) return false; seen.add(l); return true; }).slice(0, MAX_LETTERS);
    picked.sort((a, b) => a.word.localeCompare(b.word));
    return picked.map((w) => {
      const others = all.filter((x) => x.word !== w.word).map((x) => lowerL(x.word, x.lang));
      return { ...w, word: lowerL(w.word, w.lang), options: shuffle([lowerL(w.word, w.lang), ...shuffle(others).slice(0, 3)]) };
    });
  }, [q.data]);

  const [status, setStatus] = useState<St[]>([]);
  const [cursor, setCursor] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const st: St[] = status.length === rounds.length ? status : rounds.map(() => 'pending' as St);
  const open = st.some((s) => s === 'pending' || s === 'pass');
  const cur = rounds[cursor];
  const okCount = st.filter((s) => s === 'ok').length;

  const nextIndex = (from: number, s: St[]) => {
    const n = s.length;
    for (let k = 1; k <= n; k++) { const i = (from + k) % n; if (s[i] === 'pending') return i; }
    for (let k = 1; k <= n; k++) { const i = (from + k) % n; if (s[i] === 'pass') return i; }
    return from;
  };
  const settle = (res: St) => {
    const s = [...st]; s[cursor] = res; setStatus(s); setPicked(null);
    setCursor(nextIndex(cursor, s));
  };
  const answer = (opt: string) => {
    if (picked || !cur) return;
    setPicked(opt);
    setTimeout(() => settle(opt === cur.word ? 'ok' : 'bad'), 900);
  };
  const again = () => { setStatus([]); setCursor(0); setPicked(null); setSession((n) => n + 1); };

  const R = 92, C = 120;
  return (
    <GameFrame g={g} emoji="🔤" title={g.harfName} loading={q.isLoading} error={q.isError} empty={!q.isLoading && rounds.length < 4}>
      {open && cur ? (
        <View style={{ gap: spacing.md }}>
          <PromptCard>
            <Svg width={224} height={224} viewBox="0 0 240 240">
              {rounds.map((r, i) => {
                const a = (i / rounds.length) * Math.PI * 2 - Math.PI / 2;
                const x = C + R * Math.cos(a), y = C + R * Math.sin(a);
                return (
                  <G key={r.id}>
                    <Circle cx={x} cy={y} r={i === cursor ? 20 : 17} fill={FILL[st[i]]} stroke={i === cursor ? '#4C6FFF' : 'none'} strokeWidth={3} />
                    <SvgText x={x} y={y + 6} textAnchor="middle" fontSize="17" fontWeight="800" fill={st[i] === 'pending' ? '#1F2937' : '#FFFFFF'}>{upperL(r.word[0], r.lang)}</SvgText>
                  </G>
                );
              })}
            </Svg>
            <AnimatedMascot who="lexo" pose={picked ? (picked === cur.word ? 'mutlu' : 'saskin') : 'dusunuyor'} size={64} anim={picked ? (picked === cur.word ? 'bounce' : 'shake') : 'idle'} trigger={`${cursor}-${picked ?? ''}`} />
            <Text style={{ color: c.textSecondary, fontSize: 13, textAlign: 'center', marginTop: 4 }}>
              <Text style={{ fontWeight: '800', color: '#4C6FFF' }}>{upperL(cur.word[0], cur.lang)}  </Text>
              <Text style={{ fontWeight: '700', color: c.text }}>{cur.definition}</Text>
            </Text>
          </PromptCard>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {cur.options.map((o) => {
              const right = !!picked && o === cur.word;
              const wrong = picked === o && o !== cur.word;
              return (
                <Pressable key={o} disabled={!!picked} onPress={() => answer(o)}
                  style={{ width: '48%', paddingVertical: 12, borderRadius: 16, borderWidth: 1, alignItems: 'center',
                    backgroundColor: right ? '#22C55E' : wrong ? '#EF4444' : c.surface, borderColor: right ? '#22C55E' : wrong ? '#EF4444' : c.border }}>
                  <Text style={{ fontSize: 16, fontWeight: '800', color: right || wrong ? '#FFFFFF' : c.text }}>{o}</Text>
                </Pressable>
              );
            })}
          </View>
          <BigButton label={g.skip} color="#F97316" disabled={!!picked} onPress={() => !picked && settle('pass')} />
          {picked ? <Text style={{ textAlign: 'center', fontWeight: '700', color: picked === cur.word ? '#3B6D11' : '#DC2626' }}>{picked === cur.word ? g.correct : `${g.answerWas}: ${cur.word}`}</Text> : null}
        </View>
      ) : (
        <ResultCard g={g} emoji="🔤" title={g.harfDone} lines={[g.score.replace('{c}', String(okCount)).replace('{t}', String(rounds.length))]} color="#EA580C" onAgain={again} game="harf" score={okCount} total={rounds.length} />
      )}
    </GameFrame>
  );
}

export default withSource(HarfKidsScreen);
