// src/app/(app)/word-set.tsx — Kelime seti detayı: kartlar, kelime ekle, yapıştır, çalış, böl, paylaş. Web: web/src/app/(app)/word-lab/sets/[id]/page.tsx
import React, { useState } from 'react';
import { Alert, Pressable, Share, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useLocale } from '@/i18n';
import { fmtWS, wordSetT } from '@/i18n/wordSetStrings';
import { wordSetsApi } from '@/api/wordSets';
import { parseWordList } from '@/lib/wordSetParse';
import { spacing } from '@/constants/theme';
import { Btn, Card, Chip, Input, Label, ProgressBar, WSShell, langLabel, useWS } from '@/components/wordsets/ws';
import { gameSourceT } from '@/i18n/gameSourceStrings';
import { setGameSource } from '@/store/gameSource';

const TYPES = ['noun', 'verb', 'adjective', 'adverb', 'other'] as const;

export default function WordSetDetail() {
  const { locale } = useLocale();
  const s = wordSetT(locale);
  const th = useWS();
  const qc = useQueryClient();
  const { id } = useLocalSearchParams<{ id: string }>();
  const q = useQuery({ queryKey: ['ws', id], queryFn: () => wordSetsApi.get(id) });
  const lst = useQuery({ queryKey: ['ws-list'], queryFn: wordSetsApi.list });
  const d = q.data;
  const [panel, setPanel] = useState<'' | 'add' | 'paste' | 'split' | 'rename' | 'plan'>('');
  const [term, setTerm] = useState('');
  const [meaning, setMeaning] = useState('');
  const [example, setExample] = useState('');
  const [wtype, setWtype] = useState<string | null>(null);
  const [paste, setPaste] = useState('');
  const [size, setSize] = useState('10');
  const [name, setName] = useState('');
  const refresh = () => { qc.invalidateQueries({ queryKey: ['ws', id] }); qc.invalidateQueries({ queryKey: ['ws-list'] }); };
  const typeLabel: Record<string, string> = { noun: s.typeNoun, verb: s.typeVerb, adjective: s.typeAdj, adverb: s.typeAdv, other: s.typeOther };
  const cards = parseWordList(paste);

  const add = useMutation({
    mutationFn: () => wordSetsApi.addItems(id, [{ term: term.trim(), meaning: meaning.trim(), example: example.trim() || null, word_type: wtype }]),
    onSuccess: () => { setTerm(''); setMeaning(''); setExample(''); setWtype(null); refresh(); },
  });
  const addMany = useMutation({
    mutationFn: () => wordSetsApi.addItems(id, cards),
    onSuccess: () => { setPaste(''); setPanel(''); refresh(); },
  });
  const delItem = useMutation({ mutationFn: (itemId: string) => wordSetsApi.removeItem(itemId), onSuccess: refresh });
  const rename = useMutation({ mutationFn: () => wordSetsApi.patch(id, { name: name.trim() }), onSuccess: () => { setPanel(''); refresh(); } });
  const movePlan = useMutation({ mutationFn: (planId: string | null) => wordSetsApi.patch(id, planId ? { plan_id: planId } : { clear_plan: true }), onSuccess: () => { setPanel(''); refresh(); } });
  const split = useMutation({
    mutationFn: () => wordSetsApi.split(id, Math.max(3, Math.min(100, parseInt(size, 10) || 10))),
    onSuccess: (r) => {
      qc.invalidateQueries({ queryKey: ['ws-list'] });
      Alert.alert(fmtWS(s.splitDone, { n: r.sets.length }), r.plan.name);
      router.replace({ pathname: '/(app)/word-set-plan', params: { id: r.plan.id } } as never);
    },
  });
  const autofill = useMutation({ mutationFn: () => wordSetsApi.autofill(id), onSuccess: (r) => { Alert.alert(fmtWS(s.autofillDone, { n: r.filled })); refresh(); } });
  const toWords = useMutation({ mutationFn: () => wordSetsApi.toWords(id), onSuccess: (r) => Alert.alert(fmtWS(s.toWordsDone, { n: r.added })) });
  const share = useMutation({
    mutationFn: () => wordSetsApi.share(id),
    onSuccess: (r) => { refresh(); Share.share({ message: r.share_code }).catch(() => undefined); },
  });
  const unshare = useMutation({ mutationFn: () => wordSetsApi.unshare(id), onSuccess: refresh });
  const remove = useMutation({
    mutationFn: () => wordSetsApi.remove(id),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['ws-list'] }); router.replace('/(app)/word-sets' as never); },
  });
  const study = (mode: 'cards' | 'test' | 'type') => router.push({ pathname: '/(app)/word-set-study', params: { id, mode } } as never);
  const toggle = (p: typeof panel) => setPanel((v) => (v === p ? '' : p));

  return (
    <WSShell title={d?.name ?? ''} sub={d ? `${langLabel(d.source_lang)} → ${langLabel(d.target_lang)} · ${fmtWS(s.cardsN, { n: d.items.length })} · ${fmtWS(s.known, { k: d.known, n: d.items.length })}` : undefined} back="/(app)/word-sets" loading={q.isLoading} error={q.isError} onRetry={() => q.refetch()}>
      {d ? (
        <View style={{ gap: spacing.sm }}>
          <ProgressBar value={d.known} total={d.items.length} />
          <Label>{s.study}</Label>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
            <Btn label={s.modeCards} disabled={d.items.length < 1} onPress={() => study('cards')} />
            <Btn label={s.modeTest} disabled={d.items.length < 4} onPress={() => study('test')} />
            <Btn label={s.modeType} disabled={d.items.length < 1} onPress={() => study('type')} />
          </View>
          <Btn label={`🎮 ${gameSourceT(locale).playWith}`} disabled={d.items.length < 4} onPress={() => { setGameSource({ kind: 'set', id: d.id, name: d.name }); router.push('/(app)/lexo-games' as never); }} />
          {d.items.length < 4 ? <Text style={{ color: th.muted, fontSize: 12 }}>{gameSourceT(locale).needMore}</Text> : null}
          {d.items.length > 0 && d.items.length < 4 ? <Text style={{ color: th.muted, fontSize: 12 }}>{s.testNeed}</Text> : null}

          <Label>{s.addWord}</Label>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
            <Btn small ghost label={`+ ${s.addWord}`} onPress={() => toggle('add')} />
            <Btn small ghost label={s.pasteBtn} onPress={() => toggle('paste')} />
          </View>
          {panel === 'add' ? (
            <Card>
              <Input value={term} onChangeText={setTerm} placeholder={s.term} />
              <View style={{ height: 8 }} />
              <Input value={meaning} onChangeText={setMeaning} placeholder={s.meaning} />
              <View style={{ height: 8 }} />
              <Input value={example} onChangeText={setExample} placeholder={s.example} />
              <Label>{s.wtype}</Label>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
                {TYPES.map((t) => <Chip key={t} label={typeLabel[t]} on={wtype === t} onPress={() => setWtype(wtype === t ? null : t)} />)}
              </View>
              <Btn label={s.save} disabled={!term.trim() || !meaning.trim() || add.isPending} onPress={() => add.mutate()} />
            </Card>
          ) : null}
          {panel === 'paste' ? (
            <Card>
              <Text style={{ color: th.muted, fontSize: 12, marginBottom: 6 }}>{s.importHint}</Text>
              <Input value={paste} onChangeText={setPaste} placeholder={'apple - elma\nbook - kitap'} multiline />
              {cards.length > 0 ? <Text style={{ color: th.good, fontWeight: '700', marginVertical: 6 }}>{fmtWS(s.importFound, { n: cards.length })}</Text> : null}
              <Btn label={s.importAdd} disabled={cards.length === 0 || addMany.isPending} onPress={() => addMany.mutate()} />
            </Card>
          ) : null}

          <Label>{fmtWS(s.cardsN, { n: d.items.length })}</Label>
          {d.items.length === 0 ? <Text style={{ color: th.muted }}>{s.emptySet}</Text> : null}
          {d.items.map((it) => (
            <Card key={it.id}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <View style={{ flex: 1 }}>
                  <Text style={{ color: th.text, fontWeight: '800', fontSize: 16 }}>{it.term}{it.word_type ? <Text style={{ color: th.muted, fontSize: 12, fontWeight: '600' }}>{`  ${typeLabel[it.word_type] ?? it.word_type}`}</Text> : null}</Text>
                  <Text style={{ color: th.text }}>{it.meaning}</Text>
                  {it.example ? <Text style={{ color: th.muted, fontSize: 12, fontStyle: 'italic' }}>{it.example}</Text> : null}
                </View>
                <Text style={{ color: it.box >= 3 ? th.good : th.muted, fontSize: 18 }}>{it.box >= 3 ? '✓' : '○'}</Text>
                <Pressable accessibilityRole="button" accessibilityLabel={s.del} hitSlop={10} onPress={() => delItem.mutate(it.id)}>
                  <Text style={{ color: th.bad, fontSize: 18, fontWeight: '800' }}>✕</Text>
                </Pressable>
              </View>
            </Card>
          ))}

          <Label>{s.setName}</Label>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
            <Btn small ghost label={s.autofill} disabled={d.items.length === 0 || autofill.isPending} onPress={() => autofill.mutate()} />
            <Btn small ghost label={s.toWords} disabled={d.items.length === 0 || toWords.isPending} onPress={() => toWords.mutate()} />
            <Btn small ghost label={s.split} disabled={d.items.length < 4} onPress={() => toggle('split')} />
            <Btn small ghost label={s.moveToPlan} onPress={() => toggle('plan')} />
            <Btn small ghost label={s.rename} onPress={() => { setName(d.name); toggle('rename'); }} />
            {!th.kid ? (d.share_code
              ? <Btn small ghost label={s.shareStop} onPress={() => unshare.mutate()} />
              : <Btn small ghost label={s.share} disabled={share.isPending} onPress={() => share.mutate()} />) : null}
            <Btn small ghost danger label={s.del} onPress={() => Alert.alert(s.delConfirm, d.name, [{ text: s.cancel, style: 'cancel' }, { text: s.del, style: 'destructive', onPress: () => remove.mutate() }])} />
          </View>
          {!th.kid && d.share_code ? (
            <Card accent>
              <Text style={{ color: th.muted, fontSize: 12 }}>{s.shareCode}</Text>
              <Text selectable style={{ color: th.text, fontSize: 24, fontWeight: '800', letterSpacing: 2 }}>{d.share_code}</Text>
              <View style={{ height: 6 }} />
              <Btn small label={s.share} onPress={() => Share.share({ message: d.share_code ?? '' }).catch(() => undefined)} />
            </Card>
          ) : null}
          {panel === 'split' ? (
            <Card>
              <Text style={{ color: th.muted, marginBottom: 6 }}>{s.splitSub}</Text>
              <Input value={size} onChangeText={(t) => setSize(t.replace(/[^0-9]/g, ''))} placeholder="10" />
              <View style={{ height: 8 }} />
              <Btn label={s.splitDo} disabled={split.isPending} onPress={() => split.mutate()} />
            </Card>
          ) : null}
          {panel === 'rename' ? (
            <Card>
              <Input value={name} onChangeText={setName} placeholder={s.setName} autoCap="sentences" />
              <View style={{ height: 8 }} />
              <Btn label={s.save} disabled={!name.trim() || rename.isPending} onPress={() => rename.mutate()} />
            </Card>
          ) : null}
          {panel === 'plan' ? (
            <Card>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
                <Chip label={s.planNone} on={!d.plan} onPress={() => movePlan.mutate(null)} />
                {(lst.data?.plans ?? []).map((p) => <Chip key={p.id} label={p.name} on={d.plan?.id === p.id} onPress={() => movePlan.mutate(p.id)} />)}
              </View>
            </Card>
          ) : null}
        </View>
      ) : null}
    </WSShell>
  );
}
