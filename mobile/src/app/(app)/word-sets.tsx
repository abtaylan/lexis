// src/app/(app)/word-sets.tsx — "Kelime Setlerim" ana ekranı (Pekiştir > Kelime Setlerim, 24 Aralık 2026). Web: web/src/app/(app)/word-lab/sets/page.tsx
// Çalışma Planları (set grupları) + planı olmayan setler. Çocuk modunda "Kelime Kutum" adıyla, paylaşım/kod özellikleri olmadan açılır.
import React, { useMemo, useState } from 'react';
import { Alert, Text, View } from 'react-native';
import { router } from 'expo-router';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useLocale } from '@/i18n';
import { fmtWS, wordSetT } from '@/i18n/wordSetStrings';
import { wordSetsApi, type WSSet } from '@/api/wordSets';
import { spacing } from '@/constants/theme';
import { Btn, Card, Input, Label, ProgressBar, WSShell, langLabel, useWS } from '@/components/wordsets/ws';
import { FilterBar, MoreButton } from '@/components/wordsets/FilterBar';

export default function WordSetsHome() {
  const { locale } = useLocale();
  const s = wordSetT(locale);
  const th = useWS();
  const qc = useQueryClient();
  const q = useQuery({ queryKey: ['ws-list'], queryFn: wordSetsApi.list });
  const [planName, setPlanName] = useState('');
  const [showPlan, setShowPlan] = useState(false);
  const [code, setCode] = useState('');
  const [showJoin, setShowJoin] = useState(false);

  const mkPlan = useMutation({
    mutationFn: () => wordSetsApi.createPlan(planName.trim()),
    onSuccess: () => { setPlanName(''); setShowPlan(false); qc.invalidateQueries({ queryKey: ['ws-list'] }); },
  });
  const join = useMutation({
    mutationFn: () => wordSetsApi.join(code.trim()),
    onSuccess: (r) => { setCode(''); setShowJoin(false); qc.invalidateQueries({ queryKey: ['ws-list'] }); Alert.alert(s.joined, r.name); },
    onError: () => Alert.alert(s.err),
  });

  const d = q.data;
  const PAGE = 12;
  const [fq, setFq] = useState('');
  const [status, setStatus] = useState('all');
  const [planF, setPlanF] = useState('all');
  const [sort, setSort] = useState('list');
  const [limit, setLimit] = useState(PAGE);
  const resetF = () => { setFq(''); setStatus('all'); setPlanF('all'); setSort('list'); setLimit(PAGE); };
  const done = (x: WSSet) => x.count > 0 && x.known >= x.count;
  const flat = planF !== 'all' || !!fq.trim() || status !== 'all' || sort !== 'list';
  const listed = useMemo(() => {
    const n = fq.trim().toLowerCase();
    let r = (d?.sets ?? []).filter((x) => {
      if (!flat && x.plan_id) return false; // varsayılan görünümde planlı setler plan kartının içinde
      if (n && !x.name.toLowerCase().includes(n)) return false;
      if (planF === 'none' && x.plan_id) return false;
      if (planF !== 'all' && planF !== 'none' && x.plan_id !== planF) return false;
      if (status === 'new' && x.known > 0) return false;
      if (status === 'todo' && done(x)) return false;
      if (status === 'done' && !done(x)) return false;
      return true;
    });
    if (sort === 'az') r = [...r].sort((a, b) => a.name.localeCompare(b.name, 'tr'));
    else if (sort === 'cards') r = [...r].sort((a, b) => b.count - a.count);
    else if (sort === 'progress') r = [...r].sort((a, b) => (a.count ? a.known / a.count : 0) - (b.count ? b.known / b.count : 0));
    return r;
  }, [d, fq, status, planF, sort, flat]);
  const loose = listed.slice(0, limit);
  const title = th.kid ? s.kidTitle : s.title;
  const open = (id: string) => router.push({ pathname: '/(app)/word-set', params: { id } } as never);

  return (
    <WSShell title={title} sub={s.sub} back="/(app)/dashboard" loading={q.isLoading} error={q.isError} onRetry={() => q.refetch()}>
      {d ? (
        <View style={{ gap: spacing.md }}>
          <Text style={{ color: th.muted, fontSize: 12 }}>{fmtWS(s.usage, { s: d.used.sets, c: d.used.cards })}</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
            <Btn label={`+ ${s.newSet}`} onPress={() => router.push('/(app)/word-set-new' as never)} />
            <Btn ghost label={`+ ${s.newPlan}`} onPress={() => setShowPlan((v) => !v)} />
            {!th.kid ? <Btn ghost label={s.join} onPress={() => setShowJoin((v) => !v)} /> : null}
          </View>
          {showPlan ? (
            <Card>
              <Input value={planName} onChangeText={setPlanName} placeholder={s.planName} autoCap="sentences" />
              <View style={{ height: spacing.sm }} />
              <Btn label={s.create} disabled={!planName.trim() || mkPlan.isPending} onPress={() => mkPlan.mutate()} />
            </Card>
          ) : null}
          {showJoin && !th.kid ? (
            <Card>
              <Text style={{ color: th.muted, marginBottom: 6 }}>{s.joinHint}</Text>
              <Input value={code} onChangeText={(t) => setCode(t.toUpperCase())} placeholder="ABCD2345" />
              <View style={{ height: spacing.sm }} />
              <Btn label={s.join} disabled={code.trim().length < 6 || join.isPending} onPress={() => join.mutate()} />
            </Card>
          ) : null}

          {d.sets.length === 0 && d.plans.length === 0 ? (
            <View style={{ alignItems: 'center', paddingVertical: spacing.xl, gap: 4 }}>
              <Text style={{ color: th.text, fontWeight: '800' }}>{s.noSets}</Text>
              <Text style={{ color: th.muted, textAlign: 'center' }}>{s.noSetsHint}</Text>
            </View>
          ) : null}

          {d.sets.length > 0 ? (
            <FilterBar q={fq} onQ={(v) => { setFq(v); setLimit(PAGE); }} placeholder="🔎" shown={loose.length} total={listed.length} unit={s.sets.toLowerCase()} onReset={resetF}
              groups={[
                { title: '', value: status, onChange: (v) => { setStatus(v); setLimit(PAGE); }, options: [
                  { key: 'all', label: '•', count: d.sets.length }, { key: 'new', label: '🆕', count: d.sets.filter((x) => x.known === 0).length },
                  { key: 'todo', label: '⏳', count: d.sets.filter((x) => !done(x)).length }, { key: 'done', label: '✅', count: d.sets.filter(done).length }] },
                { title: s.plans, value: planF, onChange: (v) => { setPlanF(v); setLimit(PAGE); }, options: [{ key: 'all', label: '•' }, { key: 'none', label: '∅' }, ...d.plans.map((p) => ({ key: p.id, label: p.name }))] },
                { title: '↕', value: sort, onChange: setSort, options: [{ key: 'list', label: '•' }, { key: 'az', label: 'A→Z' }, { key: 'cards', label: '#' }, { key: 'progress', label: '%' }] },
              ]} />
          ) : null}

          {!flat && d.plans.length > 0 ? (
            <View style={{ gap: spacing.sm }}>
              <Label>{th.kid ? s.kidPlans : s.plans}</Label>
              {d.plans.map((p) => (
                <Card key={p.id} accent onPress={() => router.push({ pathname: '/(app)/word-set-plan', params: { id: p.id } } as never)}>
                  <Text style={{ color: th.text, fontWeight: '800', fontSize: 16 }}>{p.name}</Text>
                  <Text style={{ color: th.muted, fontSize: 12 }}>{fmtWS(s.usage, { s: p.set_count, c: p.count })} · {fmtWS(s.known, { k: p.known, n: p.count })}</Text>
                  <ProgressBar value={p.known} total={p.count} />
                </Card>
              ))}
            </View>
          ) : null}

          {loose.length > 0 ? (
            <View style={{ gap: spacing.sm }}>
              <Label>{s.sets}</Label>
              {loose.map((x) => (
                <Card key={x.id} onPress={() => open(x.id)}>
                  <Text style={{ color: th.text, fontWeight: '800', fontSize: 16 }}>{x.name}</Text>
                  <Text style={{ color: th.muted, fontSize: 12 }}>{langLabel(x.source_lang)} → {langLabel(x.target_lang)} · {fmtWS(s.cardsN, { n: x.count })} · {fmtWS(s.known, { k: x.known, n: x.count })}</Text>
                  <ProgressBar value={x.known} total={x.count} />
                </Card>
              ))}
              <MoreButton shown={loose.length} total={listed.length} step={PAGE} onMore={() => setLimit((l) => l + PAGE)} unit={s.sets.toLowerCase()} />
            </View>
          ) : null}
        </View>
      ) : null}
    </WSShell>
  );
}
