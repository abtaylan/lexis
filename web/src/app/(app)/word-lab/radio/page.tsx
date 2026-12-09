'use client';

// app/(app)/word-lab/radio/page.tsx — "Haftalık Radyo" (9 Aralık 2026). Mobil: mobile/src/app/(app)/word-lab-radio.tsx
// Zayıf kelimeler sırayla seslendirilir (tarayıcı speechSynthesis): kelime (öğrenme dili) -> anlam (arayüz dili) -> örnek.
import { useEffect, useRef, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useLocale } from '@/lib/i18n';
import { wordLabT } from '@/lib/wordLabStrings';
import { wordLabApi } from '@/lib/wordLabApi';
import { WLPage, WL_BTN } from '@/components/wordlab/WLPage';

export default function RadioPage() {
  const { locale } = useLocale();
  const s = wordLabT(locale);
  const q = useQuery({ queryKey: ['wl-radio'], queryFn: wordLabApi.weeklyRadio });
  const [playing, setPlaying] = useState(false);
  const [cur, setCur] = useState(-1);
  const alive = useRef(false);

  const say = (text: string, lang: string) =>
    new Promise<void>((res) => {
      const u = new SpeechSynthesisUtterance(text);
      u.lang = lang;
      u.onend = () => res();
      u.onerror = () => res();
      window.speechSynthesis.speak(u);
    });

  const play = async () => {
    const d = q.data;
    if (!d?.items.length || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    alive.current = true; setPlaying(true);
    for (let i = 0; i < d.items.length && alive.current; i++) {
      const it = d.items[i];
      setCur(i);
      await say(it.word, d.lang);
      if (!alive.current) break;
      await say(it.meaning, locale);
      if (!alive.current) break;
      if (it.example) await say(it.example, d.lang);
      await new Promise((r) => setTimeout(r, 600));
    }
    alive.current = false; setPlaying(false); setCur(-1);
  };
  const stop = () => { alive.current = false; window.speechSynthesis.cancel(); setPlaying(false); setCur(-1); };
  useEffect(() => () => { alive.current = false; if (typeof window !== 'undefined') window.speechSynthesis?.cancel(); }, []);

  const d = q.data;
  return (
    <WLPage title={s.radioTitle} sub={s.radioSub} loading={q.isLoading} error={q.isError} onRetry={() => q.refetch()} empty={!!d && !d.available}>
      {d?.available && (
        <div className="space-y-3">
          <button className={`${WL_BTN} w-full`} onClick={playing ? stop : play}>{playing ? s.radioStop : s.radioPlay}</button>
          {d.items.map((it, i) => (
            <div key={it.id} className={`rounded-xl border p-3 ${i === cur ? 'border-[#378ADD] bg-blue-50 dark:bg-blue-500/10' : 'border-gray-100 bg-white dark:border-slate-800 dark:bg-slate-900'}`}>
              {i === cur && <p className="text-[11px] font-extrabold text-[#378ADD]">🔊 {s.radioNow}</p>}
              <p className="font-extrabold text-gray-900 dark:text-white">{it.word}</p>
              <p className="text-sm text-gray-500">{it.meaning}</p>
            </div>
          ))}
        </div>
      )}
    </WLPage>
  );
}
