'use client';

// app/(app)/lexo-games/shop/page.tsx — "Lexo'nun Dükkânı" (E2, 26 Aralık 2026). Mobil: mobile/src/app/(app)/lexo-shop.tsx
import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useLocale } from '@/lib/i18n';
import { shopFill, shopT } from '@/lib/shopStrings';
import { shopApi, type ShopState } from '@/lib/shopApi';
import { gamesT } from '@/lib/lexoGames';
import { GameFrame, RewardLine } from '@/components/lexo/GameFrame';

const BOX = 'rounded-2xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-4';
const MUTED = 'text-center text-xs text-gray-500';

export default function ShopGame() {
  const { locale } = useLocale();
  const g = gamesT(locale);
  const t = shopT(locale);
  const qc = useQueryClient();
  // Gün bu oturumda bittiyse XP bir kez istenir.
  const [finished, setFinished] = useState<number | null>(null);
  const q = useQuery({ queryKey: ['lexo-shop'], queryFn: shopApi.get, staleTime: 0, gcTime: 0 });
  const run = useMutation({
    mutationFn: (fn: () => Promise<ShopState>) => fn(),
    onSuccess: (s) => { qc.setQueryData(['lexo-shop'], s); if (s.finished) setFinished(s.correct); },
    onError: () => { void q.refetch(); },
  });
  const s = q.data;
  const last = s?.last;

  return (
    <GameFrame g={g} emoji="🏪" title={g.shopName} noSource loading={q.isLoading} error={q.isError} empty={false} emptyText={g.empty}>
      {s ? (
        <div className="space-y-3">
          <div className={`${BOX} space-y-1 text-center`}>
            <p className="text-4xl">{['🛒', '🛖', '🏠', '🏪', '🏬', '🏛️', '🏰', '🌟'][s.level - 1]}</p>
            <p className="text-lg font-extrabold text-gray-900 dark:text-slate-100">{shopFill(t.level, { n: s.level })}</p>
            <p className="font-bold text-gray-900 dark:text-slate-100">🪙 {s.coins}{s.streak > 0 ? ` · 🔥 ${shopFill(t.streak, { n: s.streak })}` : ''}</p>
            {s.next_level ? <p className={MUTED}>{shopFill(t.nextLevel, { n: s.next_level - s.sales })}</p> : null}
            {s.decor.some((d) => d.owned) ? <p className="text-2xl">{s.decor.filter((d) => d.owned).map((d) => d.emoji).join(' ')}</p> : null}
          </div>

          {last ? (
            <p role="status" className={`text-center font-extrabold ${last.ok ? 'text-emerald-600' : 'text-rose-600'}`}>
              {!last.ok ? shopFill(t.missed, { word: last.word, meaning: last.meaning }) : last.type === 'new' ? t.stocked : shopFill(t.sold, { n: last.coins })}
            </p>
          ) : null}

          {s.customer ? (
            <div className={`${BOX} space-y-2`}>
              <p className={MUTED}>🧑 {shopFill(t.customer, { n: s.served + 1, total: s.total })}</p>
              <p className={MUTED}>{s.customer.type === 'new' ? `📦 ${t.delivery}` : `💬 ${t.order}`}</p>
              <p dir="auto" className="text-center text-2xl font-extrabold text-gray-900 dark:text-slate-100">{s.customer.prompt}</p>
              {s.customer.options.map((option, i) => (
                <button key={option} type="button" dir="auto" disabled={run.isPending} onClick={() => { const n = s.customer!.n; run.mutate(() => shopApi.answer(n, i)); }}
                  className="w-full rounded-2xl border-2 border-gray-200 dark:border-slate-700 p-3 font-bold text-gray-900 dark:text-slate-100 disabled:opacity-60">
                  {option}
                </button>
              ))}
            </div>
          ) : (
            <div className={`${BOX} flex flex-col items-center gap-2 text-center`}>
              <span className="text-4xl">🌙</span>
              <p className="font-extrabold text-gray-900 dark:text-slate-100">{t.closed}</p>
              <p className={MUTED}>{shopFill(t.dayEnd, { n: s.correct, coins: s.bonus })}</p>
              {finished !== null ? <RewardLine g={g} game="shop" score={finished} total={s.total} /> : null}
            </div>
          )}

          <div className={`${BOX} space-y-2`}>
            <h2 className="font-extrabold text-gray-900 dark:text-slate-100">{t.decor}</h2>
            {s.decor.filter((d) => !d.owned).map((d) => (
              <div key={d.id} className="flex items-center justify-between">
                <span className="text-2xl">{d.emoji}</span>
                <button type="button" disabled={s.coins < d.price || run.isPending} onClick={() => run.mutate(() => shopApi.buy(d.id))}
                  className="rounded-full bg-amber-700 px-4 py-2 font-extrabold text-white disabled:opacity-40">{t.buy} · 🪙 {d.price}</button>
              </div>
            ))}
          </div>

          <div className={`${BOX} space-y-1.5`}>
            <h2 className="font-extrabold text-gray-900 dark:text-slate-100">{shopFill(t.shelf, { n: s.shelf_count })}</h2>
            {s.shelf.length === 0 ? <p className={MUTED}>{t.emptyShelf}</p> : null}
            {s.shelf.slice(0, 40).map((item) => (
              <div key={item.word} className="flex justify-between gap-2 text-sm">
                <span dir="auto" className="font-bold text-gray-900 dark:text-slate-100">{item.word}</span>
                <span dir="auto" className="text-gray-500">{item.meaning} {'⭐'.repeat(item.stars)}</span>
              </div>
            ))}
          </div>
        </div>
      ) : null}
    </GameFrame>
  );
}
