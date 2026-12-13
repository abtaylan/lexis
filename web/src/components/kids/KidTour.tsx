'use client';

// components/kids/KidTour.tsx — Çocuk modu tanıtım turu (mobil KidTour.tsx karşılığı). Menüdeki YALNIZ o öğe ışık altında, geri kalanı karartılır;
// "Anladım" ile sıradaki menüye geçilir. Hedefler KidShell'de data-kidtab="<ad>" ile işaretlenir (görünen — masaüstü yan menü ya da mobil alt çubuk).
// Görüldü bilgisi localStorage 'lexis_kid_tour_seen_v1'. Metinler 13 dilde: lib/kidOnboardStrings.ts.
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { useLocale } from '@/lib/i18n';
import { kidOnboardT } from '@/lib/kidOnboardStrings';
import { kidTourT } from '@/lib/kidTourStrings';
import { kidT } from '@/lib/kidStrings';
import { Mascot } from '@/components/Mascot';

const SEEN_KEY = 'lexis_kid_tour_seen_v1';
const PAD = 4;
type Pose = 'merhaba' | 'mutlu' | 'dusunuyor' | 'bekliyor';
interface Step { target?: string; who: 'lexo' | 'lexa'; pose: Pose }
const STEPS: Step[] = [
  { who: 'lexo', pose: 'merhaba' },
  { target: 'kids', who: 'lexa', pose: 'mutlu' },
  { target: 'kids-cartoon', who: 'lexo', pose: 'merhaba' },
  { target: 'kids-reinforce', who: 'lexa', pose: 'mutlu' },
  { target: 'kids-songs', who: 'lexo', pose: 'mutlu' },
  { target: 'kids-me', who: 'lexa', pose: 'dusunuyor' },
  { target: 'parent', who: 'lexo', pose: 'bekliyor' },
  { who: 'lexa', pose: 'mutlu' },
];

function findTarget(name: string): DOMRect | null {
  const els = Array.from(document.querySelectorAll<HTMLElement>(`[data-kidtab="${name}"]`));
  const el = els.find((e) => e.offsetParent !== null && e.getBoundingClientRect().width > 0);
  return el ? el.getBoundingClientRect() : null;
}

const REPLAY = 'lexis:kid-tour-replay';
/** Ben sayfasındaki "turu yeniden izle" düğmesi bunu çağırır. */
export const replayKidTour = () => window.dispatchEvent(new Event(REPLAY));

export function KidTour() {
  const { locale } = useLocale();
  const s = kidOnboardT(locale);
  const tt = kidTourT(locale);
  const t = kidT(locale);
  const [visible, setVisible] = useState(false);
  const [idx, setIdx] = useState(0);
  const [box, setBox] = useState<DOMRect | null>(null);
  const nextRef = useRef<HTMLButtonElement>(null);
  const cur = STEPS[idx];

  useEffect(() => {
    let seen = true;
    try { seen = !!window.localStorage.getItem(SEEN_KEY); } catch { /* özel mod: göster */ seen = false; }
    if (seen) return;
    const timer = setTimeout(() => setVisible(true), 1200);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const h = () => { setIdx(0); setBox(null); setVisible(true); };
    window.addEventListener(REPLAY, h);
    return () => window.removeEventListener(REPLAY, h);
  }, []);

  const close = useCallback(() => {
    try { window.localStorage.setItem(SEEN_KEY, '1'); } catch { /* sessiz */ }
    setVisible(false);
    setIdx(0);
    setBox(null);
  }, []);

  useLayoutEffect(() => {
    if (!visible || !cur) return;
    const measure = () => setBox(cur.target ? findTarget(cur.target) : null);
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [visible, cur]);

  useEffect(() => {
    if (!visible) return;
    nextRef.current?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') close(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [visible, idx, close]);

  if (!visible || !cur) return null;
  const last = idx >= STEPS.length - 1;
  const first = idx === 0;
  const labels: Record<string, string> = { kids: tt.menuTour, 'kids-cartoon': tt.menuCartoon, 'kids-reinforce': tt.menuPark, 'kids-songs': tt.menuSongs, 'kids-me': tt.menuMe, parent: t.menuParent };
  const title = first ? s.wt : last ? s.ft : labels[cur.target ?? ''];
  const line = first ? s.wl : last ? s.fl : s.l[idx - 1];

  return (
    <div className="fixed inset-0 z-[110]" role="dialog" aria-modal="true" aria-label={title}>
      {box ? (
        <div
          className="pointer-events-none absolute rounded-2xl border-[3px] border-[#FFC83D] transition-all duration-300 motion-reduce:transition-none"
          style={{ left: box.left - PAD, top: box.top - PAD, width: box.width + PAD * 2, height: box.height + PAD * 2, boxShadow: '0 0 0 9999px rgba(6,12,40,0.78)' }}
        />
      ) : (
        <div className="absolute inset-0 bg-[#060C28]/80" />
      )}
      <div className={`absolute inset-x-4 flex justify-center ${box ? 'top-6' : 'inset-y-0 items-center'}`}>
        <div className="relative w-full max-w-sm rounded-3xl border-b-[5px] border-[#0D1B4F] bg-[#1F3A8F] p-4 text-white">
          <button type="button" onClick={close} aria-label={s.skip} className="absolute right-3 top-3 text-[#AEBBEA] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFC83D]"><X size={18} /></button>
          <div className="flex items-center gap-2.5">
            <Mascot who={cur.who} pose={cur.pose} size={64} />
            <div className="min-w-0 flex-1 pr-5">
              <p className="text-xs font-extrabold text-[#FFC83D]">{cur.who === 'lexo' ? 'Lexo' : 'Lexa'} · {idx + 1}/{STEPS.length}</p>
              <h2 className="mt-0.5 text-lg font-extrabold">{title}</h2>
            </div>
          </div>
          <p className="mt-2.5 rounded-2xl bg-[#FFF6E5] px-3.5 py-2.5 text-[15px] font-semibold leading-snug text-[#14286E]">{line}</p>
          <div className="mt-3 flex items-center gap-2">
            {!first && <button type="button" onClick={() => setIdx((i) => i - 1)} className="rounded-2xl border-2 border-[#4C6FFF] px-3.5 py-2 text-sm font-bold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFC83D]">{s.back}</button>}
            <button type="button" onClick={close} className="px-2 py-2 text-sm font-bold text-[#AEBBEA]">{s.skip}</button>
            <button ref={nextRef} type="button" onClick={() => (last ? close() : setIdx((i) => i + 1))} className="flex-1 rounded-2xl border-b-4 border-[#C99A10] bg-[#FFC83D] py-2.5 text-[15px] font-black text-[#14286E] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white">
              {last ? s.done : first ? s.start : s.ok}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
