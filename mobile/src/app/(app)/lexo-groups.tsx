// src/app/(app)/lexo-groups.tsx — "Günlük Dört Grup" (D1, 26 Aralık 2026). Web: web/src/app/(app)/lexo-games/groups/page.tsx
import React, { useEffect, useRef, useState } from 'react';
import { Pressable, Share, Text, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useQuery } from '@tanstack/react-query';
import { useLocale } from '@/i18n';
import { groupsT } from '@/i18n/groupsStrings';
import { useThemeColors } from '@/hooks/useThemeColors';
import { radius, spacing } from '@/constants/theme';
import { gamesT, lexoGamesApi } from '@/api/lexoGames';
import { GameFrame, BigButton, RewardLine } from '@/components/lexo/GameFrame';

const COLOR = '#7C3AED';
const MAX_MISTAKES = 4;
const TONES = ['#F59E0B', '#10B981', '#3B82F6', '#8B5CF6'];
const SQUARES = ['🟨', '🟩', '🟦', '🟪'];
type Saved = { found: string[]; mistakes: number; guesses: number[][] };
const EMPTY: Saved = { found: [], mistakes: 0, guesses: [] };
type Word = { text: string; meaning: string; group: number };

/** Gün içinde sabit karışık sıra; "Karıştır" tohumu değiştirir. */
function shuffled(words: Word[], seed: string): Word[] {
  const hash = (s: string) => { let h = 2166136261; for (let i = 0; i < s.length; i += 1) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; };
  return [...words].sort((a, b) => hash(seed + a.text) - hash(seed + b.text));
}

