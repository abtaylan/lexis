// clipEngine.ts — "Lexis Clip" (müzikle dil öğrenme) oyun mantığı, çerçevesiz (framework-free) saf TypeScript.
// BU DOSYA web ve mobilde BİREBİR AYNIDIR:
//   web/src/lib/clipEngine.ts  <->  mobile/src/lib/clipEngine.ts
// Birini değiştirirsen diğerini de aynı şekilde değiştir. Tasarım/kurallar: content/muzikle-ogrenme/PROJE.md (§4e, §4g).
// İki bağımsız eksen: ŞARKI SEVİYESİ (A1-C2, şarkının kendisi) ve OYUN ZORLUĞU (basic..pro).
// XP/çarpan/can kuralının asıl otoritesi sunucudur (backend clip_rules.py); buradaki değerler yalnızca arayüz içindir.

export type SongLevel = 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';
export type ClipDifficulty = 'basic' | 'normal' | 'advance' | 'extreme' | 'pro';
/** 1 Durdurmalı · 2 Akışlı · 3 Karaoke · 4 Sıralama · 5 Eşleştirme · 6 Dinle-yaz */
export type ClipModel = 1 | 2 | 3 | 4 | 5 | 6;

export interface EBlank { word_index: number; answer: string; distractors: string[]; pause_at: number; resume_from: number; word_end: number }
export interface ELine { i: number; section?: string; start: number; end: number; text: string; tr?: string; blanks?: EBlank[] }
export interface EWord { w: string; line: number; start: number; end: number }
export interface ELyrics { lines: ELine[]; words: EWord[]; glossary: Record<string, string> }

export const LEVELS: SongLevel[] = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
export const DIFF_KEYS: ClipDifficulty[] = ['basic', 'normal', 'advance', 'extreme', 'pro'];
export const MODELS: ClipModel[] = [1, 2, 3, 4, 5, 6];

export interface DiffCfg {
  mult: number;          // hatasız bitişte çarpan (sunucu da aynısını uygular)
  blanksPerLine: number; // modlar 1-2: satır başına boşluk
  speed: number;         // modlar 1-3 çalma hızı
  hide: boolean;         // sözler gizli (yalnız pro)
  showTr: boolean;       // satır çevirisi
  ord: number;           // sıralama: satır sayısı
  ordText: 'full' | 'part' | 'letters';
  pairs: number;         // eşleştirme: çift sayısı
  timer: number;         // eşleştirme süresi (sn), 0 = yok
  dictN: number;         // dinle-yaz: satır sayısı
  listens: number;       // dinle-yaz: dinleme hakkı, 0 = sınırsız
  hint: 'first' | 'count' | 'none';
  slowOk: boolean;       // "yavaş dinle" butonu
  pass: number;          // dinle-yaz: geçme eşiği
  kmask: number;         // karaoke: gizlenen kelime oranı
  kperm: boolean;        // karaoke: söylenince açılmaz, yalnız dokununca (pro)
}

export const DIFFS: Record<ClipDifficulty, DiffCfg> = {
  basic:   { mult: 2,  blanksPerLine: 1, speed: 1.0,  hide: false, showTr: true,  ord: 4, ordText: 'full',    pairs: 4, timer: 0,  dictN: 3, listens: 0, hint: 'first', slowOk: true,  pass: 0.5, kmask: 0,   kperm: false },
  normal:  { mult: 4,  blanksPerLine: 2, speed: 1.0,  hide: false, showTr: true,  ord: 5, ordText: 'full',    pairs: 5, timer: 0,  dictN: 3, listens: 0, hint: 'count', slowOk: true,  pass: 0.6, kmask: 0,   kperm: false },
  advance: { mult: 6,  blanksPerLine: 3, speed: 1.15, hide: false, showTr: true,  ord: 6, ordText: 'full',    pairs: 6, timer: 0,  dictN: 4, listens: 3, hint: 'none',  slowOk: true,  pass: 0.6, kmask: 0.3, kperm: false },
  extreme: { mult: 8,  blanksPerLine: 4, speed: 1.3,  hide: false, showTr: false, ord: 8, ordText: 'part',    pairs: 8, timer: 60, dictN: 5, listens: 2, hint: 'none',  slowOk: false, pass: 0.7, kmask: 0.6, kperm: false },
  pro:     { mult: 10, blanksPerLine: 2, speed: 1.5,  hide: true,  showTr: false, ord: 8, ordText: 'letters', pairs: 8, timer: 60, dictN: 6, listens: 1, hint: 'none',  slowOk: false, pass: 0.8, kmask: 1,   kperm: true },
};

