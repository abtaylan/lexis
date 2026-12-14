'use client';

// Odadayken diğer ekranlarda sayfanın üstünde görünen ince yatay çubuk: kalan süre + odaya dön.
// /focus sayfasında gizlenir (orada zaten büyük sayaç var). Süre bitince "tamamlandı" mesajı gösterir.
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Timer, X } from 'lucide-react';
import { useLocale } from '@/lib/i18n';
import { useFocusSession } from '@/store/focusSession';
import { FOCUS_STRINGS, fillN } from '@/lib/focusStrings';

const fmt = (sec: number) => {
  const s = Math.max(0, sec);
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
};

export function FocusBanner() {
  const { locale } = useLocale();
  const pathname = usePathname();
  const f = useFocusSession();
  const t = FOCUS_STRINGS[locale] ?? FOCUS_STRINGS.en;
  if (f.phase === 'lobby' || pathname === '/focus') return null;
  const onBreak = f.myState === 'break';
  return (
    <div role="status" className="sticky top-0 z-30 flex items-center gap-3 bg-indigo-600 px-4 py-2 text-white shadow">
      <Timer className="h-4 w-4 shrink-0" />
      {f.phase === 'room' ? (
        <>
          <span className="text-sm font-bold">{t.nav}</span>
          <span className="rounded-md bg-white/20 px-2 py-0.5 text-sm font-extrabold tabular-nums">{fmt(f.remaining)}</span>
          <span className="hidden text-xs opacity-80 sm:inline">{onBreak ? t.onBreak : t.focusing}</span>
        </>
      ) : (
        <span className="text-sm font-bold">{t.doneTitle} {f.xp && f.xp > 0 ? fillN(t.doneXp, f.xp) : ''}</span>
      )}
      <Link href="/focus" className="ml-auto rounded-full bg-white px-3 py-1 text-xs font-bold text-indigo-700 hover:bg-indigo-50">{t.backToRoom}</Link>
      {f.phase === 'done' && (
        <button type="button" onClick={f.reset} aria-label="close" className="rounded p-1 hover:bg-white/20"><X className="h-4 w-4" /></button>
      )}
    </div>
  );
}
