'use client';

// Sınıflarım > Sınıflar: liste + yeni sınıf.
import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { teachApi, type TeachOrg } from '@/lib/teachApi';
import { LOCALE_META } from '@/lib/i18n';
import { TEACH_SOFT } from '@/lib/teachMenu';
import { getErrorMessage } from '@/lib/errors';
import { ErrorNote, Note, Panel, fieldClass, primaryBtn, useLoad, useTeachT } from '@/components/teach/ui';

const LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

const loadAll = async () => {
  const [classes, me] = await Promise.all([teachApi.classes(), teachApi.me()]);
  return { classes, orgs: me.organizations.filter((o) => o.active && ['owner', 'admin', 'teacher'].includes(o.role)) };
};

function NewClassForm({ orgs }: { orgs: TeachOrg[] }) {
  const { t } = useTeachT();
  const router = useRouter();
  const [orgId, setOrgId] = useState(orgs[0].id);
  const [name, setName] = useState('');
  const [lang, setLang] = useState('en');
  const [level, setLevel] = useState('');
  const [exam, setExam] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const c = await teachApi.createClass({ org_id: orgId, name: name.trim(), target_language: lang, level: level || null, exam_type: exam.trim() || null });
      router.push(`/teach/classes/${c.id}`);
    } catch (err: unknown) {
      setError(getErrorMessage(err, t.error));
      setBusy(false);
    }
  };

  return (
    <Panel title={t.newClass}>
      <form onSubmit={submit} className="grid gap-3 md:grid-cols-2">
        {orgs.length > 1 && (
          <label className="text-xs font-semibold text-slate-500 md:col-span-2">{t.org}
            <select className={fieldClass} value={orgId} onChange={(e) => setOrgId(e.target.value)}>
              {orgs.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
            </select>
          </label>
        )}
        <label className="text-xs font-semibold text-slate-500">{t.className}
          <input className={fieldClass} value={name} onChange={(e) => setName(e.target.value)} maxLength={80} required minLength={2} />
        </label>
        <label className="text-xs font-semibold text-slate-500">{t.language}
          <select className={fieldClass} value={lang} onChange={(e) => setLang(e.target.value)}>
            {LOCALE_META.map((l) => <option key={l.code} value={l.code}>{l.label}</option>)}
          </select>
        </label>
        <label className="text-xs font-semibold text-slate-500">{t.level}
          <select className={fieldClass} value={level} onChange={(e) => setLevel(e.target.value)}>
            <option value="">—</option>
            {LEVELS.map((l) => <option key={l} value={l}>{l}</option>)}
          </select>
        </label>
        <label className="text-xs font-semibold text-slate-500">{t.examType}
          <input className={fieldClass} value={exam} onChange={(e) => setExam(e.target.value)} maxLength={30} placeholder="YDS, YÖKDİL, IELTS…" />
        </label>
        <div className="md:col-span-2 space-y-2">
          <ErrorNote>{error}</ErrorNote>
          <button type="submit" className={primaryBtn} disabled={busy || name.trim().length < 2}>{t.create}</button>
        </div>
      </form>
    </Panel>
  );
}

export default function TeachClassesPage() {
  const { t } = useTeachT();
  const { data, error } = useLoad(loadAll, t.error);
  if (error) return <ErrorNote>{error}</ErrorNote>;
  if (!data) return <Note>{t.loading}</Note>;
  const classes = data.classes.filter((c) => !c.archived);

  return (
    <div className="space-y-4">
      {classes.length === 0 ? <Panel><Note>{t.noClasses}</Note></Panel> : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {classes.map((c, i) => (
            <Link key={c.id} href={`/teach/classes/${c.id}`} className="rounded-2xl p-4 hover:opacity-90" style={{ background: TEACH_SOFT[i % TEACH_SOFT.length] }}>
              <p className="text-base font-extrabold text-slate-800">{c.name}</p>
              <p className="text-xs font-semibold text-slate-500">
                {[c.target_language.toUpperCase(), c.level, c.exam_type, c.teacher_username].filter(Boolean).join(' · ')}
              </p>
              <p className="mt-3 text-sm font-bold text-slate-700">{t.students}: {c.student_count ?? 0}</p>
            </Link>
          ))}
        </div>
      )}
      {data.orgs.length > 0 && <NewClassForm orgs={data.orgs} />}
    </div>
  );
}
