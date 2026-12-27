'use client';

// Analiz sayfalarının ortak iskeleti: sınıf seç, analiz verisini getir.
import { useCallback, type ReactNode } from 'react';
import { teachApi, type TeachAnalytics } from '@/lib/teachApi';
import { ClassPicker } from '@/components/teach/ClassPicker';
import { ErrorNote, Note, useLoad, useTeachT } from '@/components/teach/ui';

function Loader({ classId, children }: { classId: string; children: (data: TeachAnalytics) => ReactNode }) {
  const { t } = useTeachT();
  const load = useCallback(() => teachApi.analytics(classId), [classId]);
  const { data, error } = useLoad(load, t.error);
  if (error) return <ErrorNote>{error}</ErrorNote>;
  if (!data) return <Note>{t.loading}</Note>;
  return <>{children(data)}</>;
}

export function AnalyticsView({ children }: { children: (data: TeachAnalytics) => ReactNode }) {
  return <ClassPicker>{(classId) => <Loader key={classId} classId={classId}>{children}</Loader>}</ClassPicker>;
}
