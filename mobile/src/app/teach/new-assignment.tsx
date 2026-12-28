// src/app/teach/new-assignment.tsx — Ödev ver: tür → içerik → sınıf → başlık ve teslim süresi.
import React, { useCallback, useState } from 'react';
import { View } from 'react-native';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { teachApi, type TeachType } from '@/api/teach';
import { wordSetsApi } from '@/api/wordSets';
import { TARGETS, TYPE_KEY } from '@/lib/teachTypes';
import { useTeachT } from '@/components/teach/shell';
import { Btn, Card, Chip, Input, Label } from '@/components/wordsets/ws';
import { ClassPicker, Muted, Screen, useAction } from '@/components/teacher/ui';

const TYPES = Object.keys(TYPE_KEY) as TeachType[];
const DAYS = [0, 1, 3, 7, 14]; // 0 = süresiz

export default function TeachNewAssignment() {
  const { classId: initial } = useLocalSearchParams<{ classId?: string }>();
  const { t, locale } = useTeachT();
  const qc = useQueryClient();
  const sets = useQuery({ queryKey: ['teach-word-sets'], queryFn: wordSetsApi.list });
  const { refetch } = sets;
  useFocusEffect(useCallback(() => { refetch(); }, [refetch]));
  const [type, setType] = useState<TeachType>('word_set');
  const [setId, setSetId] = useState('');
  const [path, setPath] = useState('');
  const [title, setTitle] = useState('');
  const [note, setNote] = useState('');
  const [days, setDays] = useState(7);
  const { busy, run } = useAction();
  const usable = (sets.data?.sets ?? []).filter((s) => s.count > 0);
  const ready = (type === 'word_set' ? !!setId : !!path) && title.trim().length >= 2;

  const due = (n: number) => { const d = new Date(); d.setDate(d.getDate() + n); d.setHours(23, 59, 0, 0); return d; };

  const publish = (classId: string) => run(async () => {
    const target = type === 'word_set' ? null : TARGETS[type].find((x) => x.path === path);
    const a = await teachApi.createAssignment({
      class_id: classId,
      type,
      title: title.trim(),
      instructions: note.trim() || null,
      payload: type === 'word_set' ? { set_id: setId } : { path, name: target?.label ?? (target?.key ? t[target.key] : '') },
      due_at: days ? due(days).toISOString() : null,
      user_ids: null,
    });
    setTitle('');
    setNote('');
    qc.invalidateQueries({ queryKey: ['teach-assignments'] });
    router.navigate(`/teach/results?id=${a.id}` as never);
  });

  return (
    <Screen title={t.newAssignment} back="/teach">
      <ClassPicker initial={initial}>
        {(classId) => (
          <View style={{ gap: 4 }}>
            <Label>{t.stepType}</Label>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
              {TYPES.map((x) => <Chip key={x} label={t[TYPE_KEY[x]]} on={type === x} onPress={() => { setType(x); setPath(''); }} />)}
            </View>
            <Label>{t.stepContent}</Label>
            {type === 'word_set' ? (
              <View style={{ gap: 8 }}>
                {usable.length === 0 ? <Muted>{t.noSets}</Muted> : (
                  <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
                    {usable.map((s) => <Chip key={s.id} label={`${s.name} (${s.count})`} on={setId === s.id} onPress={() => { setSetId(s.id); if (!title) setTitle(s.name); }} />)}
                  </View>
                )}
                <Btn ghost small label={t.makeSet} onPress={() => router.navigate('/(app)/word-set-new' as never)} />
              </View>
            ) : (
              <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
                {TARGETS[type].map((x) => {
                  const label = x.label ?? (x.key ? t[x.key] : x.path);
                  return <Chip key={x.path} label={label} on={path === x.path} onPress={() => { setPath(x.path); if (!title) setTitle(label); }} />;
                })}
              </View>
            )}
            <Label>{t.title}</Label>
            <Input value={title} onChangeText={setTitle} autoCap="sentences" />
            <Label>{t.instructions}</Label>
            <Input value={note} onChangeText={setNote} autoCap="sentences" multiline />
            <Label>{t.due}</Label>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
              {DAYS.map((n) => <Chip key={n} label={n ? due(n).toLocaleDateString(locale, { day: 'numeric', month: 'short' }) : '∞'} on={days === n} onPress={() => setDays(n)} />)}
            </View>
            <Card><Muted>{t.allClass}</Muted></Card>
            <Btn label={t.publish} disabled={busy || !ready} onPress={() => publish(classId)} />
          </View>
        )}
      </ClassPicker>
    </Screen>
  );
}
