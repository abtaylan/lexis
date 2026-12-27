// essayCheck.ts — "Kendimi kontrol et": tamamen cihazda, kurallara dayalı kontrol (yapay zekâ/sunucu yok).
// BU DOSYA web ve mobilde BİREBİR AYNIDIR: web/src/lib/essayCheck.ts <-> mobile/src/lib/essayCheck.ts
import type { EssayBlock, EssayPhrase } from './essayTypes';

export interface PhraseMatch { start: number; end: number; category: string; }

export const countWords = (text: string): number => (text.match(/[A-Za-z0-9À-ɏ]+(?:['’-][A-Za-z0-9À-ɏ]+)*/g) ?? []).length;

const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** "While some people argue that ..., others believe that ..." → sabit parçaları sırayla arayan regex. */
function phraseRegex(phrase: string): RegExp | null {
  const parts = phrase
    .split('...')
    .map((p) => p.trim().replace(/[.?!,:]+$/g, '').trim())
    .filter((p) => /[A-Za-z]/.test(p));
  if (!parts.length) return null;
  const body = parts.map((p) => escapeRe(p).replace(/'/g, "['’]").replace(/\s+/g, '\\s+')).join('[^.!?\\n]{0,90}?');
  return new RegExp(`(^|[^A-Za-z])(${body})`, 'gi');
}

/** Metindeki kalıpların yerleri (çakışanlarda uzun olan kalır). */
export function findPhrases(text: string, phrases: EssayPhrase[]): PhraseMatch[] {
  const found: PhraseMatch[] = [];
  for (const p of phrases) {
    const re = phraseRegex(p.text);
    if (!re) continue;
    let m: RegExpExecArray | null;
    while ((m = re.exec(text)) !== null) {
      const start = m.index + m[1].length;
      found.push({ start, end: start + m[2].length, category: p.category });
    }
  }
  found.sort((a, b) => a.start - b.start || b.end - a.end);
  const out: PhraseMatch[] = [];
  for (const f of found) if (!out.length || f.start >= out[out.length - 1].end) out.push(f);
  return out;
}

/** İmleç konumuna kalıp ekler; gerekli boşlukları koyar. */
export function insertPhrase(text: string, phrase: string, at: number): { text: string; cursor: number } {
  const pos = Math.max(0, Math.min(at, text.length));
  const before = text.slice(0, pos);
  const after = text.slice(pos);
  const lead = before && !/\s$/.test(before) ? ' ' : '';
  const tail = after && /^\s/.test(after) ? '' : ' ';
  const head = `${before}${lead}${phrase}${tail}`;
  return { text: head + after, cursor: head.length };
}

export interface CheckItem { id: 'ckWords' | 'ckParagraphs' | 'ckOpening' | 'ckConclusion' | 'ckLinkers' | 'ckStarts' | 'ckRepeat' | 'ckVariety' | 'ckCategories' | 'ckBlanks'; ok: boolean; vars: Record<string, string | number>; }

const STOP = new Set('that this with have from they their there which will would could should about also more some than them then what when where your been being were very because into only other such many most much while these those just like each over even however'.split(' '));

export function runChecks(blocks: EssayBlock[], contents: Record<string, string>, phrases: EssayPhrase[], wordTarget: number): CheckItem[] {
  const texts = blocks.map((b) => (contents[b.key] ?? '').trim());
  const full = texts.filter(Boolean).join('\n\n');
  const words = countWords(full);
  const written = texts.filter(Boolean).length;
  const matches = findPhrases(full, phrases);
  const openIndex = blocks[0]?.type === 'greeting' ? 1 : 0;
  const opening = findPhrases(texts[openIndex] ?? '', phrases).some((m) => m.category === 'opening' || m.category === 'recommend');
  const linkers = new Set(matches.filter((m) => m.category === 'transition' || m.category === 'counter').map((m) => full.slice(m.start, m.end).toLowerCase())).size;
  const linkerTarget = wordTarget >= 200 ? 3 : 1;
  const sentences = full.split(/(?<=[.!?])\s+|\n+/).map((s) => s.trim()).filter((s) => countWords(s) > 0);
  const badStarts = sentences.filter((s) => /^(and|but|so)\b/i.test(s)).length;
  const freq = new Map<string, number>();
  for (const w of full.toLowerCase().match(/[a-z]{4,}/g) ?? []) if (!STOP.has(w)) freq.set(w, (freq.get(w) ?? 0) + 1);
  const [topWord, topCount] = [...freq.entries()].sort((a, b) => b[1] - a[1])[0] ?? ['-', 0];
  const lengths = sentences.map(countWords);
  const mean = lengths.reduce((a, b) => a + b, 0) / (lengths.length || 1);
  const sd = Math.sqrt(lengths.reduce((a, b) => a + (b - mean) ** 2, 0) / (lengths.length || 1));
  const cats = new Set(matches.map((m) => m.category)).size;
  const blanks = (full.match(/\.{3}|…/g) ?? []).length;
  const items: CheckItem[] = [
    { id: 'ckWords', ok: words >= wordTarget * 0.9, vars: { n: words, t: wordTarget } },
    { id: 'ckParagraphs', ok: written === blocks.length, vars: { n: written, t: blocks.length } },
    { id: 'ckOpening', ok: opening, vars: {} },
    { id: 'ckConclusion', ok: !!texts[texts.length - 1], vars: {} },
    { id: 'ckLinkers', ok: linkers >= linkerTarget, vars: { n: linkers, t: linkerTarget } },
    { id: 'ckStarts', ok: badStarts <= 1, vars: { n: badStarts } },
    { id: 'ckRepeat', ok: topCount <= Math.max(3, Math.ceil(words * 0.03)), vars: { w: topWord, n: topCount } },
    { id: 'ckVariety', ok: sentences.length >= 3 && sd >= 3, vars: {} },
    { id: 'ckCategories', ok: cats >= (wordTarget >= 150 ? 3 : 2), vars: { n: cats } },
  ];
  // Doldurulmamış "..." yalnız varsa gösterilir; kısa metinde tekrar sayısı anlamsız.
  if (blanks) items.unshift({ id: 'ckBlanks', ok: false, vars: { n: blanks } });
  return words >= 30 ? items : items.filter((i) => i.id !== 'ckRepeat');
}

export const EXAM_CRITERIA: Record<string, { name: string; key: 'critTask' | 'critCoherence' | 'critLexis' | 'critGrammar' | 'critContent' | 'critCommunicative' | 'critOrganisation' | 'critLanguage' | 'critToefl' }[]> = {
  ielts: [
    { name: 'Task Response', key: 'critTask' },
    { name: 'Coherence & Cohesion', key: 'critCoherence' },
    { name: 'Lexical Resource', key: 'critLexis' },
    { name: 'Grammatical Range & Accuracy', key: 'critGrammar' },
  ],
  cambridge: [
    { name: 'Content', key: 'critContent' },
    { name: 'Communicative Achievement', key: 'critCommunicative' },
    { name: 'Organisation', key: 'critOrganisation' },
    { name: 'Language', key: 'critLanguage' },
  ],
  toefl: [{ name: 'TOEFL Writing rubric', key: 'critToefl' }],
};
