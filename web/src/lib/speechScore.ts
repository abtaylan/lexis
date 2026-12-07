// web/src/lib/speechScore.ts — (mobile/src/lib/speechScore.ts ile AYNI; değişiklik yaparsan ikisini birlikte güncelle)
// Telaffuz modları (speaking / speak_recall) için konuşma tanıma
// çıktısının hedef kelimeyle karşılaştırılması (Aralık 2026). Saf fonksiyonlar; ağ/cihaz bağımlılığı yok.
//
// ÖNEMLİ SINIR: Bu ölçüm "anlaşıldın mı"yı ölçer, hece düzeyinde telaffuz analizi DEĞİLDİR.
// Cihazın tanıyıcısı yanlış söyleneni "düzeltip" doğru kelimeyi yazabilir; bu yüzden tanıyıcıya
// hedef kelime ipucu (contextualStrings) VERİLMEZ ve kısa kelimelerde tam eşleşme istenir.
// Bkz. docs/telaffuz-plani.md §4.

export interface SpeechJudgement {
  /** 0–100 benzerlik puanı (en iyi alternatif). */
  score: number;
  /** Eşiği geçti mi? `/attempt`'e giden is_correct bu. */
  correct: boolean;
  /** Karşılaştırmada en iyi çıkan alternatif (ekranda göstermek için, ham metin). */
  best: string;
}

const CJK_LANGS = new Set(['ja', 'zh', 'ko']);

/** "to run (fast) / sprint" gibi çok biçimli hedeflerden ilk biçimi alır, parantez içini atar. */
export function primaryTarget(target: string): string {
  const noParens = target.replace(/\([^)]*\)/g, ' ').replace(/（[^）]*）/g, ' ');
  const first = noParens.split(/[\/,;、，]/)[0] ?? noParens;
  return first.trim();
}

/** Karşılaştırma için normalize: küçük harf (Türkçe-duyarlı), noktalama/aksan temizliği, boşluk sadeleştirme. */
export function normalizeSpeech(input: string, lang: string): string {
  let s = (input ?? '').normalize('NFKC');
  s = lang === 'tr' ? s.toLocaleLowerCase('tr-TR') : s.toLowerCase();
  if (lang === 'tr') s = s.replace(/ı/g, 'i').replace(/i̇/g, 'i');
  // Aksan/harekeleri (Arapça tashkeel dahil) ayır ve at.
  s = s.normalize('NFD').replace(/\p{M}+/gu, '');
  // Noktalama ve sembolleri at.
  s = s.replace(/[\p{P}\p{S}]+/gu, ' ');
  s = s.replace(/\s+/g, ' ').trim();
  return s;
}

function levenshtein(a: string[], b: string[]): number {
  if (a.length === 0) return b.length;
  if (b.length === 0) return a.length;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + cost);
    }
    prev = cur;
  }
  return prev[b.length];
}

/** 0–1 arası benzerlik (1 = aynı). Karakter bazlı; birleşik karakter kümeleri code point olarak bölünür. */
export function similarity(a: string, b: string): number {
  const A = Array.from(a);
  const B = Array.from(b);
  const max = Math.max(A.length, B.length);
  if (max === 0) return 1;
  return 1 - levenshtein(A, B) / max;
}

/**
 * Tanıyıcının (alternatifli) çıktısını hedef kelimeyle karşılaştırır.
 * Kurallar:
 *  - ≤3 karakterli hedeflerde tam eşleşme (kısa kelimede 1 harf farkı başka kelime demektir).
 *  - Daha uzunlarda benzerlik ≥ 0.8.
 *  - Alternatiflerden herhangi biri geçerse doğru. Kısa (≤4 sözcük) bir alternatifte hedef sözcük
 *    aynen geçiyorsa ("the apple" → "apple") tam eşleşme sayılır.
 */
export function judgeSpeech(alternatives: string[], target: string, lang: string): SpeechJudgement {
  const tgt = normalizeSpeech(primaryTarget(target), lang);
  const empty: SpeechJudgement = { score: 0, correct: false, best: '' };
  if (!tgt) return empty;
  const tgtLen = Array.from(tgt.replace(/\s/g, '')).length;
  const threshold = tgtLen <= 3 ? 1 : 0.8;
  const cjk = CJK_LANGS.has(lang);

  let bestSim = -1;
  let bestRaw = '';
  for (const raw of alternatives) {
    const alt = normalizeSpeech(raw, lang);
    if (!alt) continue;
    let sim = similarity(alt, tgt);
    if (!cjk) {
      const tokens = alt.split(' ');
      if (tokens.length <= 4 && tokens.length > 1 && !tgt.includes(' ') && tokens.includes(tgt)) sim = 1;
    }
    if (sim > bestSim) {
      bestSim = sim;
      bestRaw = raw;
    }
  }
  if (bestSim < 0) return empty;
  return { score: Math.round(bestSim * 100), correct: bestSim >= threshold, best: bestRaw };
}
