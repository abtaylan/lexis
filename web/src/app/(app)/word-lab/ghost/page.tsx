'use client';

// app/(app)/word-lab/ghost/page.tsx — "Hayalet Düello" (9 Aralık 2026). Mobil: mobile/src/app/(app)/word-lab-ghost.tsx
// Hayalet = kullanıcının o kelimedeki SON denemesi (doğru/yanlış + süre). Yoksa kolaylık katsayısından tahmin.
import { useRef, useState } from 'react';
import { useLocale } from '@/lib/i18n';
import { wordLabT } from '@/lib/wordLabStrings';
import { wordLabApi, type GhostRound } from '@/lib/wordLabApi';
import { WLPage, WL_BTN } from '@/components/wordlab/WLPage';
import { GhostMascot } from '@/components/wordlab/WLIcons';

export default function GhostPage() {
  const { locale } = useLocale();
  const s = wordLabT(locale);
  const [rounds, setRounds] = useState<GhostRound[] | null>(null);
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [me, setMe] = useState(0);
  const [ghost, setGhost] = useState(0);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState(false);
  const [needMore, setNeedMore] = useState(false);
  const t0 = useRef(Date.now());

  const start = async () => {
    setBusy(true); setErr(false); setNeedMore(false);
    try {
      const d = await wordLabApi.ghostStart(8);
      if (!d.available || !d.rounds) { setNeedMore(true); return; }
      setRounds(d.rounds); setIdx(0); setPicked(null); setMe(0); setGhost(0); t0.current = Date.now();
    } catch { setErr(true); } finally { setBusy(false); }
  };

  const r = rounds?.[idx];
  const done = !!rounds && idx >= rounds.length;
  const choose = (opt: string) => {
    if (!r || picked) return;
    const ms = Date.now() - t0.current;
    const ok = opt === r.answer;
    const g = r.ghost;
    const gms = Math.min(g.time_ms, 15000);
    setPicked(opt);
    if (ok && (!g.correct || ms <= gms)) setMe((v) => v + 1);
    else if (g.correct && (!ok || gms < ms)) setGhost((v) => v + 1);
  };
  const next = () => { setIdx((i) => i + 1); setPicked(null); t0.current = Date.now(); };

  return (
    <WLPage title={s.ghostTitle} sub={s.ghostSub} error={err} onRetry={start}>
      {!rounds ? (
        <div className="space-y-3">
          {needMore && <p className="text-center text-gray-500">{s.ghostNeed}</p>}
          <button className={`${WL_BTN} w-full`} onClick={start} disabled={busy}>{s.ghostStart}</button>
        </div>
      ) : done ? (
        <div className="space-y-3 text-center">
          <div className="flex justify-center"><GhostMascot size={me > ghost ? 72 : 96} /></div>
          <p className="text-lg font-extrabold text-gray-900 dark:text-white">{me > ghost ? s.ghostWin : me < ghost ? s.ghostLose : s.ghostDraw}</p>
          <p className="text-gray-500">{s.ghostYou} {me} – {ghost} {s.ghostGhost}</p>
          <button className={WL_BTN} onClick={start}>{s.ghostAgain}</button>
        </div>
      ) : r ? (
        <div className="space-y-3">
          <div className="flex justify-between text-sm font-extrabold">
            <span className="text-[#378ADD]">{s.ghostYou}: {me}</span>
            <span className="text-gray-500">{s.ghostRound} {idx + 1}/{rounds.length}</span>
            <span className="flex items-center gap-1 text-gray-500"><GhostMascot size={22} /> {ghost}</span>
          </div>
          <div className="rounded-2xl bg-blue-50 p-6 text-center text-3xl font-extrabold text-gray-900 dark:bg-blue-500/10 dark:text-white">{r.word}</div>
          {r.options.map((o) => {
            const isAns = o === r.answer;
            const cls = picked
              ? isAns ? 'border-green-500 bg-green-50 dark:bg-green-500/10' : o === picked ? 'border-red-500 bg-red-50 dark:bg-red-500/10' : 'border-gray-200 dark:border-slate-700'
              : 'border-gray-200 hover:border-[#378ADD] dark:border-slate-700';
            return (
              <button key={o} onClick={() => choose(o)} className={`w-full rounded-2xl border-2 bg-white p-3.5 text-left font-bold text-gray-900 dark:bg-slate-900 dark:text-white ${cls}`}>{o}</button>
            );
          })}
          {picked && (
            <>
              <p className="text-center text-xs text-gray-500">
                {s.ghostGhost}: {r.ghost.correct ? '✓' : '✗'} · {(r.ghost.time_ms / 1000).toFixed(1)}s · {r.ghost.real ? s.ghostReal : s.ghostEstimated}
              </p>
              <button className={`${WL_BTN} w-full`} onClick={next}>→</button>
            </>
          )}
        </div>
      ) : null}
    </WLPage>
  );
}
