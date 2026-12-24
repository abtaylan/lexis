// wordSetParse.ts — "Kelime Setlerim" yapıştırarak içe aktarma ayrıştırıcısı (24 Aralık 2026).
// BU DOSYA web ve mobilde BİREBİR AYNIDIR: web/src/lib/wordSetParse.ts <-> mobile/src/lib/wordSetParse.ts
// Desteklenen ayraçlar (satır başına bir kart): Tab (Quizlet varsayılanı), " - ", " – ", " — ", ";", ":" ve ",".
// Üçüncü sütun (Tab ya da ";" ile) örnek cümle sayılır. Boş satırlar ve ayraçsız satırlar atlanır.

export interface ParsedCard { term: string; meaning: string; example?: string }

const SEPS: Array<string | RegExp> = ['\t', /\s[-–—]\s/, ';', ':', ','];

function splitLine(line: string): string[] | null {
  for (const sep of SEPS) {
    const parts = typeof sep === 'string' ? line.split(sep) : line.split(sep);
    if (parts.length >= 2) {
      const clean = parts.map((p) => p.trim());
      if (clean[0] && clean[1]) return clean;
    }
  }
  return null;
}

export function parseWordList(text: string): ParsedCard[] {
  const out: ParsedCard[] = [];
  for (const raw of text.replace(/\r/g, '').split('\n')) {
    const line = raw.trim();
    if (!line) continue;
    const parts = splitLine(line);
    if (!parts) continue;
    const [term, meaning, example] = parts;
    // Ayraç birden çok kez geçiyorsa (ör. virgüllü anlam) ilk ayraçtan sonrasını anlam say; yalnız TAB'de 3. sütun örnektir.
    const card: ParsedCard = { term: term.slice(0, 200), meaning: line.includes('\t') ? meaning : parts.slice(1).join(', ').replace(/\s+/g, ' ') };
    if (line.includes('\t') && example) card.example = example;
    if (card.term && card.meaning) out.push(card);
  }
  return out.slice(0, 500);
}
