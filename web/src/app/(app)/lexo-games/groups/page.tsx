'use client';

// app/(app)/lexo-games/groups/page.tsx — "Günlük Dört Grup" (D1, 26 Aralık 2026). Mobil: mobile/src/app/(app)/lexo-groups.tsx
import { useEffect, useRef, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useLocale } from '@/lib/i18n';
import { groupsT } from '@/lib/groupsStrings';
import { gamesT, lexoGamesApi } from '@/lib/lexoGames';
import { GameFrame, RewardLine } from '@/components/lexo/GameFrame';

const BTN = 'w-full rounded-2xl px-4 py-3 font-extrabold text-white disabled:opacity-40';
const MAX_MISTAKES = 4;
const TONES = ['#F59E0B', '#10B981', '#3B82F6', '#8B5CF6'];
const SQUARES = ['🟨', '🟩', '🟦', '🟪'];
type Saved = { found: string[]; mistakes: number; guesses: number[][] };
const EMPTY: Saved = { found: [], mistakes: 0, guesses: [] };
type Word = { text: string; meaning: string; group: number };

/** Gün içinde sabit karışık sıra; "Karıştır" tohumu değiştirir. */
function shuffled(words: Word[], seed: string): Word[] {
  const hash = (s: string) => { let h = 2166136261; for (let i = 0; i < s.length; i += 1) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; };
  return [...words].sort((a, b) => hash(seed + a.text) - hash(seed + b.text));
}

