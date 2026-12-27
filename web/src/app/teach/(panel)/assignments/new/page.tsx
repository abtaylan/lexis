'use client';

// Ödevler > Ödev ver: 4 adım (tür → içerik → kime → zaman).
import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { teachApi, type TeachGroups, type TeachStudent, type TeachType } from '@/lib/teachApi';
import { wordSetsApi } from '@/lib/wordSetsApi';
import { TARGETS, TYPE_KEY } from '@/lib/teachTypes';
import { TEACH_SOFT } from '@/lib/teachMenu';
import { getErrorMessage } from '@/lib/errors';
import { ErrorNote, Note, Panel, fieldClass, ghostBtn, primaryBtn, useLoad, useTeachT } from '@/components/teach/ui';

const TYPES = Object.keys(TYPE_KEY) as TeachType[];

export default function TeachNewAssignmentPage() {
  const router = useRouter();
  const { t } = useTeachT();
  const [step, setStep] = useState(0);
  const [type, setType] = useState<TeachType>('word_set');
  const [setId, setSetId] = useState('');
  const [path, setPath] = useState('');
  const [classId, setClassId] = useState('');
  const [everyone, setEveryone] = useState(true);
  const [picked, setPicked] = useState<string[]>([]);
  const [students, setStudents] = useState<TeachStudent[]>([]);
  const [groups, setGroups] = useState<TeachGroups | null>(null);
  const [title, setTitle] = useState('');
  const [instructions, setInstructions] = useState('');
  const [due, setDue] = useState('');
  const [busy, setBusy] = useState(false);
  const [sendError, setSendError] = useState('');

  const load = useCallback(async () => {
    const [classes, sets] = await Promise.all([teachApi.classes(), wordSetsApi.list()]);
    const usable = sets.sets.filter((s) => s.count > 0);
    const wanted = new URLSearchParams(window.location.search).get('template');
    const tpl = wanted ? (await teachApi.templates()).find((x) => x.id === wanted) : undefined;
    if (tpl) {
      const hasSet = usable.some((s) => s.id === tpl.payload.set_id);
      setType(tpl.type);
      setSetId(hasSet ? tpl.payload.set_id! : '');
      setPath(tpl.payload.path ?? '');
      setTitle(tpl.title);
      setInstructions(tpl.instructions ?? '');
      // Şablonun kelime seti silinmişse öğretmen yeni set seçsin.
      setStep(tpl.type === 'word_set' && !hasSet ? 1 : 2);
    }
    return { classes: classes.filter((c) => !c.archived), sets: usable };
  }, []);
  const { data, error } = useLoad(load, t.error);

  const chosenClass = classId || data?.classes[0]?.id || '';
  useEffect(() => {
    if (!chosenClass) return;
    teachApi.getClass(chosenClass).then((c) => { setStudents(c.students); setPicked([]); }).catch(() => setStudents([]));
    teachApi.groups(chosenClass).then(setGroups).catch(() => setGroups(null));
  }, [chosenClass]);

  if (error) return <ErrorNote>{error}</ErrorNote>;
  if (!data) return <Note>{t.loading}</Note>;
  if (data.classes.length === 0) {
    return <Panel><Note>{t.noClasses}</Note><div className="text-center"><Link href="/teach/classes" className={primaryBtn}>{t.newClass}</Link></div></Panel>;
  }

  const contentReady = type === 'word_set' ? !!setId : !!path;
  const ready = [true, contentReady, everyone || picked.length > 0, title.trim().length >= 2];
  const steps = [t.stepType, t.stepContent, t.stepWho, t.stepWhen];

  const publish = async () => {
    setBusy(true);
    setSendError('');
    try {
      const target = type === 'word_set' ? null : TARGETS[type].find((x) => x.path === path);
      const a = await teachApi.createAssignment({
        class_id: chosenClass,
        type,
        title: title.trim(),
        instructions: instructions.trim() || null,
        payload: type === 'word_set' ? { set_id: setId } : { path, name: target?.label ?? (target?.key ? t[target.key] : '') },
        due_at: due ? new Date(due).toISOString() : null,
        user_ids: everyone ? null : picked,
      });
      router.push(`/teach/assignments/${a.id}`);
    } catch (e: unknown) {
      setSendError(getErrorMessage(e, t.error));
      setBusy(false);
    }
  };

  const tile = (on: boolean, i: number) => ({ background: TEACH_SOFT[i % TEACH_SOFT.length], outline: on ? '3px solid #3B5BDB' : 'none' });

  return (
    <div className="space-y-4">
      <ol className="grid grid-cols-4 gap-2">
        {steps.map((s, i) => (
          <li key={s} className={`rounded-xl px-2 py-2 text-center text-xs font-bold ${i <= step ? 'bg-[#3B5BDB] text-white' : 'bg-slate-100 text-slate-400 dark:bg-slate-800'}`}>{i + 1}. {s}</li>
        ))}
      </ol>
      <Panel title={steps[step]}>
        {step === 0 && (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {TYPES.map((x, i) => (
              <button key={x} type="button" className="rounded-2xl p-4 text-left" style={tile(type === x, i)}
                onClick={() => { setType(x); setSetId(''); setPath(''); }}>
                <span className="block text-sm font-extrabold text-slate-800">{t[TYPE_KEY[x]]}</span>
                <span className="block text-xs text-slate-500">{x === 'word_set' ? t.autoScore : t.selfReport}</span>
              </button>
            ))}
          </div>
        )}
        {step === 1 && type === 'word_set' && (
          data.sets.length === 0 ? (
            <div className="text-center"><Note>{t.noSets}</Note><Link href="/word-lab/sets" className={primaryBtn}>{t.makeSet}</Link></div>
          ) : (
            <label className="text-xs font-semibold text-slate-500">{t.pickSet}
              <select className={fieldClass} value={setId} onChange={(e) => setSetId(e.target.value)}>
                <option value="">—</option>
                {data.sets.map((s) => <option key={s.id} value={s.id}>{s.name} ({s.count})</option>)}
              </select>
            </label>
          )
        )}
        {step === 1 && type !== 'word_set' && (
          <div>
            <p className="mb-2 text-xs font-semibold text-slate-500">{t.pickTarget}</p>
            <div className="flex flex-wrap gap-2">
              {TARGETS[type].map((x, i) => (
                <button key={x.path} type="button" className="rounded-xl px-4 py-3 text-sm font-bold text-slate-800" style={tile(path === x.path, i)} onClick={() => setPath(x.path)}>
                  {x.label ?? (x.key ? t[x.key] : x.path)}
                </button>
              ))}
            </div>
          </div>
        )}
        {step === 2 && (
          <div className="space-y-3">
            <label className="text-xs font-semibold text-slate-500">{t.klass}
              <select className={fieldClass} value={chosenClass} onChange={(e) => setClassId(e.target.value)}>
                {data.classes.map((c) => <option key={c.id} value={c.id}>{c.name} ({c.student_count ?? 0})</option>)}
              </select>
            </label>
            <div className="flex gap-2">
              <button type="button" className={everyone ? primaryBtn : ghostBtn} onClick={() => setEveryone(true)}>{t.allClass}</button>
              <button type="button" className={!everyone ? primaryBtn : ghostBtn} onClick={() => setEveryone(false)}>{t.selected}</button>
            </div>
            {!everyone && !!groups?.groups.length && (
              <div className="flex flex-wrap gap-2">
                {groups.groups.map((g) => (
                  <button key={g.id} type="button" className={ghostBtn}
                    onClick={() => setPicked(groups.students.filter((s) => s.group_id === g.id).map((s) => s.user_id))}>{g.name}</button>
                ))}
              </div>
            )}
            {!everyone && (students.length === 0 ? <Note>{t.noStudents}</Note> : (
              <div className="grid gap-1 sm:grid-cols-2">
                {students.map((s) => (
                  <label key={s.user_id} className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300">
                    <input type="checkbox" checked={picked.includes(s.user_id)}
                      onChange={(e) => setPicked(e.target.checked ? [...picked, s.user_id] : picked.filter((id) => id !== s.user_id))} />
                    {s.username ?? '—'}
                  </label>
                ))}
              </div>
            ))}
          </div>
        )}
        {step === 3 && (
          <div className="space-y-3">
            <label className="block text-xs font-semibold text-slate-500">{t.title}
              <input className={fieldClass} value={title} onChange={(e) => setTitle(e.target.value)} maxLength={120} />
            </label>
            <label className="block text-xs font-semibold text-slate-500">{t.instructions}
              <textarea className={fieldClass} rows={3} value={instructions} onChange={(e) => setInstructions(e.target.value)} maxLength={2000} />
            </label>
            <label className="block text-xs font-semibold text-slate-500">{t.due}
              <input type="datetime-local" className={fieldClass} value={due} onChange={(e) => setDue(e.target.value)} />
            </label>
          </div>
        )}
      </Panel>
      <ErrorNote>{sendError}</ErrorNote>
      <div className="flex justify-between">
        <button type="button" className={ghostBtn} disabled={step === 0} onClick={() => setStep(step - 1)}>{t.prev}</button>
        {step < 3
          ? <button type="button" className={primaryBtn} disabled={!ready[step]} onClick={() => setStep(step + 1)}>{t.next}</button>
          : <button type="button" className={primaryBtn} disabled={busy || !ready.every(Boolean)} onClick={publish}>{t.publish}</button>}
      </div>
    </div>
  );
}