/** Cevap süresi (Model 2 ve eşleştirme extreme/pro). Süre dolması = yanlış = 1 can. */
export const ANSWER_WINDOW_SEC = 60;
/** Canlar bitince devam: 1. reklam, sonra 25, 50, 75... XP; devamda verilen can sayısı. */
export const CONTINUE = { xpStep: 25, lives: 3 };
export const continueCost = (n: number): number => (n <= 1 ? 0 : CONTINUE.xpStep * (n - 1));

const STOP = new Set(['the', 'and', 'but', 'you', 'are', 'for', 'not', 'this', 'that', 'with', 'have', 'from', 'was', 'were', 'who', 'his', 'her', 'she', 'our', 'your', 'its', 'all', 'can', 'will', 'now', 'too', 'very', 'just', 'some', 'one', 'out', 'get']);

export const norm = (s: string): string => (s || '').toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
export function shuffle<T>(a: T[]): T[] {
  return a.map((x) => [Math.random(), x] as const).sort((p, q) => p[0] - q[0]).map((x) => x[1]);
}

export function songBounds(lyr: ELyrics): { firstStart: number; lastEnd: number } {
  return {
    firstStart: Math.min(...lyr.lines.map((l) => l.start)),
    lastEnd: Math.max(...lyr.lines.map((l) => l.end)) + 2,
  };
}

/** Bir satırı boşlukla ayrılmış sözcüklere böler; harf içeren her sözcüğe sıra numarası `k` (words dizisindeki sırayla eşleşir). */
export interface Tok { text: string; k: number | null; w: EWord | null }
export function lineTokens(lyr: ELyrics, ln: ELine): Tok[] {
  const ws = lyr.words.filter((w) => w.line === ln.i);
  let k = 0;
  return ln.text.split(/\s+/).filter(Boolean).map((text) => {
    if (!norm(text)) return { text, k: null, w: null };
    const t = { text, k, w: ws[k] ?? null };
    k++;
    return t;
  });
}

export function wordPool(lyr: ELyrics): string[] {
  return [...new Set(lyr.words.map((w) => norm(w.w)).filter((n) => n.length >= 3 && !STOP.has(n)))];
}
function pickDistractors(pool: string[], ans: string): string[] {
  const a = norm(ans);
  return shuffle(pool.filter((p) => p !== a)).sort((x, y) => Math.abs(x.length - a.length) - Math.abs(y.length - a.length)).slice(0, 3);
}

