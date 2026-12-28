'use client';

// Soru bankası: çoktan seçmeli soru sakla, seçtiklerinden çalışma kâğıdı yazdır.
import { useState, type FormEvent } from 'react';
import { teachApi } from '@/lib/teachApi';
import { useLocale } from '@/lib/i18n';
import { teachToolT } from '@/lib/teachToolStrings';
import { getErrorMessage } from '@/lib/errors';
import { ErrorNote, Note, Panel, fieldClass, ghostBtn, primaryBtn, useLoad, useTeachT } from '@/components/teach/ui';

const LETTERS = 'ABCDEF';

export default function TeachQuestionBankPage() {
  const { t } = useTeachT();
  const x = teachToolT(useLocale().locale);
  const { data, error, reload } = useLoad(teachApi.bank, t.error);
  const [question, setQuestion] = useState('');
  const [options, setOptions] = useState(['', '']);
  const [answer, setAnswer] = useState(0);
  const [tag, setTag] = useState('');
  const [picked, setPicked] = useState<string[]>([]);
  const [withKey, setWithKey] = useState(false);
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState('');

  const run = async (fn: () => Promise<unknown>) => {
    setBusy(true);
    setActionError('');
    try { await fn(); reload(); }
    catch (e: unknown) { setActionError(getErrorMessage(e, t.error)); }
    finally { setBusy(false); }
  };
  const valid = question.trim().length >= 2 && options.every((o) => o.trim());
  const add = (e: FormEvent) => {
    e.preventDefault();
    void run(async () => {
      await teachApi.createBankQuestion({ question: question.trim(), options: options.map((o) => o.trim()), answer_index: answer, tag: tag.trim() || null });
      setQuestion('');
      setOptions(['', '']);
      setAnswer(0);
    });
  };
  const sheet = (data ?? []).filter((q) => picked.includes(q.id));

  return (
    <div className="space-y-4">
      <div className="space-y-4 print:hidden">
        <Panel>
          <form onSubmit={add} className="space-y-2">
            <textarea className={fieldClass} rows={2} maxLength={500} aria-label={x.qbQuestion} placeholder={x.qbQuestion} value={question} onChange={(e) => setQuestion(e.target.value)} />
            {options.map((o, i) => (
              <div key={i} className="flex items-center gap-2">
                <input type="radio" name="correct" aria-label={`${x.qbCorrect} ${LETTERS[i]}`} checked={answer === i} onChange={() => setAnswer(i)} />
                <input className={fieldClass} maxLength={200} placeholder={`${x.qbOption} ${LETTERS[i]}`} value={o} onChange={(e) => setOptions((list) => list.map((v, n) => (n === i ? e.target.value : v)))} />
              </div>
            ))}
            <input className={`${fieldClass} max-w-xs`} maxLength={40} aria-label={x.qbTag} placeholder={x.qbTag} value={tag} onChange={(e) => setTag(e.target.value)} />
            <div className="flex flex-wrap gap-2">
              <button type="button" className={ghostBtn} disabled={options.length >= 6} onClick={() => setOptions((l) => [...l, ''])}>+ {x.qbAddOption}</button>
              <button type="submit" className={primaryBtn} disabled={busy || !valid}>{t.save}</button>
            </div>
          </form>
        </Panel>
        <ErrorNote>{error || actionError}</ErrorNote>
        {picked.length > 0 && (
          <div className="flex flex-wrap items-center gap-3">
            <button type="button" className={primaryBtn} onClick={() => window.print()}>{x.qbWorksheet} ({sheet.length})</button>
            <label className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
              <input type="checkbox" checked={withKey} onChange={(e) => setWithKey(e.target.checked)} />{x.qbKey}
            </label>
          </div>
        )}
        {!data ? (!error && <Note>{t.loading}</Note>) : data.length === 0 ? <Panel><Note>{x.qbNone}</Note></Panel> : data.map((q) => (
          <Panel key={q.id}>
            <div className="flex items-start justify-between gap-3">
              <label className="flex items-start gap-2 text-sm font-bold text-slate-800 dark:text-slate-100">
                <input type="checkbox" className="mt-1" checked={picked.includes(q.id)} onChange={(e) => setPicked((l) => (e.target.checked ? [...l, q.id] : l.filter((id) => id !== q.id)))} />
                <span>{q.question}{q.tag ? <span className="ml-2 rounded-full bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-500 dark:bg-slate-800">{q.tag}</span> : null}</span>
              </label>
              <button type="button" className="text-xs font-semibold text-red-500" disabled={busy}
                onClick={() => { if (window.confirm(t.confirm)) void run(async () => { await teachApi.removeBankQuestion(q.id); setPicked((l) => l.filter((id) => id !== q.id)); }); }}>{t.delete}</button>
            </div>
            <ul className="mt-2 space-y-0.5 pl-6 text-sm text-slate-600 dark:text-slate-300">
              {q.options.map((o, i) => <li key={i} className={i === q.answer_index ? 'font-bold text-emerald-600' : ''}>{LETTERS[i]}) {o}</li>)}
            </ul>
          </Panel>
        ))}
      </div>
      <div className="hidden text-black print:block">
        <ol className="space-y-4">
          {sheet.map((q, n) => (
            <li key={q.id} className="break-inside-avoid">
              <p className="font-bold">{n + 1}. {q.question}</p>
              {q.options.map((o, i) => <p key={i} className="pl-4">{LETTERS[i]}) {o}</p>)}
            </li>
          ))}
        </ol>
        {withKey && <p className="mt-8 border-t pt-2 text-sm">{sheet.map((q, n) => `${n + 1}-${LETTERS[q.answer_index]}`).join('   ')}</p>}
      </div>
    </div>
  );
}
