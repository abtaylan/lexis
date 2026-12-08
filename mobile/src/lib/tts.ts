// mobile/src/lib/tts.ts — iOS'ta ilk seslendirmenin başı kesiliyor (ses oturumu "soğuk" başlıyor);
// ikinci dokunuşta düzgün çıkması bu yüzden. Çözüm: gerçek kelimeden ÖNCE sessiz (volume 0) bir ön ısıtma
// konuşması yapıp ses oturumunun açılmasını beklemek. Bir süre kullanılmadıysa tekrar ısıtılır.
import * as Speech from 'expo-speech';
import { Platform } from 'react-native';

const IDLE_MS = 6000;     // bu kadar süre sessizlikten sonra oturum tekrar soğur
const WARM_WAIT_MS = 400; // ısıtma konuşmasının oturumu açması için bekleme
let lastSpokeAt = 0;

const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

/** Ses oturumunu önceden aç (ekran açılırken çağır). Sessizdir. */
export async function warmUpTts(language?: string): Promise<void> {
  if (Platform.OS !== 'ios') return;
  try {
    Speech.speak('a', { language, volume: 0, rate: 2 });
    await sleep(WARM_WAIT_MS);
    lastSpokeAt = Date.now();
  } catch { /* sessiz */ }
}

/** Kelimeyi seslendir. Çalan bir konuşma varsa durdurur; oturum soğuksa önce ısıtır. */
export async function speakWord(text: string, language?: string, onError?: () => void): Promise<void> {
  if (!text) return;
  try {
    if (await Speech.isSpeakingAsync()) {
      Speech.stop();
      await sleep(250);
    } else if (Platform.OS === 'ios' && Date.now() - lastSpokeAt > IDLE_MS) {
      await warmUpTts(language);
    }
    Speech.speak(text, { language, onError });
    lastSpokeAt = Date.now();
  } catch { /* sessiz */ }
}
