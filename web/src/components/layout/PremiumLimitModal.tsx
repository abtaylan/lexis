'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Crown, X } from 'lucide-react';

// api.ts interceptor'ı 403 premium_required / quota_exceeded gelince 'lexis:premium-limit' olayı yollar.
const TIER_TR: Record<string, string> = { bronze: 'Bronz', silver: 'Gümüş', gold: 'Altın' };
const FEATURE_TR: Record<string, string> = {
  quiz_rounds: 'Quiz ve oyun turu', lexo_rounds: 'Lexo oyunu', telaffuz: 'Telaffuz', exam_questions: 'Sınav sorusu',
  duels: 'Düello', fishing: 'Olta Düellosu', roleplay: 'Roleplay (yapay zekâ konuşma)', image_scan: 'Görselden kelime', exam_full_mock: 'Tam deneme sınavı',
  detailed_report: 'Detaylı rapor', league_create: 'Özel lig oluşturma', article_levels: 'Makale alt/üst seviyeleri',
};

interface Detail { code: string; feature: string; limit?: number; period?: string; min_tier?: string }

export function PremiumLimitModal() {
  const [d, setD] = useState<Detail | null>(null);
  useEffect(() => {
    const h = (e: Event) => setD((e as CustomEvent<Detail>).detail);
    window.addEventListener('lexis:premium-limit', h);
    return () => window.removeEventListener('lexis:premium-limit', h);
  }, []);
  if (!d) return null;
  const name = FEATURE_TR[d.feature] ?? d.feature;
  const msg = d.code === 'quota_exceeded'
    ? `${name} için ${d.period === 'week' ? 'haftalık' : 'günlük'} ücretsiz hakkın (${d.limit}) doldu. Premium ile sınırı artırabilir veya kaldırabilirsin.`
    : `${name} ${d.min_tier ? `${TIER_TR[d.min_tier] ?? d.min_tier} ve üzeri` : 'premium'} üyelere özel.`;
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4" role="dialog" aria-modal="true">
      <div className="w-full max-w-sm rounded-2xl bg-white dark:bg-slate-900 p-6 shadow-xl text-center relative">
        <button onClick={() => setD(null)} className="absolute right-3 top-3 text-slate-400 hover:text-slate-600" aria-label="Kapat"><X className="w-5 h-5" /></button>
        <div className="mx-auto mb-3 w-12 h-12 rounded-full bg-amber-100 dark:bg-amber-500/15 flex items-center justify-center"><Crown className="w-6 h-6 text-amber-600" /></div>
        <p className="font-semibold text-slate-800 dark:text-slate-100 mb-2">{d.code === 'quota_exceeded' ? 'Günlük hakkın doldu' : 'Premium özellik'}</p>
        <p className="text-sm text-slate-600 dark:text-slate-300 mb-4">{msg}</p>
        <div className="flex gap-2 justify-center">
          <button onClick={() => setD(null)} className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-sm">Kapat</button>
          <Link href="/premium" onClick={() => setD(null)} className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-sm font-semibold">Premium'u Gör</Link>
        </div>
      </div>
    </div>
  );
}
