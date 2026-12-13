// mobile/src/lib/kidSounds.ts — Dünya Turu ses efektleri (13 Aralık 2026). Programatik üretilmiş, lisans gerektirmeyen sesler (assets/sounds/kid).
// expo-audio require() ile try/catch içinde yüklenir (questSounds.ts ile aynı güvenlik deseni): native modül yoksa sessizce kapalı kalır.
type AudioPlayerLike = { playing: boolean; volume: number; play: () => void; pause: () => void; seekTo: (s: number) => void };
let expoAudio: { createAudioPlayer: (source: number) => AudioPlayerLike } | null = null;
try {
  expoAudio = require('expo-audio');
} catch {
  expoAudio = null;
}

export type KidSound = 'correct' | 'wrong' | 'star' | 'firework' | 'streak' | 'fanfare';
const SRC: Record<KidSound, number> = {
  correct: require('../../assets/sounds/kid/correct.mp3'),
  wrong: require('../../assets/sounds/kid/wrong.mp3'),
  star: require('../../assets/sounds/kid/star.mp3'),
  firework: require('../../assets/sounds/kid/firework.mp3'),
  streak: require('../../assets/sounds/kid/streak.mp3'),
  fanfare: require('../../assets/sounds/kid/fanfare.mp3'),
};
const players: Partial<Record<KidSound, AudioPlayerLike>> = {};

export function playKid(key: KidSound): void {
  if (!expoAudio) return;
  try {
    let p = players[key];
    if (!p) {
      p = expoAudio.createAudioPlayer(SRC[key]);
      players[key] = p;
    }
    p.seekTo(0);
    p.play();
  } catch {
    // ses opsiyonel — akışı bozma
  }
}
