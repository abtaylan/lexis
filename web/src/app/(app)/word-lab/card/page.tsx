'use client';

// app/(app)/word-lab/card/page.tsx — "Hata Kartı" (9 Aralık 2026). Mobil: mobile/src/app/(app)/word-lab-card.tsx
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useLocale } from '@/lib/i18n';
import { wordLabT } from '@/lib/wordLabStrings';
import { wordLabApi } from '@/lib/wordLabApi';
import { WLPage, WL_BTN } from '@/components/wordlab/WLPage';

export default function CardPage() {
  const { locale } = useLocale();
  const s = wordLabT(locale);
  const q = useQuery({ queryKey: ['wl-card'], queryFn: wordLabApi.mistakeCard });
  const [copied, setCopied] = useState(false);
  const d = q.data;

  const share = async () => {
    if (!d?.word) return;
    const text = `${d.word} = ${d.meaning}${d.example ? `\n“${d.example}”` : ''}\n\n${s.cardTag} · lexiswords.com`;
    try {
      if (navigator.share) await navigator.share({ text });
      else { await navigator.clipboard.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 1800); }
    } catch { /* kullanıcı paylaşımı iptal etti */ }
  };

  return (
    <WLPage title={s.cardTitle} sub={s.cardSub} loading={q.isLoading} error={q.isError} onRetry={() => q.refetch()} empty={!!d && !d.available}>
      {d?.available && (
        <div className="space-y-4">
          <div className="rounded-3xl bg-[#1d3d8c] p-6 text-center text-white">
            {!!d.wrong_count && <p className="text-xs font-extrabold text-amber-200">✗ {d.wrong_count} {s.cardWrong}</p>}
            <p className="mt-2 text-4xl font-extrabold">{d.word}</p>
            <p className="mt-2 text-xl font-bold text-blue-200">{d.meaning}</p>
            {d.example && <p className="mt-3 text-sm italic text-blue-100">{d.example}</p>}
            <p className="mt-5 text-[11px] font-bold text-blue-300">{s.cardTag} · lexiswords.com</p>
          </div>
          <button className={`${WL_BTN} w-full`} onClick={share}>{copied ? s.cardCopied : s.cardShare}</button>
        </div>
      )}
    </WLPage>
  );
}