export default function GroupsGame() {
  const { locale } = useLocale();
  const g = gamesT(locale);
  const t = groupsT(locale);
  const tried = useRef<string[]>([]);
  const [copied, setCopied] = useState(false);
  const [saved, setSaved] = useState<Saved>(EMPTY);
  const [ready, setReady] = useState<string | null>(null);
  const [picked, setPicked] = useState<string[]>([]);
  const [note, setNote] = useState('');
  const [mix, setMix] = useState(0);
  // XP yalnız bulmaca bu açılışta bitirildiyse bildirilir.
  const [justDone, setJustDone] = useState(false);
  const q = useQuery({ queryKey: ['lexo-game', 'groups', locale], queryFn: () => lexoGamesApi.groups(locale), staleTime: 60_000 });
  const groups = q.data?.groups ?? [];
  const key = q.data ? `lexis_groups_${q.data.date}_${q.data.lang}` : null;
  const all: Word[] = groups.flatMap((group, i) => group.words.map((w) => ({ ...w, group: i })));
  const won = groups.length > 0 && saved.found.length === groups.length;
  const over = won || saved.mistakes >= MAX_MISTAKES;
  const rest = shuffled(all.filter((w) => !saved.found.includes(groups[w.group].key)), `${q.data?.date}-${mix}`);

  useEffect(() => {
    if (!key) return;
    let next = EMPTY;
    try { const raw = window.localStorage.getItem(key); if (raw) next = JSON.parse(raw) as Saved; } catch { /* depolama kapalı */ }
    // eslint-disable-next-line react-hooks/set-state-in-effect -- kayıtlı durum yalnız tarayıcıda okunabilir
    setSaved(next);
    setReady(key);
  }, [key]);
  const store = (next: Saved) => { setSaved(next); try { if (key) window.localStorage.setItem(key, JSON.stringify(next)); } catch { /* depolama kapalı */ } };

  const toggle = (text: string) => {
    setNote('');
    setPicked((p) => (p.includes(text) ? p.filter((x) => x !== text) : p.length < 4 ? [...p, text] : p));
  };
  const submit = () => {
    if (picked.length !== 4 || over) return;
    const guess = picked.map((text) => all.find((w) => w.text === text)!.group);
    // Aynı yanlış seçim ikinci kez hak götürmez.
    const signature = [...picked].sort().join('|');
    if (tried.current.includes(signature)) { setNote(t.wrong); return; }
    tried.current.push(signature);
    const most = Math.max(...guess.map((x) => guess.filter((y) => y === x).length));
    const next: Saved = { ...saved, guesses: [...saved.guesses, guess] };
    if (most === 4) { next.found = [...saved.found, groups[guess[0]].key]; setPicked([]); setNote(''); }
    else { next.mistakes = saved.mistakes + 1; setNote(most === 3 ? t.oneAway : t.wrong); }
    if (next.found.length === groups.length || next.mistakes >= MAX_MISTAKES) { setJustDone(true); setPicked([]); }
    store(next);
  };
  const result = () => `${g.groupsName} ${q.data?.date}\n${saved.guesses.map((row) => row.map((x) => SQUARES[x]).join('')).join('\n')}`;
  // Bulunanlar sırayla üstte; hak bitince kalanlar da açılır.
  const shownKeys = over ? [...saved.found, ...groups.map((x) => x.key).filter((k) => !saved.found.includes(k))] : saved.found;

  return (
    <GameFrame g={g} emoji="🧩" title={g.groupsName} noSource loading={q.isLoading || (!!key && ready !== key)} error={q.isError} empty={!q.isLoading && !q.isError && groups.length === 0} emptyText={g.empty}>
      <div className="space-y-2">
        {!over && <p className="text-sm text-gray-500 dark:text-slate-400">{t.intro}</p>}
        {shownKeys.map((k) => {
          const i = groups.findIndex((x) => x.key === k);
          if (i < 0) return null;
          return (
            <div key={k} className="rounded-2xl p-4 text-center text-white" style={{ background: TONES[i] }}>
              <p className="font-extrabold">{t.cats[k] ?? k}</p>
              <p dir="auto" className="text-sm">{groups[i].words.map((w) => (w.meaning && w.meaning !== w.text ? `${w.text} (${w.meaning})` : w.text)).join(' · ')}</p>
            </div>
          );
        })}

        {!over ? (
          <>
            <div className="grid grid-cols-4 gap-2">
              {rest.map((w) => {
                const on = picked.includes(w.text);
                return (
                  <button key={w.text} type="button" aria-pressed={on} onClick={() => toggle(w.text)} dir="auto"
                    className={`min-h-16 rounded-2xl border p-1 text-sm font-bold break-words ${on ? 'border-violet-700 bg-violet-700 text-white' : 'border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-gray-900 dark:text-slate-100'}`}>
                    {w.text}
                  </button>
                );
              })}
            </div>
            <p role="status" className="min-h-5 text-center font-extrabold text-gray-900 dark:text-slate-100">{note}</p>
            <p className="text-center text-sm text-gray-500 dark:text-slate-400">{t.mistakes.replace('{n}', String(MAX_MISTAKES - saved.mistakes))}</p>
            <button type="button" className={`${BTN} bg-violet-700`} disabled={picked.length !== 4} onClick={submit}>{t.submit}</button>
            <div className="flex gap-2">
              <button type="button" className={`${BTN} bg-slate-500`} onClick={() => setMix((n) => n + 1)}>{t.shuffle}</button>
              <button type="button" className={`${BTN} bg-slate-500`} disabled={picked.length === 0} onClick={() => setPicked([])}>{t.clear}</button>
            </div>
          </>
        ) : (
          <div className="space-y-2 text-center">
            <p className="text-xl font-extrabold text-gray-900 dark:text-slate-100">{won ? t.win : t.lose}</p>
            {justDone && <RewardLine g={g} game="groups" score={saved.found.length} total={4} />}
            <p className="whitespace-pre-line text-lg">{saved.guesses.map((row) => row.map((x) => SQUARES[x]).join('')).join('\n')}</p>
            <button type="button" className={`${BTN} bg-violet-700`} onClick={() => { void navigator.clipboard?.writeText(result()).then(() => setCopied(true)); }}>{copied ? t.copied : t.share}</button>
            <p className="text-sm text-gray-500 dark:text-slate-400">{t.tomorrow}</p>
          </div>
        )}
      </div>
    </GameFrame>
  );
}
