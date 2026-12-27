'use client';

// Sınıf seçimi isteyen Teach sayfaları (ders programı, çalışma programı).
import { useState, type ReactNode } from 'react';
import { teachApi } from '@/lib/teachApi';
import { ErrorNote, Note, Panel, fieldClass, useLoad, useTeachT } from '@/components/teach/ui';

const load = async () => (await teachApi.classes()).filter((c) => !c.archived);

export function ClassPicker({ children }: { children: (classId: string) => ReactNode }) {
  const { t } = useTeachT();
  const { data, error } = useLoad(load, t.error);
  const [picked, setPicked] = useState('');
  if (error) return <ErrorNote>{error}</ErrorNote>;
  if (!data) return <Note>{t.loading}</Note>;
  if (data.length === 0) return <Panel><Note>{t.noClasses}</Note></Panel>;
  const id = picked || data[0].id;
  return (
    <div className="space-y-4">
      <select className={`${fieldClass} max-w-xs`} aria-label={t.klass} value={id} onChange={(e) => setPicked(e.target.value)}>
        {data.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
      </select>
      {children(id)}
    </div>
  );
}
