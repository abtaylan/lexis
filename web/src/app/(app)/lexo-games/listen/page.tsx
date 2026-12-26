'use client';

// app/(app)/lexo-games/listen/page.tsx — "Dinle ve Bul" (7 Aralık 2026'da açıldı): kelimeyi duy, doğru yazılışı seç.
// Mikrofon gerekmez; tarayıcının konuşma sentezi (İngilizce) kullanılır.
import { useCallback, useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useLocale } from '@/lib/i18n';
import { gamesT, lexoGamesApi } from '@/lib/lexoGames';
import { Mascot } from '@/components/Mascot';
import { GameFrame, ResultCard } from '@/components/lexo/GameFrame';
import { withSource } from '@/components/lexo/SourcePicker';
import { gameSourceParam } from '@/store/gameSource';
import { ttsLang } from '@/lib/gameText';

const GRADIENT = 'linear-gradient(120deg,#64748B,#334155)';

function ListenGame() {
  const { locale } = useLocale();
  const g = gamesT(locale);
  const [session, setSession] = useState(0);
  const q = useQuery({ queryKey: ['lexo-game', 'listen', session, gameSourceParam() ?? 'system'], queryFn: () => lexoGamesApi.listen(6), staleTime: Infinity, gcTime: 0 });
  const rounds = q.data?.rounds ?? [];
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [score, setScore] = useState(0);

  const cur = rounds[idx];
  const over = rounds.length > 0 && idx >= rounds.length;

  const speak = useCallback((text: string, lang?: string) => {
    if (!text || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = ttsLang(lang);
      window.speechSynthesis.speak(u);
    } catch { /* sessiz */ }
  }, []);

  // Her yeni turda kelimeyi otomatik bir kez seslendir (tarayıcı otomatik oynatmayı engellerse düğme kullanılır).
  // Seslendirme otomatik başlamaz; ses ikonuna tıklayınca çalar (mobil ile aynı, 8 Aralık 2026).
  useEffect(() => () => { try { window.speechSynthesis?.cancel(); } catch { /* sessiz */ } }, [cur]);

  const pick = (opt: string) => {
    if (!cur || picked) return;
    setPicked(opt);
    if (opt === cur.answer) setScore((s) => s + 1);
  };
  const next = () => { setIdx((i) => i + 1); setPicked(null); };
  const again = () => { setIdx(0); setPicked(null); setScore(0); setSession((s) => s + 1); };
  const ok = picked !== null && picked === cur?.answer;

  return (
    <GameFrame g={g} emoji="🎧" title={g.listenName} loading={q.isLoading} error={q.isError} empty={!q.isLoading && rounds.length < 3}>
      {!over && cur ? (
        <>
          <div className="rounded-3xl bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800 shadow-sm p-5 text-center space-y-2">
            <p className="text-xs font-bold tracking-wider text-gray-400">{g.round.toUpperCase()} {idx + 1}/{rounds.length}</p>
            <Mascot who="lexa" pose={picked === null ? 'bekliyor' : ok ? 'mutlu' : 'saskin'} size={84} className={`mx-auto ${picked === null ? 'lx-float' : ok ? 'lx-bounce' : 'lx-shake'}`} />
            <button onClick={() => speak(cur.tts_text, cur.lang)} aria-label={g.hearAgain}
              className="mx-auto flex h-[72px] w-[72px] items-center justify-center rounded-full text-3xl text-white" style={{ background: GRADIENT }}>🔊</button>
            <p className="text-sm text-gray-500 dark:text-slate-400">{g.listenPrompt}</p>
          </div>
          <div className="space-y-2">
            {cur.options.map((opt) => {
              const isAnswer = opt === cur.answer;
              const isPicked = picked === opt;
              const cls = picked === null
                ? 'border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-gray-900 dark:text-white'
                : isAnswer ? 'border-green-500 bg-green-50 dark:bg-green-950 text-green-700 dark:text-green-300'
                : isPicked ? 'border-red-500 bg-red-50 dark:bg-red-950 text-red-600 dark:text-red-300'
                : 'border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-gray-400';
              return (
                <button key={opt} disabled={picked !== null} onClick={() => pick(opt)}
                  className={`w-full rounded-2xl border-2 py-3.5 text-lg font-extrabold ${cls}`}>{opt}</button>
              );
            })}
          </div>
          {picked !== null && (
            <div className="lx-pop space-y-3">
              <p className={`text-sm font-semibold text-center ${ok ? 'text-green-600' : 'text-red-500'}`}>{ok ? g.correct : `${g.answerWas}: ${cur.answer}`}</p>
              <button onClick={next} className="w-full rounded-2xl py-3 text-sm font-bold text-white" style={{ background: GRADIENT }}>{idx + 1 >= rounds.length ? g.finish : g.next}</button>
            </div>
          )}
        </>
      ) : (
        <ResultCard g={g} emoji="🎧" title={g.listenDone} lines={[g.score.replace('{c}', String(score)).replace('{t}', String(rounds.length))]} gradient={GRADIENT} onAgain={again} game="listen" score={score} total={rounds.length} />
      )}
    </GameFrame>
  );
}

export default withSource(ListenGame);
