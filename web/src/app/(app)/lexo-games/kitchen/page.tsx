'use client';

// app/(app)/lexo-games/kitchen/page.tsx — "Lexa'nın Mutfağı" (3 Aralık 2026).
// Tarif kartında kelimenin tanımı görünür; harf malzemelerine dokunarak kelime
// kazana dizilir. Doğruysa yemek pişer (buhar + Lexa sevinir), yanlışsa kazan sallanır.
import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Loader2 } from 'lucide-react';
import { useLocale } from '@/lib/i18n';
import { gamesT, lexoGamesApi, scramble } from '@/lib/lexoGames';
import { Mascot } from '@/components/Mascot';
import { GameStyles } from '@/components/lexo/GameStyles';
import { RewardLine } from '@/components/lexo/GameFrame';
import { gameSourceT } from '@/lib/gameSourceStrings';
import { withSource, SourceBadge } from '@/components/lexo/SourcePicker';
import { gameSourceParam } from '@/store/gameSource';
import { lowerL, upperL, playable } from '@/lib/gameText';

const TOTAL = 6;
const DISHES = ['🍲', '🍝', '🥘', '🍛', '🍜', '🥗'];
type Status = 'idle' | 'bad' | 'ok' | 'skip';

function LexaKitchen() {
  const { locale } = useLocale();
  const g = gamesT(locale);
  const [session, setSession] = useState(0);
  const q = useQuery({ queryKey: ['lexo-game-rounds', 'kitchen', session, gameSourceParam() ?? 'system'], queryFn: () => lexoGamesApi.rounds(TOTAL, true), staleTime: Infinity, gcTime: 0 });
  const rounds = useMemo(() => (q.data ?? []).filter((r) => playable(r.word, 2, 14)), [q.data]);
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<number[]>([]);
  const [status, setStatus] = useState<Status>('idle');
  const [cooked, setCooked] = useState(0);
  const round = rounds[idx];
  const done = rounds.length > 0 && idx >= rounds.length;

  const tiles = useMemo(() => (round ? scramble(lowerL(round.word, round.lang)) : []), [round]);
  const word = round ? lowerL(round.word, round.lang) : '';
  const built = picked.map((i) => tiles[i]).join('');

  const tapTile = (i: number) => {
    if (status === 'ok' || status === 'skip' || picked.includes(i) || picked.length >= word.length) return;
    const nextPicked = [...picked, i];
    setPicked(nextPicked);
    if (nextPicked.length === word.length) {
      const attempt = nextPicked.map((k) => tiles[k]).join('');
      if (attempt === word) { setStatus('ok'); setCooked((c) => c + 1); }
      else { setStatus('bad'); setTimeout(() => { setPicked([]); setStatus('idle'); }, 800); }
    }
  };
  const next = () => { setPicked([]); setStatus('idle'); setIdx((i) => i + 1); };
  const skip = () => { setPicked([]); setStatus('skip'); };
  const again = () => { setIdx(0); setPicked([]); setStatus('idle'); setCooked(0); setSession((s) => s + 1); };

  const pose = status === 'ok' ? 'mutlu' : status === 'bad' || status === 'skip' ? 'saskin' : 'dusunuyor';

  return (
    <div className="max-w-xl mx-auto space-y-5 pb-10">
      <GameStyles />
      <h1 className="text-xl font-extrabold text-gray-900 dark:text-white">🍲 {g.kitchenName}</h1>
      <SourceBadge />

      {q.isLoading && <div className="flex items-center gap-2 text-sm text-gray-400"><Loader2 className="animate-spin" size={16} /> {g.loading}</div>}
      {q.isError && <p className="text-sm text-red-500">{g.error}</p>}
      {!q.isLoading && !q.isError && rounds.length === 0 && (
        <div className="text-center py-10"><Mascot who="lexa" pose="uykulu" size={120} className="mx-auto" /><p className="text-sm text-gray-500 mt-3">{gameSourceParam() ? gameSourceT(locale).notEnough : g.empty}</p></div>
      )}

      {rounds.length > 0 && !done && round && (
        <>
          <div className="flex items-center gap-1.5">
            {rounds.map((_, i) => (
              <div key={i} className="flex-1 h-7 rounded-lg flex items-center justify-center text-sm border"
                style={{ background: i < idx ? '#CCFBF1' : i === idx ? '#E0F2F1' : '#F3F4F6', borderColor: i === idx ? '#2FB8A8' : 'transparent' }}>
                {i < idx ? DISHES[i % DISHES.length] : ''}
              </div>
            ))}
          </div>

          <div className="rounded-3xl bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800 shadow-sm p-5 text-center">
            <p className="text-xs font-bold tracking-wider text-gray-400">{g.round.toUpperCase()} {idx + 1}/{rounds.length}</p>
            <div key={`${idx}-${pose}`} className={status === 'ok' ? 'lx-bounce' : status === 'bad' ? 'lx-shake' : 'lx-float'}>
              <Mascot who="lexa" pose={pose} size={104} className="mx-auto mt-2" />
            </div>
            <div className="mt-3 rounded-2xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/30 p-3 text-left">
              <p className="text-[11px] font-bold tracking-wider text-amber-600">📜 {g.recipe.toUpperCase()}</p>
              <p className="text-sm text-gray-800 dark:text-slate-100 mt-1">{round.definition}</p>
            </div>
          </div>

          {/* Kazan */}
          <div className={`relative mx-auto w-full max-w-sm rounded-[2rem] border-4 px-4 py-5 text-center ${status === 'bad' ? 'lx-shake' : ''}`}
            style={{ background: '#374151', borderColor: status === 'ok' ? '#2FB8A8' : status === 'bad' ? '#EF4444' : '#1F2937' }}>
            {status === 'ok' && (
              <div className="absolute -top-8 left-0 right-0 flex justify-center gap-4 text-2xl" aria-hidden>
                <span className="lx-steam">♨️</span><span className="lx-steam" style={{ animationDelay: '.5s' }}>♨️</span><span className="lx-steam" style={{ animationDelay: '1s' }}>♨️</span>
              </div>
            )}
            <div className="flex min-h-[44px] flex-wrap items-center justify-center gap-1.5">
              {status === 'skip' ? (
                <p className="text-lg font-extrabold text-white">{g.answerWas}: {round.word}</p>
              ) : word.split('').map((_, i) => (
                <span key={i} className="flex h-10 w-9 items-center justify-center rounded-lg text-lg font-extrabold uppercase"
                  style={{ background: built[i] ? '#FDE68A' : '#4B5563', color: '#1F2937' }}>{upperL(built[i] ?? '', round.lang)}</span>
              ))}
            </div>
            {status === 'ok' && <p className="lx-pop mt-3 text-sm font-bold text-teal-300">{DISHES[idx % DISHES.length]} {g.cooked}</p>}
            {status === 'bad' && <p className="mt-3 text-sm font-bold text-red-300">{g.tryAgain}</p>}
          </div>

          {/* Harf malzemeleri */}
          <div className="flex flex-wrap justify-center gap-2">
            {tiles.map((ch, i) => {
              const used = picked.includes(i);
              return (
                <button key={i} onClick={() => tapTile(i)} disabled={used || status === 'ok' || status === 'skip'}
                  className="h-12 w-12 rounded-xl text-xl font-extrabold uppercase shadow transition active:scale-95 disabled:opacity-30"
                  style={{ background: 'linear-gradient(135deg,#2FB8A8,#1F8C80)', color: '#fff' }}>{upperL(ch, round.lang)}</button>
              );
            })}
          </div>

          <div className="flex gap-3">
            {status !== 'ok' && status !== 'skip' ? (
              <>
                <button onClick={() => { setPicked([]); setStatus('idle'); }} className="flex-1 rounded-2xl border border-gray-200 dark:border-slate-700 py-3 text-sm font-semibold text-gray-600 dark:text-slate-300">{g.clear}</button>
                <button onClick={skip} className="flex-1 rounded-2xl border border-gray-200 dark:border-slate-700 py-3 text-sm font-semibold text-gray-600 dark:text-slate-300">{g.skip}</button>
              </>
            ) : (
              <button onClick={next} className="flex-1 rounded-2xl py-3 text-sm font-bold text-white" style={{ background: 'linear-gradient(120deg,#2FB8A8,#1F8C80)' }}>
                {idx + 1 >= rounds.length ? g.finish : g.next}
              </button>
            )}
          </div>
        </>
      )}

      {done && (
        <div className="lx-pop rounded-3xl bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800 shadow-sm p-6 text-center space-y-3">
          <div className="text-6xl lx-bounce">🍽️</div>
          <div className="flex justify-center -space-x-3">
            <Mascot who="lexa" pose="mutlu" size={88} />
            <Mascot who="lexo" pose="mutlu" size={88} />
          </div>
          <h2 className="text-2xl font-extrabold text-gray-900 dark:text-white">{g.kitchenDone}</h2>
          <p className="text-lg">{DISHES.slice(0, cooked).join(' ')}</p>
          <p className="text-sm text-gray-500 dark:text-slate-400">{g.score.replace('{c}', String(cooked)).replace('{t}', String(rounds.length))}</p>
          <RewardLine g={g} game="kitchen" score={cooked} total={rounds.length} />
          <button onClick={again} className="w-full rounded-2xl py-3 text-sm font-bold text-white" style={{ background: 'linear-gradient(120deg,#2FB8A8,#1F8C80)' }}>{g.again}</button>
        </div>
      )}
    </div>
  );
}

export default withSource(LexaKitchen);
