'use client';

// Öğrenci: Ödevlerim + katıldığım sınıflar + kodla katılma.
import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { teachApi } from '@/lib/teachApi';
import { TYPE_KEY } from '@/lib/teachTypes';
import { ClassProgram } from '@/components/teach/ClassProgram';
import { Announcements } from '@/components/teach/Announcements';
import { MyReportCards } from '@/components/teach/MyReportCards';
import { MyMotivation } from '@/components/teach/MyMotivation';
import { MyQuestions } from '@/components/teach/MyQuestions';
import { MyExitTickets } from '@/components/teach/MyExitTickets';
import { MyFiles, MyLiveQuiz } from '@/components/teach/MyLive';
import { ErrorNote, Note, Panel, fieldClass, fmtDate, primaryBtn, useLoad, useTeachT } from '@/components/teach/ui';

const load = async () => {
  const [assignments, classes] = await Promise.all([teachApi.myAssignments(), teachApi.myClasses()]);
  return { assignments, classes };
};

export default function HomeworkPage() {
  const router = useRouter();
  const { t, locale } = useTeachT();
  const { data, error, reload } = useLoad(load, t.error);
  const [code, setCode] = useState('');

  const join = (e: FormEvent) => {
    e.preventDefault();
    if (code.trim()) router.push(`/join/${encodeURIComponent(code.trim().toUpperCase())}`);
  };

  return (
    <div className="mx-auto w-full max-w-3xl space-y-4 p-4 md:p-6">
      <h1 className="text-xl font-bold text-slate-800 dark:text-slate-100">{t.homework}</h1>
      <ErrorNote>{error}</ErrorNote>
      {!data && !error && <Note>{t.loading}</Note>}
      {data && (
        <Panel>
          {data.assignments.length === 0 ? <Note>{t.noAssignments}</Note> : (
            <ul className="space-y-2">
              {data.assignments.map((a) => (
                <li key={a.id}>
                  <Link href={`/homework/${a.id}`} className="flex flex-wrap items-center justify-between gap-2 rounded-xl p-3" style={{ background: a.status === 'completed' ? '#D5F5E6' : '#FFEBC2' }}>
                    <div>
                      <p className="text-sm font-bold text-slate-800">{a.title}</p>
                      <p className="text-xs text-slate-500">{a.class_name} · {t[TYPE_KEY[a.type]]} · {t.due}: {fmtDate(a.due_at, locale)}</p>
                    </div>
                    <span className="text-xs font-bold text-slate-700">{a.status === 'completed' ? t.done : t.pending}{a.late ? ` · ${t.late}` : ''}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      )}
      <MyLiveQuiz />
      <MyExitTickets />
      <Announcements />
      <MyFiles />
      {data && <MyQuestions classes={data.classes} />}
      <MyMotivation />
      <ClassProgram />
      <MyReportCards />
      {data && data.classes.length > 0 && (
        <Panel title={t.myClasses}>
          <ul className="space-y-2">
            {data.classes.map((c) => (
              <li key={c.id} className="flex items-center justify-between gap-2 text-sm text-slate-700 dark:text-slate-300">
                <span><b>{c.name}</b> · {[c.org_name, c.teacher_username].filter(Boolean).join(' · ')}</span>
                <button type="button" className="text-xs font-semibold text-red-500"
                  onClick={() => { if (window.confirm(t.confirm)) teachApi.leaveClass(c.id).then(reload).catch(() => reload()); }}>{t.leave}</button>
              </li>
            ))}
          </ul>
        </Panel>
      )}
      <Panel title={t.joinTitle}>
        <form onSubmit={join} className="flex gap-2">
          <input className={`${fieldClass} font-mono uppercase`} value={code} onChange={(e) => setCode(e.target.value)} maxLength={16} placeholder={t.inviteCode} />
          <button type="submit" className={primaryBtn}>{t.join}</button>
        </form>
      </Panel>
    </div>
  );
}
