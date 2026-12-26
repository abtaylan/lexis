'use client';

// app/(app)/lexo-games/cards/page.tsx — "Kelime Destesi Savaşı" (E1, 26 Aralık 2026). Mobil: mobile/src/app/(app)/lexo-cards.tsx
import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useLocale } from '@/lib/i18n';
import { cardFill, cardT } from '@/lib/cardBattleStrings';
import { gamesT, lexoGamesApi } from '@/lib/lexoGames';
import { GameFrame, ResultCard } from '@/components/lexo/GameFrame';
import { withSource } from '@/components/lexo/SourcePicker';
import { gameSourceParam } from '@/store/gameSource';
import { HERO_HP, MAX_STARS, answerCard, cardPower, cardPrompt, foeEmoji, foeHit, newBattle, pickCard, type Battle, type CardKind } from '@/lib/cardBattle';

const STORE = 'lexis_cards_stage';
const GRADIENT = 'linear-gradient(120deg,#9F1239,#6B21A8)';
const LOOK: Record<CardKind, { emoji: string; color: string }> = {
  attack: { emoji: '⚔️', color: '#B91C1C' }, strong: { emoji: '🔥', color: '#C2410C' },
  shield: { emoji: '🛡️', color: '#1D4ED8' }, heal: { emoji: '💚', color: '#047857' },
};
const BOX = 'rounded-2xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-4';

function readStage(): number {
  try { return Math.max(1, Number(window.localStorage.getItem(STORE)) || 1); } catch { return 1; }
}
function writeStage(value: number) {
  try { window.localStorage.setItem(STORE, String(value)); } catch { /* depolama kapalı */ }
}

function Bar({ label, value, max, color }: { label: string; value: number; max: number; color: string }) {
  return (
    <div className="w-full space-y-1">
      <p className="text-xs font-extrabold text-gray-900 dark:text-slate-100">{label} · {value}/{max}</p>
      <div className="h-2.5 overflow-hidden rounded-full bg-gray-200 dark:bg-slate-700">
        <div className="h-full transition-all" style={{ width: `${(100 * value) / max}%`, backgroundColor: color }} />
      </div>
    </div>
  );
}

function CardsGame() {
  const { locale } = useLocale();
  const g = gamesT(locale);
  const t = cardT(locale);
  const [session, setSession] = useState(0);
  const [stage, setStage] = useState(() => (typeof window === 'undefined' ? 1 : readStage()));
  const [battle, setBattle] = useState<Battle | null>(null);
  const q = useQuery({ queryKey: ['lexo-game', 'cards', session, gameSourceParam() ?? 'system'], queryFn: () => lexoGamesApi.pool(30), staleTime: Infinity, gcTime: 0 });
  const words = useMemo(() => q.data ?? [], [q.data]);

  const answer = (option: string) => {
    if (!battle) return;
    const next = answerCard(battle, option);
    setBattle(next);
    // Galibiyet bir sonraki canavarı açar.
    if (next.foe <= 0) writeStage(next.stage + 1);
  };
  const again = () => {
    if (battle && battle.foe <= 0) setStage(battle.stage + 1);
    setBattle(null);
    setSession((s) => s + 1);
  };

  const over = battle !== null && (battle.foe <= 0 || battle.hp <= 0);
  const last = battle?.last;
  const card = battle && battle.picked !== null ? battle.hand[battle.picked] : null;
  const effect = !last ? '' : !last.ok ? cardFill(t.fizzle, { word: last.word, meaning: last.meaning })
    : cardFill(last.kind === 'shield' ? t.blocked : last.kind === 'heal' ? t.healed : t.dealt, { n: last.value });

  return (
    <GameFrame g={g} emoji="🃏" title={g.cardsName} loading={q.isLoading} error={q.isError} empty={!q.isLoading && words.length < 4}>
      {!battle ? (
        <div className={`${BOX} flex flex-col items-center gap-2 text-center`}>
          <span className="text-6xl" suppressHydrationWarning>{foeEmoji(stage)}</span>
          <p className="text-lg font-extrabold text-gray-900 dark:text-slate-100" suppressHydrationWarning>{cardFill(t.foe, { n: stage })}</p>
          <p className="text-sm text-gray-500 dark:text-slate-400">{g.cardsDesc}</p>
          <button type="button" onClick={() => setBattle(newBattle(words, stage))} className="w-full rounded-2xl py-3 font-extrabold text-white" style={{ background: GRADIENT }}>{g.start} ▶</button>
        </div>
      ) : over ? (
        <ResultCard g={g} emoji={battle.foe <= 0 ? '🏆' : foeEmoji(battle.stage)} title={battle.foe <= 0 ? t.won : t.lost} lines={[cardFill(t.turns, { n: battle.right, turns: battle.turn })]} gradient={GRADIENT} onAgain={again} game="cards" score={Math.min(battle.right, 20)} total={Math.min(battle.turn, 20)} />
      ) : (
        <div className="space-y-3">
          <div className={`${BOX} flex flex-col items-center gap-2`}>
            <span className="text-6xl">{foeEmoji(battle.stage)}</span>
            <Bar label={cardFill(t.foe, { n: battle.stage })} value={battle.foe} max={battle.foeMax} color="#DC2626" />
            <Bar label={t.you} value={battle.hp} max={HERO_HP} color="#10B981" />
            <p className="text-xs text-gray-500">{cardFill(t.intent, { n: foeHit(battle) })}</p>
          </div>
          {last ? (
            <p role="status" className={`whitespace-pre-line text-center font-extrabold ${last.ok ? 'text-emerald-600' : 'text-rose-600'}`}>
              {effect}{last.taken > 0 ? `\n${cardFill(t.taken, { n: last.taken })}` : ''}
            </p>
          ) : null}
          {card ? (
            <div className={`${BOX} space-y-2`}>
              <p className="text-center text-xs text-gray-500">{LOOK[card.kind].emoji} {t[card.kind]} · {cardPower(battle, card)}</p>
              <p dir="auto" className="text-center text-2xl font-extrabold text-gray-900 dark:text-slate-100">{cardPrompt(card)}</p>
              {battle.options.map((option) => (
                <button key={option} type="button" dir="auto" onClick={() => answer(option)}
                  className="w-full rounded-2xl border-2 border-gray-200 dark:border-slate-700 p-3 font-bold text-gray-900 dark:text-slate-100">
                  {option}
                </button>
              ))}
            </div>
          ) : (
            <div className="space-y-2">
              <p className="text-center font-bold text-gray-500">{t.pick}</p>
              <div className="grid grid-cols-3 gap-2">
                {battle.hand.map((h, i) => (
                  <button key={h.word.id} type="button" onClick={() => setBattle(pickCard(battle, i))}
                    className="flex min-h-40 flex-col items-center justify-between rounded-2xl p-2 text-white" style={{ backgroundColor: LOOK[h.kind].color }}>
                    <span className="text-2xl">{LOOK[h.kind].emoji}</span>
                    {/* Güçlü kartta kelime cevaptır; önceden gösterilmez. */}
                    <span dir="auto" className="break-all font-extrabold">{h.kind === 'strong' ? '❓' : h.word.word}</span>
                    <span className="text-xs">{t[h.kind]} {cardPower(battle, h)}<br />{'⭐'.repeat(Math.min(MAX_STARS, battle.stars[h.word.id] ?? 0))}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </GameFrame>
  );
}

export default withSource(CardsGame);
