'use client';

import { Note, Panel, useTeachT } from '@/components/teach/ui';

export default function TeachSoonPage() {
  const { t } = useTeachT();
  return <Panel><Note>{t.soon}</Note></Panel>;
}
