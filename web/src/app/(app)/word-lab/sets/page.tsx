'use client';

// app/(app)/word-lab/sets/page.tsx — "Kelime Setlerim" ana sayfası (Pekiştir > Kelime Setlerim, 24 Aralık 2026). Mobil: mobile/src/app/(app)/word-sets.tsx
import { collocLabel } from '@/lib/collocLabel';
import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useLocale } from '@/lib/i18n';
import { useKidMode } from '@/store/kidMode';
import { fmtWS, wordSetT } from '@/lib/wordSetStrings';
import { wordSetsApi, type WSSet } from '@/lib/wordSetsApi';
import { FilterBar, MoreButton } from '@/components/wordsets/FilterBar';
import { WSLabel, WSPage, WSProgress, WS_BTN, WS_BTN_GHOST, WS_CARD, WS_INPUT, langLabel } from '@/components/wordsets/WSUI';

export default function WordSetsHome() {
  const { locale } = useLocale();
  const s = wordSetT(locale);
  const { kidMode } = useKidMode();
  const router = useRouter();
  const qc = useQueryClient();
  const q = useQuery({ queryKey: ['ws-list'], queryFn: wordSetsApi.list });
  const [planName, setPlanName] = useState('');
  const [showPlan, setShowPlan] = useState(false);
  const [code, setCode] = useState('');
  const [showJoin, setShowJoin] = useState(false);

  const mkPlan = useMutation({
    mutationFn: () => wordSetsApi.createPlan(planName.trim()),
    onSuccess: () => { setPlanName(''); setShowPlan(false); qc.invalidateQueries({ queryKey: ['ws-list'] }); },
  });
  const join = useMutation({
    mutationFn: () => wordSetsApi.join(code.trim()),
    onSuccess: (r) => { setCode(''); setShowJoin(false); qc.invalidateQueries({ queryKey: ['ws-list'] }); router.push(`/word-lab/sets/${r.id}`); },
  });

  const d = q.data;
  const PAGE = 12;
  const [fq, setFq] = useState('');
  const [status, setStatus] = useState('all');
  const [planF, setPlanF] = useState('all');
  const [langF, setLangF] = useState('all');
  const [sort, setSort] = useState('list');
  const [limit, setLimit] = useState(PAGE);
  const resetF = () => { setFq(''); setStatus('all'); setPlanF('all'); setLangF('all'); setSort('list'); setLimit(PAGE); };
  const done = (x: WSSet) => x.count > 0 && x.known >= x.count;
  const filtered = useMemo(() => {
    const all = d?.sets ?? [];
    const n = fq.trim().toLowerCase();
    let r = all.filter((x) => {
      if (n && !x.name.toLowerCase().includes(n)) return false;
      if (planF === 'none' && x.plan_id) return false;
      if (planF !== 'all' && planF !== 'none' && x.plan_id !== planF) return false;
      if (langF !== 'all' && `${x.source_lang}-${x.target_lang}` !== langF) return false;
      if (status === 'todo' && done(x)) return false;
      if (status === 'done' && !done(x)) return false;
      if (status === 'new' && x.known > 0) return false;
      return true;
    });
    if (sort === 'az') r = [...r].sort((a, b) => a.name.localeCompare(b.name, 'tr'));
    else if (sort === 'cards') r = [...r].sort((a, b) => b.count - a.count);
    else if (sort === 'progress') r = [...r].sort((a, b) => (a.count ? a.known / a.count : 0) - (b.count ? b.known / b.count : 0));
    return r;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [d, fq, status, planF, langF, sort]);
  // Planlı setler varsayılan görünümde plan kartının içinde sayılır; filtre/arama aktifse tüm setler düz liste olarak aranır.
  const flat = planF !== 'all' || !!fq.trim() || status !== 'all' || langF !== 'all' || sort !== 'list';
  const showPlans = !!d && !flat;
  const listed = flat ? filtered : filtered.filter((x) => !x.plan_id);
  const visible = listed.slice(0, limit);
  const langOpts = useMemo(() => {
    const seen = new Map<string, string>();
    (d?.sets ?? []).forEach((x) => seen.set(`${x.source_lang}-${x.target_lang}`, `${langLabel(x.source_lang)} → ${langLabel(x.target_lang)}`));
    return [{ key: 'all', label: 'Hepsi' }, ...[...seen].map(([key, label]) => ({ key, label }))];
  }, [d]);

  return (
    <WSPage title={kidMode ? s.kidTitle : s.title} sub={s.sub} stats={d ? [[d.used.sets, 'Set'], [d.used.cards, 'Kart'], [d.plans.length, 'Plan'], [d.sets.reduce((n, x) => n + x.known, 0), 'Bildiğim']] : undefined} loading={q.isLoading} error={q.isError} onRetry={() => q.refetch()}>
      {d ? (
        <div className="space-y-3">
                    <div className="flex flex-wrap gap-2">
            <Link href="/word-lab/sets/new" className={WS_BTN}>+ {s.newSet}</Link>
            <button className={WS_BTN_GHOST} onClick={() => setShowPlan((v) => !v)}>+ {s.newPlan}</button>
            {!kidMode ? <Link href="/word-lab/collocations" className={WS_BTN_GHOST}>🔗 {collocLabel(locale)}</Link> : null}
            {!kidMode ? <button className={WS_BTN_GHOST} onClick={() => setShowJoin((v) => !v)}>{s.join}</button> : null}
          </div>
          {showPlan ? (
            <div className={`${WS_CARD} space-y-2 p-4`}>
              <input className={WS_INPUT} value={planName} onChange={(e) => setPlanName(e.target.value)} placeholder={s.planName} />
              <button className={WS_BTN} disabled={!planName.trim() || mkPlan.isPending} onClick={() => mkPlan.mutate()}>{s.create}</button>
            </div>
          ) : null}
          {showJoin && !kidMode ? (
            <div className={`${WS_CARD} space-y-2 p-4`}>
              <p className="text-sm text-gray-500 dark:text-slate-400">{s.joinHint}</p>
              <input className={WS_INPUT} value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} placeholder="ABCD2345" />
              <button className={WS_BTN} disabled={code.trim().length < 6 || join.isPending} onClick={() => join.mutate()}>{s.join}</button>
            </div>
          ) : null}

          {d.sets.length === 0 && d.plans.length === 0 ? (
            <div className="py-10 text-center">
              <p className="font-extrabold text-gray-900 dark:text-white">{s.noSets}</p>
              <p className="text-sm text-gray-500 dark:text-slate-400">{s.noSetsHint}</p>
            </div>
          ) : null}

          {d.sets.length > 0 ? (
            <FilterBar q={fq} onQ={(v) => { setFq(v); setLimit(PAGE); }} placeholder="Set ara..." shown={visible.length} total={listed.length} unit="set" onReset={resetF}
              chips={{ value: status, onChange: (v) => { setStatus(v); setLimit(PAGE); }, options: [
                { key: 'all', label: 'Tümü', count: d.sets.length }, { key: 'new', label: 'Yeni', count: d.sets.filter((x) => x.known === 0).length },
                { key: 'todo', label: 'Devam eden', count: d.sets.filter((x) => !done(x)).length }, { key: 'done', label: 'Tamamlanan', count: d.sets.filter(done).length }] }}
              selects={[
                { label: 'Plan', value: planF, onChange: (v) => { setPlanF(v); setLimit(PAGE); }, options: [{ key: 'all', label: 'Hepsi' }, { key: 'none', label: 'Plansız' }, ...d.plans.map((p) => ({ key: p.id, label: p.name }))] },
                { label: 'Dil', value: langF, onChange: (v) => { setLangF(v); setLimit(PAGE); }, options: langOpts },
                { label: 'Sırala', value: sort, onChange: setSort, options: [{ key: 'list', label: 'Liste sırası' }, { key: 'az', label: 'A → Z' }, { key: 'cards', label: 'En çok kart' }, { key: 'progress', label: 'En az ilerleme' }] },
              ]} />
          ) : null}

          {listed.length === 0 && d.sets.length > 0 && flat ? <p className="py-8 text-center text-sm text-gray-500 dark:text-slate-400">Filtreye uyan set yok.</p> : null}

          {showPlans && d.plans.length > 0 ? (
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="sm:col-span-2"><WSLabel>{kidMode ? s.kidPlans : s.plans}</WSLabel></div>
              {d.plans.map((p) => (
                <Link key={p.id} href={`/word-lab/plans/${p.id}`} className={`${WS_CARD} block border-[#378ADD] p-5 transition-shadow hover:shadow-md`}>
                  <span className="block text-base font-extrabold text-gray-900 dark:text-white">{p.name}</span>
                  <span className="block text-xs text-gray-500 dark:text-slate-400">{fmtWS(s.usage, { s: p.set_count, c: p.count })} · {fmtWS(s.known, { k: p.known, n: p.count })}</span>
                  <WSProgress value={p.known} total={p.count} />
                </Link>
              ))}
            </div>
          ) : null}

          {visible.length > 0 ? (
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="sm:col-span-2"><WSLabel>{s.sets}</WSLabel></div>
              {visible.map((x) => (
                <Link key={x.id} href={`/word-lab/sets/${x.id}`} className={`${WS_CARD} block p-5 transition-shadow hover:border-[#378ADD] hover:shadow-md`}>
                  <span className="block text-base font-extrabold text-gray-900 dark:text-white">{x.name}</span>
                  <span className="block text-xs text-gray-500 dark:text-slate-400">{langLabel(x.source_lang)} → {langLabel(x.target_lang)} · {fmtWS(s.cardsN, { n: x.count })} · {fmtWS(s.known, { k: x.known, n: x.count })}</span>
                  <WSProgress value={x.known} total={x.count} />
                </Link>
              ))}
            </div>
          ) : null}
          <MoreButton shown={visible.length} total={listed.length} step={PAGE} onMore={() => setLimit((l) => l + PAGE)} unit="set" />
        </div>
      ) : null}
    </WSPage>
  );
}
