// mobile/src/lib/fishingSounds.ts — Olta Düellosu ses efektleri (assets/sounds/fishing,
// programatik üretilmiş, lisans gerektirmeyen). kidSounds.ts ile AYNI güvenlik deseni:
// expo-audio try/catch içinde yüklenir (native modül yoksa sessiz kalır), her çalışta
// yeni oynatıcı oluşturulup kısa süre sonra serbest bırakılır.
type AudioPlayerLike = { play: () => void; remove?: () => void };
let expoAudio: { createAudioPlayer: (source: number) => AudioPlayerLike } | null = null;
try {
  expoAudio = require('expo-audio');
} catch {
  expoAudio = null;
}

export type FishingSound = 'catch' | 'opponent' | 'tangle';
const SRC: Record<FishingSound, number> = {
  catch: require('../../assets/sounds/fishing/catch.mp3'),
  opponent: require('../../assets/sounds/fishing/opponent.mp3'),
  tangle: require('../../assets/sounds/fishing/tangle.mp3'),
};

export function playFishing(key: FishingSound): void {
  if (!expoAudio) return;
  try {
    const p = expoAudio.createAudioPlayer(SRC[key]);
    p.play();
    setTimeout(() => {
      try {
        p.remove?.();
      } catch {
        // no-op
      }
    }, 3000);
  } catch {
    // ses opsiyonel — akışı bozma
  }
}
