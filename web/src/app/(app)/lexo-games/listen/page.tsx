'use client';

// app/(app)/lexo-games/listen/page.tsx — "Dinle ve Bul" (ALTYAPI). Telaffuz/ses bölümü tamamlanınca
// açılacak: API (`lexoGamesApi.listen`) ve backend `/cartoon/game/listen` hazır; ses dosyaları
// (`audio_url`) veya cihaz TTS'i eklenince bu sayfa tur mantığıyla doldurulur.
import { useLocale } from '@/lib/i18n';
import { gamesT } from '@/lib/lexoGames';
import { Mascot } from '@/components/Mascot';
import { GameFrame } from '@/components/lexo/GameFrame';

export default function ListenGame() {
  const { locale } = useLocale();
  const g = gamesT(locale);
  return (
    <GameFrame g={g} emoji="🎧" title={g.listenName}>
      <div className="text-center py-8 space-y-3">
        <Mascot who="lexa" pose="bekliyor" size={120} className="mx-auto lx-float" />
        <p className="text-sm text-gray-500 dark:text-slate-400">{g.listenSoon}</p>
      </div>
    </GameFrame>
  );
}
