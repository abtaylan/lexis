// Olta Düellosu ses efektleri — dosya gerektirmeyen WebAudio sentezi.
// (su sıçraması = filtrelenmiş gürültü patlaması, olta çekme = yükselen ton).
// Tarayıcı ses iznini ilk kullanıcı tıklamasında verir; hata olursa sessiz geçilir.

let ctx: AudioContext | null = null;

function audio(): AudioContext | null {
  try {
    if (typeof window === 'undefined') return null;
    const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;
    if (!ctx) ctx = new Ctor();
    if (ctx.state === 'suspended') void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

function noiseBurst(c: AudioContext, duration: number, freq: number, gain: number) {
  const len = Math.floor(c.sampleRate * duration);
  const buf = c.createBuffer(1, len, c.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = c.createBufferSource();
  src.buffer = buf;
  const filter = c.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = freq;
  const g = c.createGain();
  g.gain.value = gain;
  src.connect(filter).connect(g).connect(c.destination);
  src.start();
}

function tone(c: AudioContext, from: number, to: number, duration: number, gain: number, type: OscillatorType = 'sine') {
  const osc = c.createOscillator();
  osc.type = type;
  osc.frequency.setValueAtTime(from, c.currentTime);
  osc.frequency.exponentialRampToValueAtTime(to, c.currentTime + duration);
  const g = c.createGain();
  g.gain.setValueAtTime(gain, c.currentTime);
  g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + duration);
  osc.connect(g).connect(c.destination);
  osc.start();
  osc.stop(c.currentTime + duration);
}

/** Balığı sen tuttun: su sıçraması + olta çekme. */
export function playCatch() {
  const c = audio();
  if (!c) return;
  noiseBurst(c, 0.35, 1400, 0.35);
  tone(c, 300, 900, 0.3, 0.12);
}

/** Rakip tuttu: kısa, yumuşak sıçrama. */
export function playOpponentCatch() {
  const c = audio();
  if (!c) return;
  noiseBurst(c, 0.25, 900, 0.18);
}

/** Yanlış cevap: olta dolandı. */
export function playTangle() {
  const c = audio();
  if (!c) return;
  tone(c, 220, 110, 0.25, 0.12, 'square');
}
