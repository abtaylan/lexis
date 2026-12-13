// mobile/src/lib/kidSounds.ts — Dünya Turu ses efektleri (13 Aralık 2026). Programatik üretilmiş, lisans gerektirmeyen sesler (assets/sounds/kid).
// expo-audio require() ile try/catch içinde yüklenir (questSounds.ts ile aynı güvenlik deseni): native modül yoksa sessizce kapalı kalır.
// Her çalışta YENİ oynatıcı oluşturulur (aynı oynatıcıyı başa sarıp tekrar çalmak ikinci seferde sessiz kalabiliyordu), kısa süre sonra serbest bırakılır.
type AudioPlayerLike = { play: () => void; remove?: () => void };
let expoAudio: { createAudioPlayer: (source: number) => AudioPlayerLike } | null = null;
try {
  expoAudio = require('expo-audio');
} catch {
  expoAudio = null;
}

export type KidSound = 'correct1' | 'correct2' | 'correct3' | 'correct4' | 'wrong' | 'star' | 'firework' | 'streak' | 'fanfare' | 'slide' | 'pop' | 'locked';
const SRC: Record<KidSound, number> = {
  correct1: require('../../assets/sounds/kid/correct1.mp3'),
  correct2: require('../../assets/sounds/kid/correct2.mp3'),
  correct3: require('../../assets/sounds/kid/correct3.mp3'),
  correct4: require('../../assets/sounds/kid/correct4.mp3'),
  wrong: require('../../assets/sounds/kid/wrong.mp3'),
  star: require('../../assets/sounds/kid/star.mp3'),
  firework: require('../../assets/sounds/kid/firework.mp3'),
  streak: require('../../assets/sounds/kid/streak.mp3'),
  fanfare: require('../../assets/sounds/kid/fanfare.mp3'),
  slide: require('../../assets/sounds/kid/slide.mp3'),
  pop: require('../../assets/sounds/kid/pop.mp3'),
  locked: require('../../assets/sounds/kid/locked.mp3'),
};
const RELEASE_MS: Partial<Record<KidSound, number>> = { firework: 7000, slide: 4000 };

export function playKid(key: KidSound): void {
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
    }, RELEASE_MS[key] ?? 3000);
  } catch {
    // ses opsiyonel — akışı bozma
  }
}

let correctN = 0;
/** 4 farklı başarı melodisini sırayla çalar (her doğru cevapta bir sonraki). */
export function playCorrect(): void {
  const keys = ['correct1', 'correct2', 'correct3', 'correct4'] as const;
  playKid(keys[correctN++ % keys.length]);
}
