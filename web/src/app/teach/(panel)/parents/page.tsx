'use client';

// Veli bilgilendirme: öğrencinin durumundan kopyalanabilir / yazdırılabilir özet. Veli hesabı yok.
import { useCallback, useState } from 'react';
import { teachApi, type TeachReportCard } from '@/lib/teachApi';
import { useLocale } from '@/lib/i18n';
import { teachClassT } from '@/lib/teachClassStrings';
import { teachToolT } from '@/lib/teachToolStrings';
import { ClassPicker } from '@/components/teach/ClassPicker';
import { ErrorNote, Note, Panel, fieldClass, ghostBtn, primaryBtn, useLoad, useTeachT } from '@/components/teach/ui';

function Summary({ classId, userId }: { classId: string; userId: string }) {
  const { t } = useTeachT();
  const c = teachClassT(useLocale().locale);
  const load = useCallback((): Promise<TeachReportCard> => teachApi.reportCard(classId, userId), [classId, userId]);
  const { data, error } = useLoad(load, t.error);
  const [edited, setEdited] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const x = teachToolT(useLocale().locale);
  if (error) return <ErrorNote>{error}</ErrorNote>;
  if (!data) return <Note>{t.loading}</Note>;

  const text = edited ?? [
    `${data.username ?? '—'} · ${data.class_name}`,
    `${t.completion}: ${data.completed}/${data.assigned}`,
    `${t.late}: ${data.late}`,
    `${t.avgScore}: ${data.avg_score ?? '—'}`,
    `${t.attendance}: ${(['present', 'late', 'excused', 'absent'] as const).map((k) => `${c[k]} ${data.attendance[k]}`).join(', ')}`,
    data.note ? `${c.note}: ${data.note}` : '',
  ].filter(Boolean).join('\n');

  const copy = async () => {
    try { await navigator.clipboard.writeText(text); setCopied(true); }
    catch { setCopied(false); }
  };

  return (
    <Panel>
      <textarea className={`${fieldClass} print:hidden`} rows={10} value={text} onChange={(e) => { setEdited(e.target.value); setCopied(false); }} />
      <pre className="hidden whitespace-pre-wrap font-sans text-black print:block">{text}</pre>
      <div className="mt-2 flex items-center gap-3 print:hidden">
        <button type="button" className={primaryBtn} onClick={copy}>{x.copy}</button>
        <button type="button" className={ghostBtn} onClick={() => window.print()}>{t.print}</button>
        {copied && <span className="text-sm font-semibold text-emerald-600">{t.copied}</span>}
      </div>
    </Panel>
  );
}

function Students({ classId }: { classId: string }) {
  const { t } = useTeachT();
  const load = useCallback(() => teachApi.getClass(classId), [classId]);
  const { data, error } = useLoad(load, t.error);
  const [picked, setPicked] = useState('');
  if (error) return <ErrorNote>{error}</ErrorNote>;
  if (!data) return <Note>{t.loading}</Note>;
  if (data.students.length === 0) return <Panel><Note>{t.noStudents}</Note></Panel>;
  const id = picked || data.students[0].user_id;
  return (
    <div className="space-y-4">
      <select className={`${fieldClass} max-w-xs print:hidden`} aria-label={t.username} value={id} onChange={(e) => setPicked(e.target.value)}>
        {data.students.map((s) => <option key={s.user_id} value={s.user_id}>{s.username ?? '—'}</option>)}
      </select>
      <Summary key={id} classId={classId} userId={id} />
    </div>
  );
}

export default function TeachParentsPage() {
  return <ClassPicker>{(classId) => <Students key={classId} classId={classId} />}</ClassPicker>;
}
