// src/app/(app)/word-set-plan.tsx — bir Çalışma Planı: içindeki setler. Web: web/src/app/(app)/word-lab/plans/[id]/page.tsx
import React, { useState } from 'react';
import { Alert, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useLocale } from '@/i18n';
import { fmtWS, wordSetT } from '@/i18n/wordSetStrings';
import { wordSetsApi } from '@/api/wordSets';
import { spacing } from '@/constants/theme';
import { Btn, Card, Input, Label, ProgressBar, WSShell, langLabel, useWS } from '@/components/wordsets/ws';

export default function WordSetPlan() {
  const { locale } = useLocale();
  const s = wordSetT(locale);
  const th = useWS();
  const qc = useQueryClient();
  const { id } = useLocalSearchParams<{ id: string }>();
  const q = useQuery({ queryKey: ['ws-list'], queryFn: wordSetsApi.list });
  const plan = q.data?.plans.find((p) => p.id === id);
  const sets = (q.data?.sets ?? []).filter((x) => x.plan_id === id);
  const loose = (q.data?.sets ?? []).filter((x) => !x.plan_id);
  const [name, setName] = useState('');
  const [editing, setEditing] = useState(false);
  const [moving, setMoving] = useState(false);

  const rename = useMutation({
    mutationFn: () => wordSetsApi.renamePlan(id, name.trim()),
    onSuccess: () => { setEditing(false); qc.invalidateQueries({ queryKey: ['ws-list'] }); },
  });
  const remove = useMutation({
    mutationFn: () => wordSetsApi.removePlan(id),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['ws-list'] }); router.replace('/(app)/word-sets' as never); },
  });
  const move = useMutation({
    mutationFn: (setId: string) => wordSetsApi.patch(setId, { plan_id: id }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['ws-list'] }),
  });

  return (
    <WSShell title={plan?.name ?? s.plans} sub={plan ? fmtWS(s.usage, { s: plan.set_count, c: plan.count }) : undefined} back="/(app)/word-sets" loading={q.isLoading} error={q.isError} onRetry={() => q.refetch()}>
      <View style={{ gap: spacing.sm }}>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
          <Btn label={`+ ${s.newSet}`} onPress={() => router.push({ pathname: '/(app)/word-set-new', params: { plan_id: id } } as never)} />
          {loose.length > 0 ? <Btn ghost label={s.moveToPlan} onPress={() => setMoving((v) => !v)} /> : null}
          <Btn ghost label={s.rename} onPress={() => { setName(plan?.name ?? ''); setEditing((v) => !v); }} />
          <Btn ghost danger label={s.del} onPress={() => Alert.alert(s.delConfirm, plan?.name, [{ text: s.cancel, style: 'cancel' }, { text: s.del, style: 'destructive', onPress: () => remove.mutate() }])} />
        </View>
        {editing ? (
          <Card>
            <Input value={name} onChangeText={setName} placeholder={s.planName} autoCap="sentences" />
            <View style={{ height: spacing.sm }} />
            <Btn label={s.save} disabled={!name.trim() || rename.isPending} onPress={() => rename.mutate()} />
          </Card>
        ) : null}
        {moving ? (
          <Card>
            <Label>{s.moveToPlan}</Label>
            {loose.map((x) => (
              <View key={x.id} style={{ marginBottom: 6 }}><Btn small ghost label={x.name} onPress={() => move.mutate(x.id)} /></View>
            ))}
          </Card>
        ) : null}
        <Label>{s.planSets}</Label>
        {sets.length === 0 ? <Text style={{ color: th.muted }}>{s.noSets}</Text> : null}
        {sets.map((x) => (
          <Card key={x.id} onPress={() => router.push({ pathname: '/(app)/word-set', params: { id: x.id } } as never)}>
            <Text style={{ color: th.text, fontWeight: '800', fontSize: 16 }}>{x.name}</Text>
            <Text style={{ color: th.muted, fontSize: 12 }}>{langLabel(x.source_lang)} → {langLabel(x.target_lang)} · {fmtWS(s.cardsN, { n: x.count })} · {fmtWS(s.known, { k: x.known, n: x.count })}</Text>
            <ProgressBar value={x.known} total={x.count} />
          </Card>
        ))}
      </View>
    </WSShell>
  );
}
