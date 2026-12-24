// src/app/(app)/word-set-new.tsx — yeni kelime seti (ad + diller + isteğe bağlı liste yapıştırma). Web: web/src/app/(app)/word-lab/sets/new/page.tsx
import React, { useState } from 'react';
import { Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useLocale } from '@/i18n';
import { useAuth } from '@/store/auth';
import { fmtWS, wordSetT } from '@/i18n/wordSetStrings';
import { wordSetsApi } from '@/api/wordSets';
import { parseWordList } from '@/lib/wordSetParse';
import { spacing } from '@/constants/theme';
import { Btn, Input, LangPicker, Label, WSShell, useWS } from '@/components/wordsets/ws';

export default function WordSetNew() {
  const { locale } = useLocale();
  const s = wordSetT(locale);
  const th = useWS();
  const qc = useQueryClient();
  const { user } = useAuth();
  const { plan_id } = useLocalSearchParams<{ plan_id?: string }>();
  const learn = ((user as { learning_lang?: string } | null)?.learning_lang) || 'en';
  const [name, setName] = useState('');
  const [src, setSrc] = useState<string>(learn);
  const [tgt, setTgt] = useState<string>(learn === locale ? (locale === 'en' ? 'tr' : 'en') : locale);
  const [text, setText] = useState('');
  const cards = parseWordList(text);

  const create = useMutation({
    mutationFn: () => wordSetsApi.create({ name: name.trim(), source_lang: src, target_lang: tgt, plan_id: plan_id || null, items: cards }),
    onSuccess: (r) => {
      qc.invalidateQueries({ queryKey: ['ws-list'] });
      router.replace({ pathname: '/(app)/word-set', params: { id: r.id } } as never);
    },
  });

  return (
    <WSShell title={s.newSet} back={plan_id ? { pathname: '/(app)/word-set-plan', params: { id: plan_id } } : '/(app)/word-sets'}>
      <Label>{s.setName}</Label>
      <Input value={name} onChangeText={setName} placeholder={s.setName} autoCap="sentences" />
      <Label>{s.wordLang}</Label>
      <LangPicker value={src} onChange={setSrc} />
      <Label>{s.meaningLang}</Label>
      <LangPicker value={tgt} onChange={setTgt} />
      <Label>{s.importTitle}</Label>
      <Text style={{ color: th.muted, fontSize: 12, marginBottom: 6 }}>{s.importHint}</Text>
      <Input value={text} onChangeText={setText} placeholder={'apple - elma\nbook - kitap'} multiline />
      {cards.length > 0 ? <Text style={{ color: th.good, fontWeight: '700', marginTop: 6 }}>{fmtWS(s.importFound, { n: cards.length })}</Text> : null}
      <View style={{ height: spacing.lg }} />
      <Btn label={s.create} disabled={!name.trim() || src === tgt || create.isPending} onPress={() => create.mutate()} />
    </WSShell>
  );
}
