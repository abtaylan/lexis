'use client';

// app/(app)/word-lab/sets/[id]/page.tsx — kelime seti detayı. Mobil: mobile/src/app/(app)/word-set.tsx
import { useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useLocale } from '@/lib/i18n';
import { useKidMode } from '@/store/kidMode';
import { fmtWS, wordSetT } from '@/lib/wordSetStrings';
import { wordSetsApi } from '@/lib/wordSetsApi';
import { parseWordList } from '@/lib/wordSetParse';
import { WSChip, WSFileLoad, WSLabel, WSPage, WSProgress, WS_BTN, WS_BTN_DANGER, WS_BTN_GHOST, WS_CARD, WS_INPUT, langLabel } from '@/components/wordsets/WSUI';
import { gameSourceT } from '@/lib/gameSourceStrings';
import { setGameSource } from '@/store/gameSource';

const TYPES = ['noun', 'verb', 'adjective', 'adverb', 'other'] as const;

export default function WordSetDetail() {
  const { locale } = useLocale();
  const s = wordSetT(locale);
  const { kidMode } = useKidMode();
  const router = useRouter();
  const qc = useQueryClient();
  const { id } = useParams<{ id: string }>();
  const q = useQuery({ queryKey: ['ws', id], queryFn: () => wordSetsApi.get(id) });
  const lst = useQuery({ queryKey: ['ws-list'], queryFn: wordSetsApi.list });
  const d = q.data;
  const [panel, setPanel] = useState<'' | 'add' | 'paste' | 'split' | 'rename' | 'plan'>('');
  const [term, setTerm] = useState('');
  const [meaning, setMeaning] = useState('');
  const [example, setExample] = useState('');
  const [wtype, setWtype] = useState<string | null>(null);
  const [paste, setPaste] = useState('');
  const [size, setSize] = useState('10');
  const [name, setName] = useState('');
  const [note, setNote] = useState('');
  const refresh = () => { qc.invalidateQueries({ queryKey: ['ws', id] }); qc.invalidateQueries({ queryKey: ['ws-list'] }); };
  const typeLabel: Record<string, string> = { noun: s.typeNoun, verb: s.typeVerb, adjective: s.typeAdj, adverb: s.typeAdv, other: s.typeOther };
  const cards = parseWordList(paste);

  const add = useMutation({
    mutationFn: () => wordSetsApi.addItems(id, [{ term: term.trim(), meaning: meaning.trim(), example: example.trim() || null, word_type: wtype }]),
    onSuccess: () => { setTerm(''); setMeaning(''); setExample(''); setWtype(null); refresh(); },
  });
  const addMany = useMutation({ mutationFn: () => wordSetsApi.addItems(id, cards), onSuccess: () => { setPaste(''); setPanel(''); refresh(); } });
  const delItem = useMutation({ mutationFn: (itemId: string) => wordSetsApi.removeItem(itemId), onSuccess: refresh });
  const rename = useMutation({ mutationFn: () => wordSetsApi.patch(id, { name: name.trim() }), onSuccess: () => { setPanel(''); refresh(); } });
  const movePlan = useMutation({ mutationFn: (planId: string | null) => wordSetsApi.patch(id, planId ? { plan_id: planId } : { clear_plan: true }), onSuccess: () => { setPanel(''); refresh(); } });
  const split = useMutation({
    mutationFn: () => wordSetsApi.split(id, Math.max(3, Math.min(100, parseInt(size, 10) || 10))),
    onSuccess: (r) => { qc.invalidateQueries({ queryKey: ['ws-list'] }); router.replace(`/word-lab/plans/${r.plan.id}`); },
  });
  const autofill = useMutation({ mutationFn: () => wordSetsApi.autofill(id), onSuccess: (r) => { setNote(fmtWS(s.autofillDone, { n: r.filled })); refresh(); } });
  const toWords = useMutation({ mutationFn: () => wordSetsApi.toWords(id), onSuccess: (r) => setNote(fmtWS(s.toWordsDone, { n: r.added })) });
  const share = useMutation({ mutationFn: () => wordSetsApi.share(id), onSuccess: refresh });
  const unshare = useMutation({ mutationFn: () => wordSetsApi.unshare(id), onSuccess: refresh });
  const remove = useMutation({ mutationFn: () => wordSetsApi.remove(id), onSuccess: () => { qc.invalidateQueries({ queryKey: ['ws-list'] }); router.replace('/word-lab/sets'); } });
  const toggle = (p: typeof panel) => setPanel((v) => (v === p ? '' : p));

  return (
    <WSPage
      title={d?.name ?? ''}
      sub={d ? `${langLabel(d.source_lang)} → ${langLabel(d.target_lang)} · ${fmtWS(s.cardsN, { n: d.items.length })} · ${fmtWS(s.known, { k: d.known, n: d.items.length })}` : undefined}
      stats={d ? [[d.items.length, 'Kart'], [d.known, 'Biliyorum'], [d.items.length - d.known, 'Kalan'], [d.items.length ? `%${Math.round((d.known / d.items.length) * 100)}` : '%0', 'İlerleme']] : undefined}
      loading={q.isLoading} error={q.isError} onRetry={() => q.refetch()}
    >
      {d ? (
        <div className="space-y-2">
          <WSProgress value={d.known} total={d.items.length} />
          <WSLabel>{s.study}</WSLabel>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              { href: `/word-lab/sets/${id}/study/cards`, ico: '🗂', label: s.modeCards, ok: d.items.length >= 1 },
              { href: `/word-lab/sets/${id}/study/test`, ico: '✅', label: s.modeTest, ok: d.items.length >= 4 },
              { href: `/word-lab/sets/${id}/study/type`, ico: '⌨️', label: s.modeType, ok: d.items.length >= 1 },
            ].map((m) => m.ok ? (
              <Link key={m.href} href={m.href} className={`${WS_CARD} flex flex-col items-center justify-center gap-1 p-4 text-center transition-shadow hover:border-[#378ADD] hover:shadow-md`}>
                <span className="text-2xl">{m.ico}</span><span className="text-sm font-extrabold text-gray-900 dark:text-white">{m.label}</span>
              </Link>
            ) : (
              <div key={m.href} className={`${WS_CARD} flex flex-col items-center justify-center gap-1 p-4 text-center opacity-50`}>
                <span className="text-2xl">{m.ico}</span><span className="text-sm font-extrabold text-gray-900 dark:text-white">{m.label}</span>
              </div>
            ))}
            <button type="button" disabled={d.items.length < 4} onClick={() => { setGameSource({ kind: 'set', id: d.id, name: d.name }); router.push('/lexo-games'); }}
              className={`${WS_CARD} flex flex-col items-center justify-center gap-1 p-4 text-center transition-shadow hover:border-[#378ADD] hover:shadow-md disabled:opacity-50`}>
              <span className="text-2xl">🎮</span><span className="text-sm font-extrabold text-gray-900 dark:text-white">{gameSourceT(locale).playWith.replace(/^🎮\s*/, '')}</span>
            </button>
          </div>
          {d.items.length > 0 && d.items.length < 4 ? <p className="text-xs text-gray-500 dark:text-slate-400">{s.testNeed} · {gameSourceT(locale).needMore}</p> : null}

          <WSLabel>{s.addWord}</WSLabel>
          <div className="grid grid-cols-2 gap-3">
            <button className={`${WS_BTN_GHOST} w-full`} onClick={() => toggle('add')}>+ {s.addWord}</button>
            <button className={`${WS_BTN_GHOST} w-full`} onClick={() => toggle('paste')}>{s.pasteBtn}</button>
          </div>
          {panel === 'add' ? (
            <div className={`${WS_CARD} space-y-2 p-4`}>
              <input className={WS_INPUT} value={term} onChange={(e) => setTerm(e.target.value)} placeholder={s.term} />
              <input className={WS_INPUT} value={meaning} onChange={(e) => setMeaning(e.target.value)} placeholder={s.meaning} />
              <input className={WS_INPUT} value={example} onChange={(e) => setExample(e.target.value)} placeholder={s.example} />
              <WSLabel>{s.wtype}</WSLabel>
              <div className="flex flex-wrap">{TYPES.map((t) => <WSChip key={t} label={typeLabel[t]} on={wtype === t} onClick={() => setWtype(wtype === t ? null : t)} />)}</div>
              <button className={WS_BTN} disabled={!term.trim() || !meaning.trim() || add.isPending} onClick={() => add.mutate()}>{s.save}</button>
            </div>
          ) : null}
          {panel === 'paste' ? (
            <div className={`${WS_CARD} space-y-2 p-4`}>
              <p className="text-xs text-gray-500 dark:text-slate-400">{s.importHint}</p>
              <WSFileLoad label={s.fileBtn} onText={(t) => setPaste(t)} />
              <textarea className={`${WS_INPUT} min-h-[140px]`} value={paste} onChange={(e) => setPaste(e.target.value)} placeholder={'apple - elma\nbook - kitap'} />
              {cards.length > 0 ? <p className="text-sm font-bold text-emerald-600">{fmtWS(s.importFound, { n: cards.length })}</p> : null}
              <button className={WS_BTN} disabled={cards.length === 0 || addMany.isPending} onClick={() => addMany.mutate()}>{s.importAdd}</button>
            </div>
          ) : null}

          <WSLabel>{fmtWS(s.cardsN, { n: d.items.length })}</WSLabel>
          {d.items.length === 0 ? <p className="text-sm text-gray-500 dark:text-slate-400">{s.emptySet}</p> : null}
          <div className="grid gap-2 sm:grid-cols-2">
          {d.items.map((it) => (
            <div key={it.id} className={`${WS_CARD} flex items-center gap-3 p-4`}>
              <div className="min-w-0 flex-1">
                <p className="font-extrabold text-gray-900 dark:text-white">
                  {it.term}{it.word_type ? <span className="ml-2 text-xs font-semibold text-gray-500 dark:text-slate-400">{typeLabel[it.word_type] ?? it.word_type}</span> : null}
                </p>
                <p className="text-sm text-gray-800 dark:text-slate-200">{it.meaning}</p>
                {it.example ? <p className="text-xs italic text-gray-500 dark:text-slate-400">{it.example}</p> : null}
              </div>
              <span className={`text-lg ${it.box >= 3 ? 'text-emerald-500' : 'text-gray-400'}`}>{it.box >= 3 ? '✓' : '○'}</span>
              <button aria-label={s.del} className="text-lg font-extrabold text-red-500" onClick={() => delItem.mutate(it.id)}>✕</button>
            </div>
          ))}
          </div>

          <WSLabel>{s.setName}</WSLabel>
          <div className={`${WS_CARD} p-4`}>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              <button className={`${WS_BTN_GHOST} w-full`} disabled={d.items.length === 0 || autofill.isPending} onClick={() => autofill.mutate()}>{s.autofill}</button>
              <button className={`${WS_BTN_GHOST} w-full`} disabled={d.items.length === 0 || toWords.isPending} onClick={() => toWords.mutate()}>{s.toWords}</button>
              <button className={`${WS_BTN_GHOST} w-full`} disabled={d.items.length < 4} onClick={() => toggle('split')}>{s.split}</button>
              <button className={`${WS_BTN_GHOST} w-full`} onClick={() => toggle('plan')}>{s.moveToPlan}</button>
              <button className={`${WS_BTN_GHOST} w-full`} onClick={() => { setName(d.name); toggle('rename'); }}>{s.rename}</button>
              {!kidMode ? (d.share_code
                ? <button className={`${WS_BTN_GHOST} w-full`} onClick={() => unshare.mutate()}>{s.shareStop}</button>
                : <button className={`${WS_BTN_GHOST} w-full`} disabled={share.isPending} onClick={() => share.mutate()}>{s.share}</button>) : <span />}
            </div>
            <div className="mt-3 border-t border-gray-100 pt-3 dark:border-slate-800">
              <button className={`${WS_BTN_DANGER} w-full`} onClick={() => { if (window.confirm(`${s.delConfirm}\n${d.name}`)) remove.mutate(); }}>{s.del}</button>
            </div>
          </div>
          {note ? <p className="text-sm font-bold text-emerald-600">{note}</p> : null}
          {!kidMode && d.share_code ? (
            <div className={`${WS_CARD} border-[#378ADD] p-4`}>
              <p className="text-xs text-gray-500 dark:text-slate-400">{s.shareCode}</p>
              <p className="select-all text-2xl font-extrabold tracking-widest text-gray-900 dark:text-white">{d.share_code}</p>
              <button className={`${WS_BTN} mt-2`} onClick={() => { void navigator.clipboard?.writeText(d.share_code ?? ''); setNote(s.copied); }}>{s.share}</button>
            </div>
          ) : null}
          {panel === 'split' ? (
            <div className={`${WS_CARD} space-y-2 p-4`}>
              <p className="text-sm text-gray-500 dark:text-slate-400">{s.splitSub}</p>
              <input className={WS_INPUT} inputMode="numeric" value={size} onChange={(e) => setSize(e.target.value.replace(/[^0-9]/g, ''))} placeholder="10" />
              <button className={WS_BTN} disabled={split.isPending} onClick={() => split.mutate()}>{s.splitDo}</button>
            </div>
          ) : null}
          {panel === 'rename' ? (
            <div className={`${WS_CARD} space-y-2 p-4`}>
              <input className={WS_INPUT} value={name} onChange={(e) => setName(e.target.value)} placeholder={s.setName} />
              <button className={WS_BTN} disabled={!name.trim() || rename.isPending} onClick={() => rename.mutate()}>{s.save}</button>
            </div>
          ) : null}
          {panel === 'plan' ? (
            <div className={`${WS_CARD} p-4`}>
              <div className="flex flex-wrap">
                <WSChip label={s.planNone} on={!d.plan} onClick={() => movePlan.mutate(null)} />
                {(lst.data?.plans ?? []).map((p) => <WSChip key={p.id} label={p.name} on={d.plan?.id === p.id} onClick={() => movePlan.mutate(p.id)} />)}
              </div>
            </div>
          ) : null}
        </div>
      ) : null}
    </WSPage>
  );
}
