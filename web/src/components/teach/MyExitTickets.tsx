'use client';

// Öğrenci: açık çıkış biletleri.
import { useState } from 'react';
import { teachApi, type TeachMyExitTicket } from '@/lib/teachApi';
import { useLocale } from '@/lib/i18n';
import { teachToolT } from '@/lib/teachToolStrings';
import { getErrorMessage } from '@/lib/errors';
import { ErrorNote, Panel, fieldClass, primaryBtn, useLoad, useTeachT } from '@/components/teach/ui';

function Ticket({ q, reload }: { q: TeachMyExitTicket; reload: () => void }) {
  const { t } = useTeachT();
  const x = teachToolT(useLocale().locale);
  const [answer, setAnswer] = useState(q.answer ?? '');
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState('');
  const send = async () => {
    setBusy(true);
    setActionError('');
    try { await teachApi.answerExitTicket(q.id, answer.trim()); reload(); }
    catch (e: unknown) { setActionError(getErrorMessage(e, t.error)); }
    finally { setBusy(false); }
  };
  return (
    <Panel title={`${x.etTitle} · ${q.class_name}`}>
      <p className="mb-2 text-sm font-semibold text-slate-700 dark:text-slate-200">{q.question}</p>
      <textarea className={fieldClass} rows={2} maxLength={500} aria-label={x.etYour} placeholder={x.etYour} value={answer} onChange={(e) => setAnswer(e.target.value)} />
      <ErrorNote>{actionError}</ErrorNote>
      <button type="button" className={`${primaryBtn} mt-2`} disabled={busy || !answer.trim() || answer.trim() === q.answer} onClick={send}>{x.etSend}</button>
      {q.answer && answer.trim() === q.answer && <span className="ml-3 text-sm font-semibold text-emerald-600">{t.saved}</span>}
    </Panel>
  );
}

export function MyExitTickets() {
  const { t } = useTeachT();
  const { data, reload } = useLoad(teachApi.myExitTickets, t.error);
  return <>{(data ?? []).map((q) => <Ticket key={q.id} q={q} reload={reload} />)}</>;
}
