// src/app/teach/attendance.tsx — Bugünün yoklaması.
import React, { useState } from 'react';
import { View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { teachApi, type AttendanceStatus } from '@/api/teach';
import { teachClassT } from '@/i18n/teacherClassStrings';
import { useTeachT } from '@/components/teach/shell';
import { Btn, Card, Chip, ProgressBar } from '@/components/wordsets/ws';
import { ClassPicker, Empty, Muted, Screen, Strong, useAction } from '@/components/teacher/ui';

const STATUS: AttendanceStatus[] = ['present', 'late', 'excused', 'absent'];
const pad = (n: number) => String(n).padStart(2, '0');
const today = () => { const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };

function Sheet({ classId }: { classId: string }) {
  const { t, locale } = useTeachT();
  const c = teachClassT(locale);
  const day = today();
  const q = useQuery({ queryKey: ['teach-attendance', classId, day], queryFn: () => teachApi.attendance(classId, day) });
  const [marks, setMarks] = useState<Record<string, AttendanceStatus>>({});
  const [saved, setSaved] = useState(false);
  const { busy, run } = useAction();
  if (q.isError) return <Btn label={t.again} onPress={() => q.refetch()} />;
  if (!q.data) return <Muted>{t.loading}</Muted>;
  if (q.data.length === 0) return <Empty text={t.noStudents} />;
  const value = (id: string, stored: AttendanceStatus | null) => marks[id] ?? stored;
  const marked = q.data.filter((r) => value(r.user_id, r.status)).length;
  const save = () => run(async () => {
    await teachApi.saveAttendance(classId, day, q.data!.flatMap((r) => {
      const status = value(r.user_id, r.status);
      return status ? [{ user_id: r.user_id, status }] : [];
    }));
    setSaved(true);
    await q.refetch();
  });
  return (
    <View style={{ gap: 8 }}>
      <Muted>{new Date().toLocaleDateString(locale, { weekday: 'long', day: 'numeric', month: 'long' })} · {marked}/{q.data.length}</Muted>
      <ProgressBar value={marked} total={q.data.length} />
      <Btn ghost small label={c.allPresent} onPress={() => { setMarks(Object.fromEntries(q.data!.map((r) => [r.user_id, 'present' as const]))); setSaved(false); }} />
      {q.data.map((r) => (
        <Card key={r.user_id}>
          <Strong>{r.username ?? '—'}</Strong>
          <Muted>{c.absent}: {r.absent_total} · {c.late}: {r.late_total}</Muted>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: 8 }}>
            {STATUS.map((s) => <Chip key={s} label={c[s]} on={value(r.user_id, r.status) === s} onPress={() => { setMarks((m) => ({ ...m, [r.user_id]: s })); setSaved(false); }} />)}
          </View>
        </Card>
      ))}
      <Btn label={saved ? c.saved : c.save} disabled={busy || marked === 0} onPress={save} />
    </View>
  );
}

export default function TeachAttendance() {
  const { classId } = useLocalSearchParams<{ classId?: string }>();
  const { t } = useTeachT();
  return (
    <Screen title={t.attendance} back="/teach">
      <ClassPicker initial={classId}>{(id) => <Sheet classId={id} />}</ClassPicker>
    </Screen>
  );
}
