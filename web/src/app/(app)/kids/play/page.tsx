'use client';

// app/(app)/kids/play/page.tsx — Oyun Parkı yeni oyunları (mobil kids-play.tsx karşılığı): Dünya Turu soru modelleriyle 10'luk turlar.
// ?mode=picture|listen|type|mix. Doğruda +3 XP + ses; tur bitince "tekrar". Geri: /kids/reinforce.
import { useEffect, useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useLocale } from '@/lib/i18n';
import { userLanguagesApi } from '@/lib/api';
import { TOUR_LANGS } from '@/lib/kidTourData';
import { buildGameQuestions, GAME_MODES, type GameMode } from '@/lib/kidQuestions';
import { parkT } from '@/lib/kidParkStrings';
import { kidTourT } from '@/lib/kidTourStrings';
import { useKidTourProgress } from '@/lib/kidTourProgress';
import { QuizRunner } from '@/components/kids/QuizRunner';
import { KidBackBar } from '@/components/kids/KidBackBar';
import { Mascot } from '@/components/Mascot';

export default function KidsPlayPage() {
  const { locale } = useLocale();
  const p = parkT(locale);
  const t = kidTourT(locale);
  const prog = useKidTourProgress();
  const [mode, setMode] = useState<GameMode>('mix');
  const [round, setRound] = useState(0);
  useEffect(() => {
    const m = new URLSearchParams(window.location.search).get('mode');
    if (m && GAME_MODES.includes(m as GameMode)) setMode(m as GameMode);
  }, []);
  const langsQ = useQuery({ queryKey: ['kid-my-languages'], queryFn: userLanguagesApi.getAll, staleTime: 60_000 });
  const activeCode = langsQ.data?.find((l) => l.is_active)?.learning_lang;
  const lang = activeCode && TOUR_LANGS.some((l) => l.code === activeCode) ? activeCode : 'en';
  const rtl = !!TOUR_LANGS.find((l) => l.code === lang)?.rtl;
  const items = useMemo(() => buildGameQuestions(lang, mode, mode === 'mix' ? 12 : 10, round), [lang, mode, round]);
  const title = { picture: p.picture, listen: p.listen, type: p.type, mix: p.mix }[mode];
  const sub = { picture: p.pictureSub, listen: p.listenSub, type: p.typeSub, mix: p.mixSub }[mode];
  return (
    <div className="mx-auto max-w-lg px-4 pb-10 pt-6 text-white">
      <div className="flex items-center gap-3">
        <Mascot who={round % 2 === 0 ? 'lexo' : 'lexa'} pose="mutlu" size={52} />
        <div>
          <h1 className="text-2xl font-extrabold">{title}</h1>
          <p className="text-sm text-[#AEBBEA]">{sub}</p>
        </div>
      </div>
      <div className="mt-4 rounded-3xl bg-white p-4 text-[#14286E]">
        <QuizRunner key={`${mode}-${round}`} items={items} lang={lang} rtl={rtl} t={t} onXp={prog.addXp} onComplete={() => {}} onContinue={() => setRound((r) => r + 1)} />
      </div>
      <KidBackBar href="/kids/reinforce" />
    </div>
  );
}
