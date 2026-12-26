// mobile/src/lib/tts.ts — iOS'ta ilk seslendirmenin başı kesiliyordu (Aralık 2026).
//
// KÖK NEDEN: AVSpeechSynthesizer uygulamanın ses oturumunu (AVAudioSession) ancak
// konuşma BAŞLARKEN etkinleştiriyor. Oturum kapalıyken bu etkinleştirme + ses yolunun
// (hoparlör / Bluetooth) açılması ilk ~200-400 ms'yi yutuyor; konuşma bitince oturum
// birkaç saniye açık kaldığı için ikinci dokunuş düzgün çıkıyordu. Ses seviyesi 0 olan
// "ısıtma" konuşması işe yaramadı: iOS sessiz ifadede çıkışı hiç açmıyor.
//
// ÇÖZÜM: ekran açılınca oturumu biz açıyoruz ve ekran boyunca açık tutuyoruz:
//   category = playback (sessiz modda da duyulur), mode = spokenAudio.
// Bunun için zaten build'de olan expo-speech-recognition yerel modülünün
// setCategoryIOS / setAudioSessionActiveIOS fonksiyonları kullanılıyor (yeni native yok).
// Konuşma tanıma oturumu playAndRecord + measurement moduna çeviriyor (ses kısılır);
// tanıma bitince prepareTtsSession() tekrar çağrılarak çalma moduna dönülür.
import * as Speech from 'expo-speech';
import { Platform } from 'react-native';
import { ExpoSpeechRecognitionModule } from 'expo-speech-recognition';

const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
let sessionReady = false;

/** Ses oturumunu çalma için aç ve açık tut. Ekran açılınca ve konuşma tanıma bitince çağır. */
export async function prepareTtsSession(): Promise<void> {
  if (Platform.OS !== 'ios') return;
  try {
    ExpoSpeechRecognitionModule.setCategoryIOS({
      category: 'playback',
      categoryOptions: ['duckOthers'],
      mode: 'spokenAudio',
    });
    ExpoSpeechRecognitionModule.setAudioSessionActiveIOS(true);
    // Ses yolunun (özellikle Bluetooth) uyanması için kısa bekleme.
    await sleep(300);
    sessionReady = true;
  } catch {
    sessionReady = false;
  }
}

/** Ekrandan çıkarken oturumu bırak; arka plandaki müzik vb. geri gelsin. */
export function releaseTtsSession(): void {
  if (Platform.OS !== 'ios') return;
  sessionReady = false;
  try { Speech.stop(); } catch { /* sessiz */ }
  try { ExpoSpeechRecognitionModule.setAudioSessionActiveIOS(false, { notifyOthersOnDeactivation: true }); } catch { /* sessiz */ }
}

/** Kelimeyi seslendir. Çalan bir konuşma varsa önce durdurur. */
export async function speakWord(text: string, language?: string, onError?: () => void, rate?: number): Promise<void> {
  if (!text) return;
  try {
    if (Platform.OS === 'ios' && !sessionReady) await prepareTtsSession();
    if (await Speech.isSpeakingAsync()) {
      Speech.stop();
      await sleep(200);
    }
    Speech.speak(text, { language, onError, rate, useApplicationAudioSession: true });
  } catch { /* sessiz */ }
}
