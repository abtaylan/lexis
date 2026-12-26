// gameText.ts — A1: oyunların İngilizce dışındaki setlerle de çalışması için harf yardımcıları. Mobil ve web kopyası birebir aynıdır.

/** Türkçe I/İ kuralını koruyan küçük/büyük harf. */
export function lowerL(s: string, lang?: string): string {
  return (lang === 'tr' ? s.replace(/I/g, 'ı').replace(/İ/g, 'i') : s).toLowerCase();
}
export function upperL(s: string, lang?: string): string {
  return (lang === 'tr' ? s.replace(/i/g, 'İ').replace(/ı/g, 'I') : s).toUpperCase();
}

const NOT_LETTER = /[0-9.,;:!?¿¡"“”«»()[\]{}/\\_+=*&%$#@<>|~^…、。！？（）「」،؛؟-]/;

/** Harf oyunlarına uygun mu: uzunluk aralığında, rakam/noktalama içermiyor (spaces=true ise boşluklu ifade olabilir). */
export function playable(word: string, min: number, max: number, spaces = false): boolean {
  const n = [...word].length;
  // Çince/Japonca/Korece kelimeler çoğunlukla 2 karakterdir.
  if (/[\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af]/.test(word)) min = Math.min(min, 2);
  if (n < min || n > max || NOT_LETTER.test(word)) return false;
  return spaces || !/[\s'’]/.test(word);
}

const AZ = 'abcdefghijklmnopqrstuvwxyz';

/** Harf tahmin klavyesi: Latin kelimelerde a-z + ek harfler (ü, ş, é…), diğer yazılarda kelimelerdeki harfler. */
export function keyboardFor(words: string[], lang?: string): string[] {
  const chars = new Set<string>();
  for (const w of words) for (const ch of lowerL(w, lang)) if (ch.trim()) chars.add(ch);
  const all = [...chars];
  const latin = all.some((ch) => AZ.includes(ch));
  if (!latin && all.length > 0) return all.sort();
  return [...AZ.split(''), ...all.filter((ch) => !AZ.includes(ch)).sort()];
}

const TTS: Record<string, string> = {
  en: 'en-US', tr: 'tr-TR', ar: 'ar-SA', ru: 'ru-RU', de: 'de-DE', fr: 'fr-FR', es: 'es-ES',
  it: 'it-IT', ja: 'ja-JP', pt: 'pt-PT', nl: 'nl-NL', ko: 'ko-KR', zh: 'zh-CN',
};
export function ttsLang(lang?: string): string {
  return TTS[lang ?? 'en'] ?? 'en-US';
}
