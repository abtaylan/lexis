'use client';

// Rozet ve sertifika: öğretmen öğrenciye rozet verir, her rozet yazdırılabilir sertifikadır.
import { useCallback, useState, type FormEvent } from 'react';
import { teachApi, BADGE_KEYS, type BadgeKey } from '@/lib/teachApi';
import { useLocale } from '@/lib/i18n';
import { teachMotivationT } from '@/lib/teachMotivationStrings';
import { getErrorMessage } from '@/lib/errors';
import { BADGE_ICON, printCertificate } from '@/lib/teachCertificate';
import { ClassPicker } from '@/components/teach/ClassPicker';
import { ErrorNote, Note, Panel, fieldClass, fmtDate, ghostBtn, primaryBtn, useLoad, useTeachT } from '@/components/teach/ui';

export default function TeachBadgesPage() {
  return <ClassPicker>{(id) => <Badges key={id} classId={id} />}</ClassPicker>;
}

function Badges({ classId }: { classId: string }) {
  const { t, locale } = useTeachT();
  const lang = useLocale().locale;
  const m = teachMotivationT(lang);
  const load = useCallback(() => teachApi.motivation(classId), [classId]);
  const { data, error, reload } = useLoad(load, t.error);
  const [student, setStudent] = useState('');
  const [badge, setBadge] = useState<BadgeKey>('star');
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState('');

  if (error) return <ErrorNote>{error}</ErrorNote>;
  if (!data) return <Note>{t.loading}</Note>;
  const students = [...data.league].sort((a, b) => (a.username ?? '').localeCompare(b.username ?? ''));
  const fail = (e: unknown) => setActionError(getErrorMessage(e, t.error));
  const award = (e: FormEvent) => {
    e.preventDefault();
    if (!student) return;
    setBusy(true);
    teachApi.awardBadge({ class_id: classId, user_id: student, badge, note: note.trim() || null })
      .then(() => { setActionError(''); setNote(''); reload(); })
      .catch(fail)
      .finally(() => setBusy(false));
  };

  return (
    <div className="space-y-4">
      <Panel title={m.award}>
        {students.length === 0 ? <Note>{t.noStudents}</Note> : (
          <form onSubmit={award} className="space-y-3">
            <select className={`${fieldClass} max-w-xs`} aria-label={m.student} value={student} onChange={(e) => setStudent(e.target.value)} required>
              <option value="">{m.student}</option>
              {students.map((s) => <option key={s.user_id} value={s.user_id}>{s.username ?? '—'}</option>)}
            </select>
            <div className="flex flex-wrap gap-2">
              {BADGE_KEYS.map((k) => (
                <button key={k} type="button" aria-pressed={badge === k} className={`${ghostBtn} ${badge === k ? 'ring-2 ring-[#A21CAF]' : ''}`} onClick={() => setBadge(k)}>
                  {BADGE_ICON[k]} {m[`b_${k}`]}
                </button>
              ))}
            </div>
            <input className={fieldClass} value={note} onChange={(e) => setNote(e.target.value)} maxLength={300} placeholder={m.noteOpt} />
            <button type="submit" className={primaryBtn} disabled={busy || !student}>{m.award}</button>
          </form>
        )}
        <ErrorNote>{actionError}</ErrorNote>
      </Panel>
      <Panel title={m.badges}>
        {data.badges.length === 0 ? <Note>{m.noBadges}</Note> : (
          <ul className="space-y-2">
            {data.badges.map((b) => (
              <li key={b.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-100 p-3 dark:border-slate-800">
                <div className="text-sm text-slate-700 dark:text-slate-200">
                  <b>{BADGE_ICON[b.badge]} {m[`b_${b.badge}`]}</b> · {b.username ?? '—'} · {fmtDate(b.created_at, locale)}
                  {b.note && <p className="text-xs text-slate-500">{b.note}</p>}
                </div>
                <div className="flex gap-2">
                  <button type="button" className={ghostBtn} onClick={() => printCertificate({ badge: b.badge, name: b.username ?? '—', className: data.class_name, note: b.note, date: fmtDate(b.created_at, locale) }, m)}>{m.certificate}</button>
                  <button type="button" className={`${ghostBtn} text-red-500`} aria-label="×" onClick={() => { if (window.confirm(t.confirm)) teachApi.removeBadge(b.id).then(reload).catch(fail); }}>×</button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </div>
  );
}
