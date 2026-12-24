// src/app/(app)/word-set-study.tsx — set çalışma modları: kartlar, test, yazarak. Web: web/src/app/(app)/word-lab/sets/[id]/study/page.tsx
// Bir tur en fazla ROUND kart: önce az bilinenler (box küçük). Sonuçlar sunucuya Leitner kutusu olarak yazılır.
import React, { useEffect, useMemo, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useLocale } from '@/i18n';
import { fmtWS, wordSetT } from '@/i18n/wordSetStrings';
import { wordSetsApi, type WSItem } from '@/api/wordSets';
import { spacing } from '@/constants/theme';
import { Btn, Card, Input, WSShell, useWS } from '@/components/wordsets/ws';

const ROUND = 20;
const shuffle = <T,>(a: T[]): T[] => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const norm = (t: string) => t.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^\p{L}\p{N}\s]/gu, '').replace(/\s+/g, ' ').trim();
const accepts = (answer: string, meaning: string) => {
  const a = norm(answer);
  return !!a && meaning.split(/[\/,;]/).some((m) => norm(m) === a) || a === norm(meaning);
};

export default function WordSetStudy() {
  const { locale } = useLocale();
  const s = wordSetT(locale);
  const th = useWS();
  const qc = useQueryClient();
  const { id, mode } = useLocalSearchParams<{ id: string; mode: 'cards' | 'test' | 'type' }>();
  const q = useQuery({ queryKey: ['ws', id], queryFn: () => wordSetsApi.get(id) });
  const [round, setRound] = useState(0);
  const [i, setI] = useState(0);
  const [flip, setFlip] = useState(false);
  const [picked, setPicked] = useState<string | null>(null);
  const [typed, setTyped] = useState('');
  const [checked, setChecked] = useState<boolean | null>(null);
  const [results, setResults] = useState<{ item_id: string; correct: boolean }[]>([]);
  const [saved, setSaved] = useState(false);

  const deck: WSItem[] = useMemo(() => {
    const all = q.data?.items ?? [];
    return shuffle(all).sort((a, b) => a.box - b.box).slice(0, ROUND);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q.data?.id, round, q.isSuccess]);
  const cur = deck[i];
  const done = deck.length > 0 && i >= deck.length;
  const options = useMemo(() => {
    if (mode !== 'test' || !cur) return [];
    const others = shuffle((q.data?.items ?? []).filter((x) => x.id !== cur.id && x.meaning !== cur.meaning)).slice(0, 3).map((x) => x.meaning);
    return shuffle([cur.meaning, ...others]);
  }, [cur?.id, mode, q.data?.items]); // eslint-disable-line react-hooks/exhaustive-deps

  const answer = (correct: boolean) => {
    if (!cur) return;
    setResults((r) => [...r, { item_id: cur.id, correct }]);
  };
  const next = () => { setFlip(false); setPicked(null); setTyped(''); setChecked(null); setI((v) => v + 1); };
  const finish = async () => {
    if (saved || results.length === 0) return;
    setSaved(true);
    try { await wordSetsApi.progress(id, results); qc.invalidateQueries({ queryKey: ['ws', id] }); qc.invalidateQueries({ queryKey: ['ws-list'] }); } catch { /* çevrimdışıysa sessiz geç */ }
  };
  useEffect(() => { if (done && !saved) void finish(); }, [done]); // eslint-disable-line react-hooks/exhaustive-deps
  const restart = () => { setRound((r) => r + 1); setI(0); setResults([]); setSaved(false); setFlip(false); setPicked(null); setTyped(''); setChecked(null); };
  const score = results.filter((r) => r.correct).length;
  const title = mode === 'test' ? s.modeTest : mode === 'type' ? s.modeType : s.modeCards;

  return (
    <WSShell title={title} sub={q.data ? `${q.data.name}${deck.length ? ` · ${Math.min(i + 1, deck.length)}/${deck.length}` : ''}` : undefined} back={{ pathname: '/(app)/word-set', params: { id } }} loading={q.isLoading} error={q.isError} onRetry={() => q.refetch()}>
      {q.data && deck.length === 0 ? <Text style={{ color: th.muted }}>{s.emptySet}</Text> : null}
      {q.data && mode === 'test' && q.data.items.length < 4 ? <Text style={{ color: th.muted }}>{s.testNeed}</Text> : null}
      {done ? (
        <View style={{ alignItems: 'center', gap: spacing.md, paddingVertical: spacing.xl }}>
          <Text style={{ fontSize: 40 }}>🎉</Text>
          <Text style={{ color: th.text, fontSize: 22, fontWeight: '800' }}>{s.done}</Text>
          <Text style={{ color: th.muted, fontSize: 16 }}>{fmtWS(s.score, { c: score, n: results.length })}</Text>
          <Btn label={s.again} onPress={restart} />
          <Btn ghost label={s.study} onPress={() => router.replace({ pathname: '/(app)/word-set', params: { id } } as never)} />
        </View>
      ) : cur && !(mode === 'test' && q.data && q.data.items.length < 4) ? (
        <View style={{ gap: spacing.md }}>
          {mode === 'cards' ? (
            <>
              <Pressable accessibilityRole="button" onPress={() => setFlip((v) => !v)}>
                <Card accent>
                  <View style={{ minHeight: 180, alignItems: 'center', justifyContent: 'center', gap: 8 }}>
                    <Text style={{ color: th.text, fontSize: 28, fontWeight: '800', textAlign: 'center' }}>{flip ? cur.meaning : cur.term}</Text>
                    {flip && cur.example ? <Text style={{ color: th.muted, fontStyle: 'italic', textAlign: 'center' }}>{cur.example}</Text> : null}
                    {!flip ? <Text style={{ color: th.muted, fontSize: 12 }}>{s.flipHint}</Text> : null}
                  </View>
                </Card>
              </Pressable>
              {flip ? (
                <View style={{ flexDirection: 'row', gap: spacing.sm }}>
                  <View style={{ flex: 1 }}><Btn ghost label={s.iDont} onPress={() => { answer(false); next(); }} /></View>
                  <View style={{ flex: 1 }}><Btn label={s.iKnow} onPress={() => { answer(true); next(); }} /></View>
                </View>
              ) : null}
            </>
          ) : null}
          {mode === 'test' ? (
            <>
              <Card accent><Text style={{ color: th.text, fontSize: 26, fontWeight: '800', textAlign: 'center', paddingVertical: spacing.lg }}>{cur.term}</Text></Card>
              {options.map((o) => {
                const isRight = o === cur.meaning;
                const bg = picked === null ? th.surface : isRight ? th.good : picked === o ? th.bad : th.surface;
                return (
                  <Pressable key={o} accessibilityRole="button" disabled={picked !== null} onPress={() => { setPicked(o); answer(isRight); }}
                    style={{ padding: spacing.md, borderRadius: 14, borderWidth: 1, borderColor: th.border, backgroundColor: bg }}>
                    <Text style={{ color: picked !== null && (isRight || picked === o) ? '#fff' : th.text, fontWeight: '700' }}>{o}</Text>
                  </Pressable>
                );
              })}
              {picked !== null ? <Btn label={i + 1 >= deck.length ? s.done : '→'} onPress={next} /> : null}
            </>
          ) : null}
          {mode === 'type' ? (
            <>
              <Card accent><Text style={{ color: th.text, fontSize: 26, fontWeight: '800', textAlign: 'center', paddingVertical: spacing.lg }}>{cur.term}</Text></Card>
              <Input value={typed} onChangeText={setTyped} placeholder={s.typeAnswer} />
              {checked === null ? (
                <Btn label={s.check} disabled={!typed.trim()} onPress={() => { const ok = accepts(typed, cur.meaning); setChecked(ok); answer(ok); }} />
              ) : (
                <>
                  <Text style={{ color: checked ? th.good : th.bad, fontWeight: '800', fontSize: 16 }}>{checked ? '✓' : `✕  ${s.correctIs}: ${cur.meaning}`}</Text>
                  <Btn label={i + 1 >= deck.length ? s.done : '→'} onPress={next} />
                </>
              )}
            </>
          ) : null}
        </View>
      ) : null}
    </WSShell>
  );
}
