'use client';

// app/(app)/lexo-games/lang/page.tsx — "Hangi Dil?" (D3, 26 Aralık 2026): cümleyi dinle, 13 dilden hangisi olduğunu bul.
// Tarayıcının konuşma sentezi kullanılır; o dilin sesi yoksa cümle yazılı gösterilir.
import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useLocale } from '@/lib/i18n';
import { gamesT, lexoGamesApi } from '@/lib/lexoGames';
import { Mascot } from '@/components/Mascot';
import { GameFrame, ResultCard } from '@/components/lexo/GameFrame';
import { ttsLang } from '@/lib/gameText';
import { NATIVE_NAMES, hasVoice, langName, whichT, type WhichMode } from '@/lib/whichLang';

const GRADIENT = 'linear-gradient(120deg,#0D9488,#115E59)';

function speak(text: string, lang: string, rate: number) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = ttsLang(lang);
    u.rate = rate;
    const voice = window.speechSynthesis.getVoices().find((v) => hasVoice([v.lang], lang));
    if (voice) u.voice = voice;
    window.speechSynthesis.speak(u);
  } catch { /* sessiz */ }
}

export default function WhichLangGame() {
  const { locale } = useLocale();
  const g = gamesT(locale);
  const t = whichT(locale);
  const [mode, setMode] = useState<WhichMode | null>(null);
  const [session, setSession] = useState(0);
  const q = useQuery({ queryKey: ['lexo-game', 'lang', mode, locale, session], queryFn: () => lexoGamesApi.whichLang(mode as WhichMode, locale), enabled: !!mode, staleTime: Infinity, gcTime: 0 });
  const rounds = q.data ?? [];
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [voices, setVoices] = useState<string[]>([]);

  const cur = rounds[idx];
  const over = rounds.length > 0 && idx >= rounds.length;

  useEffect(() => {
    if (!('speechSynthesis' in window)) return;
    const load = () => setVoices(window.speechSynthesis.getVoices().map((v) => v.lang));
    const id = setTimeout(load, 0);
    window.speechSynthesis.addEventListener('voiceschanged', load);
    return () => { clearTimeout(id); window.speechSynthesis.removeEventListener('voiceschanged', load); };
  }, []);
  useEffect(() => () => { try { window.speechSynthesis?.cancel(); } catch { /* sessiz */ } }, [cur]);

  const start = (m: WhichMode) => { setIdx(0); setPicked(null); setScore(0); setMode(m); setSession((s) => s + 1); };
  const pick = (opt: string) => {
    if (!cur || picked) return;
    setPicked(opt);
    if (opt === cur.lang) setScore((s) => s + 1);
  };
  const next = () => { setIdx((i) => i + 1); setPicked(null); };
  const ok = picked !== null && picked === cur?.lang;
  const voiced = cur ? hasVoice(voices, cur.lang) : true;

  return (
    <GameFrame g={g} emoji="🌍" title={g.langName} noSource loading={!!mode && q.isLoading} error={q.isError} empty={!!mode && !q.isLoading && !q.isError && rounds.length < 3} emptyText={g.empty}>
      {!mode ? (
        <>
          <div className="rounded-3xl bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800 shadow-sm p-5 text-center space-y-2">
            <Mascot who="lexo" pose="dusunuyor" size={96} className="mx-auto lx-float" />
            <p className="text-sm text-gray-500 dark:text-slate-400">{t.intro}</p>
          </div>
          <button onClick={() => start('normal')} className="w-full rounded-2xl py-3 text-sm font-bold text-white" style={{ background: '#0D9488' }}>{t.normal}</button>
          <button onClick={() => start('hard')} className="w-full rounded-2xl py-3 text-sm font-bold text-white" style={{ background: GRADIENT }}>{t.hard}</button>
        </>
      ) : !over && cur ? (
        <>
          <div className="rounded-3xl bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800 shadow-sm p-5 text-center space-y-2">
            <p className="text-xs font-bold tracking-wider text-gray-400">{g.round.toUpperCase()} {idx + 1}/{rounds.length}</p>
            <Mascot who="lexo" pose={picked === null ? 'bekliyor' : ok ? 'mutlu' : 'saskin'} size={76} className={`mx-auto ${picked === null ? 'lx-float' : ok ? 'lx-bounce' : 'lx-shake'}`} />
            {voiced ? (
              <>
                <button onClick={() => speak(cur.text, cur.lang, 1)} aria-label={t.listen}
                  className="mx-auto flex h-[72px] w-[72px] items-center justify-center rounded-full text-3xl text-white" style={{ background: GRADIENT }}>🔊</button>
                <button onClick={() => speak(cur.text, cur.lang, 0.6)} className="text-sm font-bold text-gray-500 dark:text-slate-400">🐢 {t.slow}</button>
              </>
            ) : (
              <p className="text-xs text-gray-400">{t.noVoice}</p>
            )}
            {(!voiced || picked !== null) && <p dir="auto" className="text-lg font-bold text-gray-900 dark:text-white">{cur.text}</p>}
            {picked !== null && cur.meaning && <p dir="auto" className="text-sm text-gray-500 dark:text-slate-400">{t.meaning}: {cur.meaning}</p>}
            <p className="text-sm text-gray-500 dark:text-slate-400">{t.question}</p>
          </div>
          <div className="space-y-2">
            {cur.options.map((opt) => {
              const isAnswer = opt === cur.lang;
              const isPicked = picked === opt;
              const cls = picked === null
                ? 'border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-gray-900 dark:text-white'
                : isAnswer ? 'border-green-500 bg-green-50 dark:bg-green-950 text-green-700 dark:text-green-300'
                : isPicked ? 'border-red-500 bg-red-50 dark:bg-red-950 text-red-600 dark:text-red-300'
                : 'border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-gray-400';
              return (
                <button key={opt} disabled={picked !== null} onClick={() => pick(opt)} className={`w-full rounded-2xl border-2 py-3 ${cls}`}>
                  <span className="block text-lg font-extrabold">{langName(opt, locale)}</span>
                  {NATIVE_NAMES[opt] !== langName(opt, locale) && <span className="block text-xs opacity-70">{NATIVE_NAMES[opt]}</span>}
                </button>
              );
            })}
          </div>
          {picked !== null && (
            <div className="lx-pop space-y-3">
              <p className={`text-sm font-semibold text-center ${ok ? 'text-green-600' : 'text-red-500'}`}>{ok ? t.right : `${t.answer}: ${langName(cur.lang, locale)}`}</p>
              <button onClick={next} className="w-full rounded-2xl py-3 text-sm font-bold text-white" style={{ background: GRADIENT }}>{idx + 1 >= rounds.length ? g.finish : g.next}</button>
            </div>
          )}
        </>
      ) : over ? (
        <ResultCard g={g} emoji="🌍" title={g.langDone} lines={[g.score.replace('{c}', String(score)).replace('{t}', String(rounds.length))]} gradient={GRADIENT} onAgain={() => { setMode(null); setIdx(0); }} game="lang" score={score} total={rounds.length} />
      ) : null}
    </GameFrame>
  );
}
