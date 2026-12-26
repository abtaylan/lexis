'use client';

// app/(app)/lexo-games/story/page.tsx — "Hikâye Sırası": yayındaki bir bölümün cümlelerini doğru sıraya diz.
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useLocale } from '@/lib/i18n';
import { gamesT, lexoGamesApi } from '@/lib/lexoGames';
import { Mascot } from '@/components/Mascot';
import { GameFrame, ResultCard } from '@/components/lexo/GameFrame';
import { gameSourceT } from '@/lib/gameSourceStrings';
import { withSource } from '@/components/lexo/SourcePicker';
import { gameSourceParam } from '@/store/gameSource';

function StoryGame() {
  const { locale } = useLocale();
  const g = gamesT(locale);
  const [session, setSession] = useState(0);
  const q = useQuery({ queryKey: ['lexo-game', 'story', session, gameSourceParam() ?? 'system'], queryFn: () => lexoGamesApi.story(), enabled: !gameSourceParam(), staleTime: Infinity, gcTime: 0 });
  const story = q.data ?? null;
  const [order, setOrder] = useState<string[]>([]);
  const [state, setState] = useState<'idle' | 'ok' | 'no' | 'shown'>('idle');

  const text = (id: string) => story?.items.find((i) => i.id === id)?.text ?? '';
  const toggle = (id: string) => {
    if (state === 'ok' || state === 'shown') return;
    setState('idle');
    setOrder((o) => (o.includes(id) ? o.filter((x) => x !== id) : [...o, id]));
  };
  const check = () => {
    if (!story) return;
    setState(order.length === story.answer.length && order.every((id, i) => id === story.answer[i]) ? 'ok' : 'no');
  };
  const show = () => { if (story) { setOrder(story.answer); setState('shown'); } };
  const again = () => { setOrder([]); setState('idle'); setSession((s) => s + 1); };
  const finished = state === 'ok' || state === 'shown';

  return (
    <GameFrame g={g} emoji="📖" title={g.storyName} loading={q.isLoading} error={q.isError} empty={!q.isLoading && !story} emptyText={gameSourceParam() ? gameSourceT(locale).storyOnly : g.noStory}>
      {story && (
        <>
          <div className="rounded-3xl bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800 shadow-sm p-4 text-center">
            <Mascot who="lexo" pose={state === 'ok' ? 'mutlu' : state === 'no' ? 'saskin' : 'dusunuyor'} size={76} className={`mx-auto ${state === 'ok' ? 'lx-bounce' : state === 'no' ? 'lx-shake' : 'lx-float'}`} />
            <p className="font-extrabold text-gray-900 dark:text-white">{story.title}</p>
            <p className="text-xs text-gray-400 mt-0.5">S{String(story.season).padStart(2, '0')}E{String(story.episode).padStart(2, '0')} · {g.orderStory}</p>
          </div>

          <div className="space-y-2">
            {story.answer.map((_, slot) => {
              const id = order[slot];
              return (
                <button key={slot} onClick={() => id && toggle(id)}
                  className={`w-full text-left rounded-2xl border px-3 py-2.5 text-sm flex gap-3 items-start min-h-[48px] ${id
                    ? state === 'ok' || state === 'shown' ? 'bg-green-50 dark:bg-green-500/10 border-green-500' : state === 'no' ? 'bg-red-50 dark:bg-red-500/10 border-red-300' : 'bg-violet-50 dark:bg-violet-500/10 border-violet-400'
                    : 'border-dashed border-gray-300 dark:border-slate-700 text-gray-400'}`}>
                  <span className="font-extrabold text-violet-600">{slot + 1}</span>
                  <span className="text-gray-800 dark:text-slate-100">{id ? text(id) : '…'}</span>
                </button>
              );
            })}
          </div>

          {!finished && (
            <div className="space-y-2">
              {story.items.filter((i) => !order.includes(i.id)).map((i) => (
                <button key={i.id} onClick={() => toggle(i.id)} className="lx-rise w-full text-left rounded-2xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2.5 text-sm text-gray-800 dark:text-slate-100 hover:border-violet-400">
                  {i.text}
                </button>
              ))}
            </div>
          )}

          {state === 'no' && <p className="text-sm text-center font-semibold text-red-500">{g.storyNo}</p>}
          {state === 'ok' && <p className="text-sm text-center font-semibold text-green-600">{g.storyOk}</p>}

          {!finished ? (
            <div className="grid grid-cols-3 gap-2">
              <button onClick={() => { setOrder([]); setState('idle'); }} className="rounded-2xl border border-gray-200 dark:border-slate-700 py-3 text-sm font-bold text-gray-600 dark:text-slate-300">{g.reset}</button>
              <button onClick={show} className="rounded-2xl border border-gray-200 dark:border-slate-700 py-3 text-sm font-bold text-gray-600 dark:text-slate-300">{g.showAnswer}</button>
              <button onClick={check} disabled={order.length !== story.answer.length} className="rounded-2xl py-3 text-sm font-bold text-white disabled:opacity-40" style={{ background: 'linear-gradient(120deg,#8B5CF6,#6D28D9)' }}>{g.check}</button>
            </div>
          ) : (
            <ResultCard g={g} emoji={state === 'ok' ? '📖' : '👀'} title={state === 'ok' ? g.storyDone : g.showAnswer} lines={[]} gradient="linear-gradient(120deg,#8B5CF6,#6D28D9)" onAgain={again} game="story" score={state === 'ok' ? 1 : 0} total={1} />
          )}
        </>
      )}
    </GameFrame>
  );
}

export default withSource(StoryGame);
