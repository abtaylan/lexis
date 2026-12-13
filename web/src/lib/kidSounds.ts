// web/src/lib/kidSounds.ts — Dünya Turu ses efektleri (mobil kidSounds.ts'in web karşılığı). Dosyalar: public/sounds/kid/*.mp3.
// Her çalışta yeni <audio> oluşturulur (aynı öğeyi başa sarıp tekrar çalmak bazı tarayıcılarda sessiz kalır). Hata sessiz geçilir.
export type KidSound = 'correct1' | 'correct2' | 'correct3' | 'correct4' | 'wrong' | 'star' | 'firework' | 'streak' | 'fanfare' | 'slide' | 'pop' | 'locked';

export function playKid(key: KidSound): void {
  if (typeof window === 'undefined') return;
  try {
    const a = new Audio(`/sounds/kid/${key}.mp3`);
    a.volume = 0.9;
    void a.play().catch(() => {});
  } catch {
    /* ses opsiyonel */
  }
}

let correctN = 0;
/** 4 farklı başarı melodisini sırayla çalar. */
export function playCorrect(): void {
  const keys = ['correct1', 'correct2', 'correct3', 'correct4'] as const;
  playKid(keys[correctN++ % keys.length]);
}

/** Tarayıcı sesli okuma (dinle soruları). Dil kodu: 'en' → en-US vb. */
export function speak(text: string, lang: string): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    const map: Record<string, string> = { en: 'en-US', tr: 'tr-TR', ar: 'ar-SA', ru: 'ru-RU', de: 'de-DE', fr: 'fr-FR', es: 'es-ES', it: 'it-IT', pt: 'pt-PT', nl: 'nl-NL', ja: 'ja-JP', ko: 'ko-KR', zh: 'zh-CN' };
    u.lang = map[lang] ?? lang;
    u.rate = 0.85;
    window.speechSynthesis.speak(u);
  } catch {
    /* sessiz */
  }
}