export default function GroupsScreen() {
  const { locale } = useLocale();
  const g = gamesT(locale);
  const t = groupsT(locale);
  const c = useThemeColors();
  const tried = useRef<string[]>([]);
  const [saved, setSaved] = useState<Saved>(EMPTY);
  const [ready, setReady] = useState<string | null>(null);
  const [picked, setPicked] = useState<string[]>([]);
  const [note, setNote] = useState('');
  const [mix, setMix] = useState(0);
  // XP yalnız bulmaca bu açılışta bitirildiyse bildirilir.
  const [justDone, setJustDone] = useState(false);
  const q = useQuery({ queryKey: ['lexo-game', 'groups', locale], queryFn: () => lexoGamesApi.groups(locale), staleTime: 60_000 });
  const groups = q.data?.groups ?? [];
  const key = q.data ? `lexis_groups_${q.data.date}_${q.data.lang}` : null;
  const all: Word[] = groups.flatMap((group, i) => group.words.map((w) => ({ ...w, group: i })));
  const won = groups.length > 0 && saved.found.length === groups.length;
  const over = won || saved.mistakes >= MAX_MISTAKES;
  const rest = shuffled(all.filter((w) => !saved.found.includes(groups[w.group].key)), `${q.data?.date}-${mix}`);

  useEffect(() => {
    if (!key) return;
    let alive = true;
    AsyncStorage.getItem(key)
      .then((raw) => { if (alive) { setSaved(raw ? (JSON.parse(raw) as Saved) : EMPTY); setReady(key); } })
      .catch(() => { if (alive) setReady(key); });
    return () => { alive = false; };
  }, [key]);
  const store = (next: Saved) => { setSaved(next); if (key) void AsyncStorage.setItem(key, JSON.stringify(next)).catch(() => {}); };

  const toggle = (text: string) => {
    setNote('');
    setPicked((p) => (p.includes(text) ? p.filter((x) => x !== text) : p.length < 4 ? [...p, text] : p));
  };
  const submit = () => {
    if (picked.length !== 4 || over) return;
    const guess = picked.map((text) => all.find((w) => w.text === text)!.group);
    // Aynı yanlış seçim ikinci kez hak götürmez.
    const signature = [...picked].sort().join('|');
    if (tried.current.includes(signature)) { setNote(t.wrong); return; }
    tried.current.push(signature);
    const most = Math.max(...guess.map((x) => guess.filter((y) => y === x).length));
    const next: Saved = { ...saved, guesses: [...saved.guesses, guess] };
    if (most === 4) { next.found = [...saved.found, groups[guess[0]].key]; setPicked([]); setNote(''); }
    else { next.mistakes = saved.mistakes + 1; setNote(most === 3 ? t.oneAway : t.wrong); }
    if (next.found.length === groups.length || next.mistakes >= MAX_MISTAKES) { setJustDone(true); setPicked([]); }
    store(next);
  };
  const result = () => `${g.groupsName} ${q.data?.date}\n${saved.guesses.map((row) => row.map((x) => SQUARES[x]).join('')).join('\n')}`;
  // Bulunanlar sırayla üstte; hak bitince kalanlar da açılır.
  const shownKeys = over ? [...saved.found, ...groups.map((x) => x.key).filter((k) => !saved.found.includes(k))] : saved.found;

  return (
    <GameFrame g={g} emoji="🧩" title={g.groupsName} noSource loading={q.isLoading || (!!key && ready !== key)} error={q.isError} empty={!q.isLoading && !q.isError && groups.length === 0} emptyText={g.empty}>
      <View style={{ gap: spacing.sm }}>
        {!over ? <Text style={{ color: c.textMuted }}>{t.intro}</Text> : null}
        {shownKeys.map((k) => {
          const i = groups.findIndex((x) => x.key === k);
          if (i < 0) return null;
          return (
            <View key={k} style={{ backgroundColor: TONES[i], borderRadius: radius.lg, padding: spacing.md, alignItems: 'center' }}>
              <Text style={{ color: '#FFFFFF', fontWeight: '800', fontSize: 15 }}>{t.cats[k] ?? k}</Text>
              <Text style={{ color: '#FFFFFF', textAlign: 'center' }}>{groups[i].words.map((w) => (w.meaning && w.meaning !== w.text ? `${w.text} (${w.meaning})` : w.text)).join(' · ')}</Text>
            </View>
          );
        })}

        {!over ? (
          <>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 8 }}>
              {rest.map((w) => {
                const on = picked.includes(w.text);
                return (
                  <Pressable key={w.text} accessibilityRole="button" accessibilityState={{ selected: on }} onPress={() => toggle(w.text)}
                    style={{ width: '23.5%', minHeight: 62, borderRadius: radius.lg, borderWidth: 1.5, borderColor: on ? COLOR : c.border, backgroundColor: on ? COLOR : c.surface, alignItems: 'center', justifyContent: 'center', padding: 4 }}>
                    <Text adjustsFontSizeToFit numberOfLines={2} style={{ color: on ? '#FFFFFF' : c.text, fontWeight: '700', fontSize: 14, textAlign: 'center' }}>{w.text}</Text>
                  </Pressable>
                );
              })}
            </View>
            <Text accessibilityLiveRegion="polite" style={{ color: c.text, fontWeight: '800', textAlign: 'center', minHeight: 20 }}>{note}</Text>
            <Text style={{ color: c.textMuted, textAlign: 'center' }}>{t.mistakes.replace('{n}', String(MAX_MISTAKES - saved.mistakes))}</Text>
            <BigButton label={t.submit} color={COLOR} disabled={picked.length !== 4} onPress={submit} />
            <View style={{ flexDirection: 'row', gap: spacing.sm }}>
              <BigButton label={t.shuffle} color="#64748B" onPress={() => setMix((n) => n + 1)} style={{ flex: 1 }} />
              <BigButton label={t.clear} color="#64748B" disabled={picked.length === 0} onPress={() => setPicked([])} style={{ flex: 1 }} />
            </View>
          </>
        ) : (
          <View style={{ alignItems: 'center', gap: spacing.sm, marginTop: spacing.sm }}>
            <Text style={{ color: c.text, fontSize: 20, fontWeight: '800', textAlign: 'center' }}>{won ? t.win : t.lose}</Text>
            {justDone ? <RewardLine g={g} game="groups" score={saved.found.length} total={4} /> : null}
            <Text style={{ fontSize: 18, textAlign: 'center' }}>{saved.guesses.map((row) => row.map((x) => SQUARES[x]).join('')).join('\n')}</Text>
            <BigButton label={t.share} color={COLOR} onPress={() => { void Share.share({ message: result() }); }} style={{ alignSelf: 'stretch' }} />
            <Text style={{ color: c.textMuted }}>{t.tomorrow}</Text>
          </View>
        )}
      </View>
    </GameFrame>
  );
}
