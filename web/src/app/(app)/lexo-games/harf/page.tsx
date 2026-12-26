'use client';

// app/(app)/lexo-games/harf/page.tsx — "Harf Çemberi" (çocuk): çemberdeki harfle başlayan kelimeyi bul.
// Seçenekli (4 şık), süresiz; "Geç" denen harfler tur sonunda geri gelir.
import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useLocale } from '@/lib/i18n';
import { gamesT, lexoGamesApi, shuffle } from '@/lib/lexoGames';
import { Mascot } from '@/components/Mascot';
import { GameFrame, ResultCard } from '@/components/lexo/GameFrame';
import { withSource } from '@/components/lexo/SourcePicker';
import { gameSourceParam } from '@/store/gameSource';
import { lowerL, upperL, playable } from '@/lib/gameText';

const MAX_LETTERS = 8;
type St = 'pending' | 'pass' | 'ok' | 'bad';
const FILL: Record<St, string> = { pending: '#F5EBD2', pass: '#F97316', ok: '#22C55E', bad: '#EF4444' };

function HarfKids() {
  const { locale } = useLocale();
  const g = gamesT(locale);
  const [session, setSession] = useState(0);
  const q = useQuery({ queryKey: ['lexo-game', 'harf', session, gameSourceParam() ?? 'system'], queryFn: () => lexoGamesApi.pool(30), staleTime: Infinity, gcTime: 0 });
  const rounds = useMemo(() => {
    const all = (q.data ?? []).filter((w) => playable(w.word, 3, 12));
    const seen = new Set<string>();
    const picked = all.filter((w) => { const l = lowerL(w.word[0], w.lang); if (seen.has(l)) return false; seen.add(l); return true; }).slice(0, MAX_LETTERS);
    picked.sort((a, b) => a.word.localeCompare(b.word));
    return picked.map((w) => {
      const others = all.filter((x) => x.word !== w.word).map((x) => lowerL(x.word, x.lang));
      return { ...w, word: lowerL(w.word, w.lang), options: shuffle([lowerL(w.word, w.lang), ...shuffle(others).slice(0, 3)]) };
    });
  }, [q.data]);

  const [status, setStatus] = useState<St[]>([]);
  const [cursor, setCursor] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const st: St[] = status.length === rounds.length ? status : rounds.map(() => 'pending' as St);
  const open = st.some((s) => s === 'pending' || s === 'pass');
  const cur = rounds[cursor];
  const okCount = st.filter((s) => s === 'ok').length;

  const nextIndex = (from: number, s: St[]) => {
    const n = s.length;
    for (let k = 1; k <= n; k++) { const i = (from + k) % n; if (s[i] === 'pending') return i; }
    for (let k = 1; k <= n; k++) { const i = (from + k) % n; if (s[i] === 'pass') return i; }
    return from;
  };
  const settle = (res: St) => {
    const s = [...st]; s[cursor] = res; setStatus(s); setPicked(null);
    setCursor(nextIndex(cursor, s));
  };
  const answer = (opt: string) => {
    if (picked || !cur) return;
    setPicked(opt);
    setTimeout(() => settle(opt === cur.word ? 'ok' : 'bad'), 900);
  };
  const again = () => { setStatus([]); setCursor(0); setPicked(null); setSession((n) => n + 1); };

  const R = 92, C = 120;
  return (
    <GameFrame g={g} emoji="🔤" title={g.harfName} loading={q.isLoading} error={q.isError} empty={!q.isLoading && rounds.length < 4}>
      {open && cur ? (
        <>
          <div className="rounded-3xl bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800 shadow-sm p-4 text-center space-y-3">
            <svg viewBox="0 0 240 240" className="mx-auto w-56 h-56" role="img" aria-label={g.harfName}>
              {rounds.map((r, i) => {
                const a = (i / rounds.length) * Math.PI * 2 - Math.PI / 2;
                const x = C + R * Math.cos(a), y = C + R * Math.sin(a);
                return (
                  <g key={r.id}>
                    <circle cx={x} cy={y} r={i === cursor ? 20 : 17} fill={FILL[st[i]]} stroke={i === cursor ? '#4C6FFF' : 'none'} strokeWidth={3} />
                    <text x={x} y={y + 6} textAnchor="middle" fontSize="17" fontWeight="800" fill={st[i] === 'pending' ? '#1F2937' : '#fff'}>{upperL(r.word[0], r.lang)}</text>
                  </g>
                );
              })}
            </svg>
            <Mascot who="lexo" pose={picked ? (picked === cur.word ? 'mutlu' : 'saskin') : 'dusunuyor'} size={64} className={`mx-auto -mt-2 ${picked ? (picked === cur.word ? 'lx-bounce' : 'lx-shake') : 'lx-float'}`} />
            <p className="text-sm text-gray-500 dark:text-slate-400">
              <span className="inline-block w-7 h-7 rounded-full bg-indigo-500 text-white font-extrabold leading-7 mr-1.5">{upperL(cur.word[0], cur.lang)}</span>
              <span className="font-semibold text-gray-800 dark:text-slate-100">{cur.definition}</span>
            </p>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {cur.options.map((o) => {
              const right = picked && o === cur.word;
              const wrong = picked === o && o !== cur.word;
              return (
                <button key={o} onClick={() => answer(o)} disabled={!!picked}
                  className={`rounded-2xl py-3 text-base font-bold border transition ${right ? 'bg-green-500 border-green-500 text-white' : wrong ? 'bg-red-500 border-red-500 text-white' : 'bg-white dark:bg-slate-900 border-gray-200 dark:border-slate-700 text-gray-800 dark:text-slate-100 hover:border-indigo-400'}`}>
                  {o}
                </button>
              );
            })}
          </div>
          <button onClick={() => !picked && settle('pass')} disabled={!!picked}
            className="w-full rounded-2xl py-2.5 text-sm font-bold text-white disabled:opacity-40" style={{ background: '#F97316' }}>
            {g.skip}
          </button>
          {picked && <p className={`text-sm font-semibold text-center ${picked === cur.word ? 'text-green-600' : 'text-red-500'}`}>{picked === cur.word ? g.correct : `${g.answerWas}: ${cur.word}`}</p>}
        </>
      ) : (
        <ResultCard g={g} emoji="🔤" title={g.harfDone} lines={[g.score.replace('{c}', String(okCount)).replace('{t}', String(rounds.length))]} gradient="linear-gradient(120deg,#F97316,#EA580C)" onAgain={again} game="harf" score={okCount} total={rounds.length} />
      )}
    </GameFrame>
  );
}

export default withSource(HarfKids);
