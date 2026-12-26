'use client';

// app/(app)/lexo-games/script/page.tsx — "Yazı Sistemi Atölyesi" (E3, 26 Aralık 2026). Mobil: mobile/src/app/(app)/lexo-script.tsx
import { useState } from 'react';
import { useLocale } from '@/lib/i18n';
import { scriptGloss, scriptT } from '@/lib/scriptStrings';
import { useAuth } from '@/store/auth';
import { gamesT } from '@/lib/lexoGames';
import { GameFrame, ResultCard } from '@/components/lexo/GameFrame';
import { SCRIPTS, scriptPreview, scriptRounds, type Script, type ScriptRound } from '@/lib/scriptWorkshop';

const GRADIENT = 'linear-gradient(120deg,#0F766E,#134E4A)';
const BOX = 'rounded-2xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-4';

export default function ScriptGame() {
  const { locale } = useLocale();
  const g = gamesT(locale);
  const t = scriptT(locale);
  const { user } = useAuth();
  const own = SCRIPTS.find((s) => s.id === user?.learning_lang)?.id;
  const [script, setScript] = useState<Script | null>(null);
  const [rounds, setRounds] = useState<ScriptRound[]>([]);
  const [index, setIndex] = useState(0);
  const [used, setUsed] = useState<number[]>([]);
  const [wrong, setWrong] = useState<number | null>(null);
  const [slip, setSlip] = useState(false);
  const [hint, setHint] = useState(false);
  const [clean, setClean] = useState(0);
  const selected = script ?? own ?? 'ko';
  const round = rounds[index];
  const solved = !!round && used.length === round.item.parts.length;

  const reset = () => { setUsed([]); setWrong(null); setSlip(false); setHint(false); };
  const start = () => { setRounds(scriptRounds(selected)); setIndex(0); setClean(0); reset(); };
  const tap = (i: number) => {
    if (!round || solved || used.includes(i)) return;
    if (round.tiles[i] !== round.item.parts[used.length]) { setWrong(i); setSlip(true); return; }
    setWrong(null);
    setUsed([...used, i]);
    if (used.length + 1 === round.item.parts.length && !slip) setClean((n) => n + 1);
  };
  const next = () => { setIndex((i) => i + 1); reset(); };

  return (
    <GameFrame g={g} emoji="✍️" title={g.scriptName} noSource>
      {rounds.length === 0 ? (
        <div className={`${BOX} flex flex-col items-center gap-3 text-center`}>
          <p className="text-sm text-gray-500 dark:text-slate-400">{g.scriptDesc}</p>
          <div className="flex flex-wrap justify-center gap-2">
            {SCRIPTS.map((s) => (
              <button key={s.id} type="button" aria-pressed={selected === s.id} onClick={() => setScript(s.id)}
                className={`rounded-full border px-4 py-2 font-extrabold ${selected === s.id ? 'border-teal-700 bg-teal-700 text-white' : 'border-gray-200 dark:border-slate-700 text-gray-900 dark:text-slate-100'}`}>
                {s.label}
              </button>
            ))}
          </div>
          <button type="button" onClick={start} className="w-full rounded-2xl py-3 font-extrabold text-white" style={{ background: GRADIENT }}>{g.start} ▶</button>
        </div>
      ) : !round ? (
        <ResultCard g={g} emoji="🖌️" title={g.scriptDone} lines={[t.result.replace('{n}', String(clean)).replace('{total}', String(rounds.length))]} gradient={GRADIENT} onAgain={() => setRounds([])} game="script" score={clean} total={rounds.length} />
      ) : (
        <div className="space-y-3">
          <div className={`${BOX} flex flex-col items-center gap-2 text-center`}>
            <p className="text-xs text-gray-500">{index + 1}/{rounds.length} · {t.build}</p>
            <p className="text-2xl font-extrabold text-gray-900 dark:text-slate-100">{scriptGloss(locale, round.item.concept)}</p>
            <p className="italic text-gray-500">{round.item.reading}</p>
            <p dir="auto" lang={round.item.script} className={`min-h-16 text-5xl font-extrabold ${solved ? 'text-emerald-600' : 'text-gray-900 dark:text-slate-100'}`}>{scriptPreview(round.item, used.length) || '▢'}</p>
            {hint && !solved ? <p lang={round.item.script} className="text-3xl text-gray-400">{round.item.target}</p> : null}
          </div>
          {solved ? (
            <>
              <p role="status" className="text-center font-extrabold text-emerald-600">{t.right} <bdi lang={round.item.script}>{round.item.parts.join(' + ')} = {round.item.target}</bdi></p>
              <button type="button" onClick={next} className="w-full rounded-2xl py-3 font-extrabold text-white" style={{ background: GRADIENT }}>{t.next}</button>
            </>
          ) : (
            <>
              <div className="flex flex-wrap justify-center gap-2">
                {round.tiles.map((tile, i) => (
                  <button key={i} type="button" lang={round.item.script} disabled={used.includes(i)} onClick={() => tap(i)}
                    className={`h-16 min-w-16 rounded-2xl border-2 px-3 text-3xl font-bold disabled:opacity-25 ${wrong === i ? 'border-rose-500 text-rose-600' : 'border-gray-200 dark:border-slate-700 text-gray-900 dark:text-slate-100'}`}>
                    {tile}
                  </button>
                ))}
              </div>
              {hint ? null : (
                <button type="button" onClick={() => { setHint(true); setSlip(true); }} className="mx-auto block p-2 font-bold text-gray-500">💡 {t.hint}</button>
              )}
            </>
          )}
        </div>
      )}
    </GameFrame>
  );
}
