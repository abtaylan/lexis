// src/app/teach/classes.tsx — Sınıflar: liste ve yeni sınıf.
import React, { useCallback, useState } from 'react';
import { router, useFocusEffect } from 'expo-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { teachApi } from '@/api/teach';
import { useTeachT } from '@/components/teach/shell';
import { Btn, Card, Chip, Input, Label, LangPicker, langLabel } from '@/components/wordsets/ws';
import { Empty, Muted, Screen, Strong, useAction } from '@/components/teacher/ui';
import { View } from 'react-native';

export default function TeachClasses() {
  const { t } = useTeachT();
  const qc = useQueryClient();
  const q = useQuery({ queryKey: ['teach-classes'], queryFn: teachApi.classes });
  const me = useQuery({ queryKey: ['teach-me'], queryFn: teachApi.me });
  const { refetch } = q;
  useFocusEffect(useCallback(() => { refetch(); }, [refetch]));
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [lang, setLang] = useState('en');
  const [orgId, setOrgId] = useState('');
  const { busy, run } = useAction();
  const orgs = (me.data?.organizations ?? []).filter((o) => o.active && ['owner', 'admin', 'teacher'].includes(o.role));
  const org = orgs.find((o) => o.id === orgId) ?? orgs[0];
  const classes = (q.data ?? []).filter((c) => !c.archived);

  const create = () => run(async () => {
    await teachApi.createClass({ org_id: org!.id, name: name.trim(), target_language: lang, level: null, exam_type: null });
    setName('');
    setOpen(false);
    qc.invalidateQueries({ queryKey: ['teach-classes'] });
  });

  return (
    <Screen title={t.classList} back="/teach" loading={q.isLoading} error={q.isError} onRetry={() => q.refetch()} refreshing={q.isRefetching} onRefresh={() => q.refetch()}>
      {!org && me.data ? <Empty text={t.noOrg} /> : null}
      {org ? <Btn label={t.newClass} ghost={open} onPress={() => setOpen(!open)} /> : null}
      {open && org ? (
        <Card accent>
          {orgs.length > 1 ? <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>{orgs.map((o) => <Chip key={o.id} label={o.name} on={o.id === org.id} onPress={() => setOrgId(o.id)} />)}</View> : null}
          <Label>{t.className}</Label>
          <Input value={name} onChangeText={setName} placeholder="9-A" autoCap="sentences" />
          <Label>{t.language}</Label>
          <LangPicker value={lang} onChange={setLang} />
          <Btn label={t.create} disabled={busy || name.trim().length < 2} onPress={create} />
        </Card>
      ) : null}
      {classes.length === 0 && !open ? <Empty text={t.noClasses} /> : null}
      {classes.map((c) => (
        <Card key={c.id} onPress={() => router.navigate(`/teach/class?id=${c.id}` as never)}>
          <Strong>{c.name}</Strong>
          <Muted>{langLabel(c.target_language)} · {t.students}: {c.student_count ?? 0}</Muted>
        </Card>
      ))}
    </Screen>
  );
}