/** Model 1-2 soruları: satır başına zorluğa göre `blanksPerLine` boşluk. Şarkı dosyasındaki hazır boşluk (blanks[0]) öncelikli. */
export interface Q { line: number; k: number; answer: string; distractors: string[]; pause_at: number; word_end: number }
export function buildQs(lyr: ELyrics, diff: ClipDifficulty): Q[] {
  const bpl = DIFFS[diff].blanksPerLine;
  const pool = wordPool(lyr);
  const out: Q[] = [];
  for (const ln of lyr.lines) {
    const toks = lineTokens(lyr, ln).filter((t) => t.k !== null);
    const preset = (ln.blanks || [])[0];
    const picks: number[] = preset ? [preset.word_index] : [];
    const cand: number[] = [];
    toks.forEach((t) => {
      const n = norm(t.text);
      if (n.length >= 3 && !STOP.has(n) && !picks.includes(t.k as number) && t.w) cand.push(t.k as number);
    });
    const need = Math.max(0, Math.min(bpl, picks.length + cand.length) - picks.length);
    for (let j = 0; j < need; j++) picks.push(cand[Math.floor(((j + 0.5) * cand.length) / need)]);
    picks.sort((a, b) => a - b);
    for (const k of picks) {
      if (preset && preset.word_index === k) {
        out.push({ line: ln.i, k, answer: preset.answer, distractors: preset.distractors, pause_at: preset.pause_at, word_end: preset.word_end });
      } else {
        const t = toks.find((x) => x.k === k);
        if (!t || !t.w) continue;
        const ans = t.text.replace(/[^\p{L}\p{N}']/gu, '');
        out.push({ line: ln.i, k, answer: ans, distractors: pickDistractors(pool, ans), pause_at: t.w.start, word_end: t.w.end });
      }
    }
  }
  return out.sort((a, b) => a.pause_at - b.pause_at);
}

/** Karaoke: bu kelime başta gizli mi? (kararlı sözde-rastgele; kmask oranında) */
export function karaokeMasked(diff: ClipDifficulty, lineI: number, k: number): boolean {
  const m = DIFFS[diff].kmask;
  return m > 0 && ((lineI * 31 + k * 17) % 10) / 10 < m;
}

/** Sıralama: ardışık `ord` satır; karışık hâli. */
export function orderingSet(lyr: ELyrics, diff: ClipDifficulty): { win: ELine[]; mixed: ELine[] } {
  const n = Math.min(DIFFS[diff].ord, lyr.lines.length);
  const st = Math.floor(Math.random() * (lyr.lines.length - n + 1));
  const win = lyr.lines.slice(st, st + n);
  return { win, mixed: shuffle(win.slice()) };
}
export function orderLabel(diff: ClipDifficulty, ln: ELine, idx: number): string {
  const m = DIFFS[diff].ordText;
  if (m === 'letters') return String.fromCharCode(65 + idx);
  if (m === 'part') return ln.text.split(/\s+/).slice(0, 2).join(' ') + ' …';
  return ln.text;
}

/** Eşleştirme: sözlükteki kelimelerden (şarkıda geçen) `pairs` tane. */
export function pairsSet(lyr: ELyrics, diff: ClipDifficulty): string[] {
  const pool = Object.keys(lyr.glossary || {}).filter((w) => w.length >= 3 && !STOP.has(w) && lyr.words.some((x) => norm(x.w) === w));
  return shuffle(pool).slice(0, Math.min(DIFFS[diff].pairs, pool.length));
}

/** Dinle-yaz: rastgele `dictN` satır (şarkı sırasında). */
export function dictationSet(lyr: ELyrics, diff: ClipDifficulty): ELine[] {
  return shuffle(lyr.lines.slice()).slice(0, Math.min(DIFFS[diff].dictN, lyr.lines.length)).sort((a, b) => a.i - b.i);
}
export function dictHint(diff: ClipDifficulty, ln: ELine, wordsLabel: string): string {
  const h = DIFFS[diff].hint;
  const ws = ln.text.split(/\s+/);
  if (h === 'first') return ws.map((w) => w[0] + '_'.repeat(Math.max(1, norm(w).length - 1))).join(' ');
  if (h === 'count') return `${ws.length} ${wordsLabel}`;
  return '';
}
export function dictJudge(ln: ELine, input: string): { ok: number; total: number; ratio: number; parts: { w: string; ok: boolean }[] } {
  const ans = ln.text.split(/\s+/);
  const pool = input.split(/\s+/).map(norm).filter(Boolean);
  let ok = 0;
  const parts = ans.map((w) => {
    const i = pool.indexOf(norm(w));
    if (i >= 0) { pool.splice(i, 1); ok++; return { w, ok: true }; }
    return { w, ok: false };
  });
  return { ok, total: ans.length, ratio: ok / ans.length, parts };
}

/** Arayüzde gösterilecek tahmini ödül (asıl hesap sunucuda: POST /clips/plays). */
export function previewReward(diff: ClipDifficulty, model: ClipModel, good: number, total: number): { base: number; xp: number; flawless: boolean; mult: number } {
  const flawless = total > 0 && good === total;
  const mult = flawless && model !== 3 ? DIFFS[diff].mult : 1;
  return { base: good * 10, xp: good * 10 * mult, flawless, mult };
}
