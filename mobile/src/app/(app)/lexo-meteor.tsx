// src/app/(app)/lexo-meteor.tsx — "Kelime Meteoru" (C2, 26 Aralık 2026): düşen anlamı kelimesini yazarak yok et.
import React, { useEffect, useMemo, useState } from 'react';
import { Text, TextInput, View } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { useLocale } from '@/i18n';
import { useThemeColors } from '@/hooks/useThemeColors';
import { radius, spacing } from '@/constants/theme';
import { gamesT, lexoGamesApi, shuffle } from '@/api/lexoGames';
import { GameFrame, ResultCard, BigButton, PromptCard } from '@/components/lexo/GameFrame';
import { AnimatedMascot } from '@/components/lexo/AnimatedMascot';
import { withSource } from '@/components/lexo/SourcePicker';
import { gameSourceParam } from '@/store/gameSource';
import { playable } from '@/lib/gameText';
import { METEOR_TICK, newMeteorState, shootMeteor, stepMeteors, type MeteorState } from '@/lib/meteor';

const FIELD_H = 300;

function MeteorScreen() {
  const { locale } = useLocale();
  const g = gamesT(locale);
  const c = useThemeColors();
  const [session, setSession] = useState(0);
  const q = useQuery({ queryKey: ['lexo-game', 'meteor', session, gameSourceParam() ?? 'system'], queryFn: () => lexoGamesApi.pool(40), staleTime: Infinity, gcTime: 0 });
  const pool = useMemo(() => shuffle((q.data ?? []).filter((w) => playable(w.word, 2, gameSourceParam() ? 24 : 14, true))), [q.data]);
  const [playing, setPlaying] = useState(false);
  const [state, setState] = useState<MeteorState>(() => newMeteorState(0));
  const [now, setNow] = useState(0);
  const [text, setText] = useState('');
  const over = playing && state.lives <= 0;
  const running = playing && !over;

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      const t = Date.now();
      setNow(t);
      setState((s) => stepMeteors(s, pool, t));
    }, METEOR_TICK);
    return () => clearInterval(id);
  }, [running, pool]);

  const start = () => { const t = Date.now(); setNow(t); setState(newMeteorState(t)); setText(''); setPlaying(true); };
  const type = (v: string) => {
    const hit = shootMeteor(state, v, Date.now());
    if (hit) { setState(hit); setText(''); } else setText(v);
  };
  const again = () => { setPlaying(false); setSession((s) => s + 1); };

  return (
    <GameFrame g={g} emoji="☄️" title={g.meteorName} loading={q.isLoading} error={q.isError} empty={!q.isLoading && pool.length < 4}>
      {!playing ? (
        <PromptCard>
          <AnimatedMascot who="lexo" pose="bekliyor" size={100} anim="idle" />
          <Text style={{ fontSize: 18, fontWeight: '800', color: c.text, marginTop: spacing.sm }}>{g.ready}</Text>
          <Text style={{ color: c.textMuted, marginVertical: spacing.sm, textAlign: 'center' }}>{g.meteorDesc}</Text>
          <BigButton label={`${g.start} ▶`} color="#4338CA" onPress={start} style={{ alignSelf: 'stretch' }} />
        </PromptCard>
      ) : running ? (
        <View style={{ gap: spacing.sm }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Text style={{ color: c.text, fontWeight: '800' }}>☄️ {state.destroyed}</Text>
            <Text style={{ fontSize: 15 }}>{'❤️'.repeat(state.lives)}</Text>
          </View>
          <TextInput value={text} onChangeText={type} onSubmitEditing={() => setText('')} submitBehavior="submit" autoFocus
            placeholder={g.typeIt} placeholderTextColor={c.textMuted} autoCapitalize="none" autoCorrect={false}
            style={{ borderWidth: 1.5, borderColor: c.border, borderRadius: radius.lg, paddingHorizontal: spacing.md, paddingVertical: 10, fontSize: 18, fontWeight: '700', color: c.text, backgroundColor: c.surface }} />
          <View style={{ height: FIELD_H, overflow: 'hidden', borderRadius: radius.lg, backgroundColor: '#1E1B4B' }}>
            {state.meteors.map((mt) => (
              <View key={mt.key} style={{ position: 'absolute', left: `${mt.lane}%`, width: '46%', top: Math.min(1, (now - mt.born) / mt.dur) * (FIELD_H - 60), backgroundColor: '#FFF7ED', borderColor: '#FB923C', borderWidth: 2, borderRadius: radius.lg, padding: 6 }}>
                <Text numberOfLines={3} style={{ color: '#111827', fontSize: 12, fontWeight: '700', textAlign: 'center' }}>☄️ {mt.word.definition}</Text>
              </View>
            ))}
          </View>
        </View>
      ) : (
        <ResultCard g={g} emoji="🚀" title={g.meteorDone} lines={[`${g.gameOver} ☄️ ${state.destroyed}`]} color="#4338CA" onAgain={again} game="meteor" score={Math.min(state.destroyed, 20)} total={20} />
      )}
    </GameFrame>
  );
}

export default withSource(MeteorScreen);
