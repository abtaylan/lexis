'use client';

// components/lexo/SourcePicker.tsx — A1 "Her Sete Her Oyun": Lexo oyunlarının kelime kaynağı seçici. Mobil: mobile/src/components/lexo/SourcePicker.tsx.
import { useEffect, useState, type ComponentType } from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { useLocale } from '@/lib/i18n';
import { gameSourceT } from '@/lib/gameSourceStrings';
import { wordSetsApi } from '@/lib/wordSetsApi';
import { useKidMode } from '@/store/kidMode';
import { setGameSource, useGameSource, type GameSource } from '@/store/gameSource';

const MIN_CARDS = 4;

export function sourceKey(s: GameSource): string {
  return s.kind === 'set' ? `set:${s.id}` : s.kind;
}

/** Kaynak değişince oyun sayfasını baştan kurar. */
export function withSource(Page: ComponentType) {
  return function SourcedGame() {
    const source = useGameSource();
    return <Page key={sourceKey(source)} />;
  };
}

/** Oyun başlığının altında: Sistem dışı kaynak seçiliyse adını gösterir. */
export function SourceBadge() {
  const source = useGameSource();
  const { locale } = useLocale();
  const t = gameSourceT(locale);
  if (source.kind === 'system') return null;
  return <p className="!mt-1 text-xs font-bold text-gray-500 dark:text-slate-400">📚 {source.kind === 'set' ? source.name : t.weak}</p>;
}

export function SourcePicker({ systemHint }: { systemHint?: string } = {}) {
  const source = useGameSource();
  const { locale } = useLocale();
  const t = gameSourceT(locale);
  const { kidMode } = useKidMode();
  const [picking, setPicking] = useState(false);
  const list = useQuery({ queryKey: ['ws-list'], queryFn: wordSetsApi.list });
  const sets = list.data?.sets ?? [];

  // Seçili set silinmişse (ya da başka hesaba geçildiyse) Sistem'e dön; adı değiştiyse güncelle.
  useEffect(() => {
    if (!list.data || source.kind !== 'set') return;
    const found = list.data.sets.find((x) => x.id === source.id);
    if (!found || found.count < MIN_CARDS) setGameSource({ kind: 'system' });
    else if (found.name !== source.name) setGameSource({ kind: 'set', id: found.id, name: found.name });
  }, [list.data, source]);

  const showSets = picking || source.kind === 'set';
  const onCls = kidMode ? 'border-orange-400 bg-orange-400 text-white' : 'border-indigo-600 bg-indigo-600 text-white';
  const chip = (label: string, on: boolean, onClick: () => void, disabled?: boolean, key?: string) => (
    <button key={key ?? label} type="button" aria-pressed={on} disabled={disabled} onClick={onClick}
      className={`rounded-full border px-3.5 py-2 text-sm font-bold disabled:opacity-45 ${on ? onCls : 'border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-gray-800 dark:text-slate-100'}`}>
      {label}
    </button>
  );
  const hint = source.kind === 'system' ? (systemHint ?? t.systemHint) : source.kind === 'weak' ? t.weakHint : source.name;

  return (
    <section className="space-y-2">
      <h2 className="text-xs font-extrabold tracking-wider text-gray-400 dark:text-slate-500">📚 {t.title}</h2>
      <div className="flex flex-wrap gap-2">
        {chip(t.system, source.kind === 'system' && !picking, () => { setPicking(false); setGameSource({ kind: 'system' }); })}
        {chip(kidMode ? t.kidSets : t.sets, showSets, () => setPicking(true))}
        {chip(t.weak, source.kind === 'weak' && !picking, () => { setPicking(false); setGameSource({ kind: 'weak' }); })}
      </div>
      {showSets ? (
        <div className="space-y-2">
          {list.data && sets.length === 0 && <p className="text-xs text-gray-500 dark:text-slate-400">{t.noSets}</p>}
          <div className="flex flex-wrap gap-2">
            {sets.map((x) => chip(`${x.name} · ${t.cardsN.replace('{n}', String(x.count))}`, source.kind === 'set' && source.id === x.id,
              () => { setPicking(false); setGameSource({ kind: 'set', id: x.id, name: x.name }); }, x.count < MIN_CARDS, x.id))}
            <Link href="/word-lab/sets" className="rounded-full border border-dashed border-gray-300 dark:border-slate-600 px-3.5 py-2 text-sm font-bold text-gray-600 dark:text-slate-300">+ {t.newSet}</Link>
          </div>
          {sets.some((x) => x.count < MIN_CARDS) && <p className="text-[11px] text-gray-400">{t.needMore}</p>}
        </div>
      ) : (
        <p className="text-[11px] text-gray-500 dark:text-slate-400">{hint}</p>
      )}
    </section>
  );
}
