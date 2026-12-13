// mobile/src/lib/kidQuestions.ts — Dünya Turu soru tipleri (13 Aralık 2026).
// Her konu için 4 soru: görselli (emoji→kelime), dinle-seç, boşluk doldur (cümle), dinle-yaz (Latin/Kiril diller; diğerlerinde ikinci dinle-seç).
// Tema sandığı: tüm konulardan karışık tipte sorular. Her soruda 3 şık. Sözcük havuzu A1 temel kelimelerdir (native review bekliyor).
import type { TourLesson, TourQuestion, TourTopic } from '@/lib/kidTourData';

export type KQ =
  | { kind: 'cloze'; q: TourQuestion; full?: string }
  | { kind: 'listenPick'; say: string; opts: string[]; ans: number }
  | { kind: 'listenType'; say: string; answer: string }
  | { kind: 'picture'; emoji: string; opts: string[]; ans: number; say: string };

export const TTS_LOCALE: Record<string, string> = {
  en: 'en-US', tr: 'tr-TR', ar: 'ar-SA', ru: 'ru-RU', de: 'de-DE', fr: 'fr-FR', es: 'es-ES',
  it: 'it-IT', pt: 'pt-BR', nl: 'nl-NL', ja: 'ja-JP', ko: 'ko-KR', zh: 'zh-CN',
};

// Yazarak cevap: klavyesi çocuklar için kolay olan Latin/Kiril diller.
const TYPEABLE = new Set(['en', 'tr', 'ru', 'de', 'fr', 'es', 'it', 'pt', 'nl']);

type Row = [string, string, string, string, string, string, string, string, string, string, string, string, string, string]; // emoji + 13 dil (en tr ar ru de fr es it pt nl ja ko zh)
const LANG_IDX: Record<string, number> = { en: 1, tr: 2, ar: 3, ru: 4, de: 5, fr: 6, es: 7, it: 8, pt: 9, nl: 10, ja: 11, ko: 12, zh: 13 };
const WORDS: Row[] = [
  ['🍎', 'apple', 'elma', 'تفاحة', 'яблоко', 'Apfel', 'pomme', 'manzana', 'mela', 'maçã', 'appel', 'りんご', '사과', '苹果'],
  ['🐱', 'cat', 'kedi', 'قطة', 'кошка', 'Katze', 'chat', 'gato', 'gatto', 'gato', 'kat', 'ねこ', '고양이', '猫'],
  ['🐶', 'dog', 'köpek', 'كلب', 'собака', 'Hund', 'chien', 'perro', 'cane', 'cão', 'hond', 'いぬ', '개', '狗'],
  ['🏠', 'house', 'ev', 'بيت', 'дом', 'Haus', 'maison', 'casa', 'casa', 'casa', 'huis', 'いえ', '집', '房子'],
  ['📖', 'book', 'kitap', 'كتاب', 'книга', 'Buch', 'livre', 'libro', 'libro', 'livro', 'boek', 'ほん', '책', '书'],
  ['☀️', 'sun', 'güneş', 'شمس', 'солнце', 'Sonne', 'soleil', 'sol', 'sole', 'sol', 'zon', 'たいよう', '태양', '太阳'],
  ['🌙', 'moon', 'ay', 'قمر', 'луна', 'Mond', 'lune', 'luna', 'luna', 'lua', 'maan', 'つき', '달', '月亮'],
  ['🌳', 'tree', 'ağaç', 'شجرة', 'дерево', 'Baum', 'arbre', 'árbol', 'albero', 'árvore', 'boom', 'き', '나무', '树'],
  ['🚗', 'car', 'araba', 'سيارة', 'машина', 'Auto', 'voiture', 'coche', 'macchina', 'carro', 'auto', 'くるま', '자동차', '汽车'],
  ['🐟', 'fish', 'balık', 'سمكة', 'рыба', 'Fisch', 'poisson', 'pez', 'pesce', 'peixe', 'vis', 'さかな', '물고기', '鱼'],
  ['🐦', 'bird', 'kuş', 'طائر', 'птица', 'Vogel', 'oiseau', 'pájaro', 'uccello', 'pássaro', 'vogel', 'とり', '새', '鸟'],
  ['🥛', 'milk', 'süt', 'حليب', 'молоко', 'Milch', 'lait', 'leche', 'latte', 'leite', 'melk', 'ぎゅうにゅう', '우유', '牛奶'],
  ['🍞', 'bread', 'ekmek', 'خبز', 'хлеб', 'Brot', 'pain', 'pan', 'pane', 'pão', 'brood', 'パン', '빵', '面包'],
  ['💧', 'water', 'su', 'ماء', 'вода', 'Wasser', 'eau', 'agua', 'acqua', 'água', 'water', 'みず', '물', '水'],
  ['🌸', 'flower', 'çiçek', 'زهرة', 'цветок', 'Blume', 'fleur', 'flor', 'fiore', 'flor', 'bloem', 'はな', '꽃', '花'],
  ['⚽', 'ball', 'top', 'كرة', 'мяч', 'Ball', 'ballon', 'pelota', 'palla', 'bola', 'bal', 'ボール', '공', '球'],
  ['⛵', 'boat', 'tekne', 'قارب', 'лодка', 'Boot', 'bateau', 'barco', 'barca', 'barco', 'boot', 'ふね', '배', '船'],
  ['🥚', 'egg', 'yumurta', 'بيضة', 'яйцо', 'Ei', 'œuf', 'huevo', 'uovo', 'ovo', 'ei', 'たまご', '계란', '鸡蛋'],
  ['🎂', 'cake', 'pasta', 'كعكة', 'торт', 'Kuchen', 'gâteau', 'pastel', 'torta', 'bolo', 'taart', 'ケーキ', '케이크', '蛋糕'],
  ['🌧️', 'rain', 'yağmur', 'مطر', 'дождь', 'Regen', 'pluie', 'lluvia', 'pioggia', 'chuva', 'regen', 'あめ', '비', '雨'],
];

function hash(s: string): number {
  let h = 7;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h;
}
function rot<T>(a: T[], k: number): T[] {
  const n = ((k % a.length) + a.length) % a.length;
  return [...a.slice(n), ...a.slice(0, n)];
}

/** Görselli soru: emoji + 3 kelime (biri doğru). */
function pictureQ(lang: string, seed: number): Extract<KQ, { kind: 'picture' }> {
  const li = LANG_IDX[lang] ?? 1;
  const a = seed % WORDS.length;
  const b = (a + 1 + (seed % 7)) % WORDS.length;
  let c = (a + 9 + (seed % 5)) % WORDS.length;
  if (c === b || c === a) c = (c + 1) % WORDS.length;
  const words = [WORDS[a][li], WORDS[b][li], WORDS[c][li]];
  const opts = rot(words, seed % 3);
  return { kind: 'picture', emoji: WORDS[a][0], opts, ans: opts.indexOf(words[0]), say: words[0] };
}

/** Dinle-seç: söylenen kelime = sorudaki doğru kelime. */
function listenPickFromCloze(q: TourQuestion, seed: number): Extract<KQ, { kind: 'listenPick' }> {
  const word = q.opts[q.ans];
  const opts = rot(q.opts, seed + 1);
  return { kind: 'listenPick', say: word, opts, ans: opts.indexOf(word) };
}
function listenPickFromPicture(p: Extract<KQ, { kind: 'picture' }>, seed: number): Extract<KQ, { kind: 'listenPick' }> {
  const opts = rot(p.opts, seed + 2);
  return { kind: 'listenPick', say: p.say, opts, ans: opts.indexOf(p.say) };
}

/** Bir konunun 4 sorusu (hepsinde 3 şık / yazma). */
export function buildTopicQuestions(lang: string, lesson: TourLesson, key: string): KQ[] {
  const seed = hash(key);
  const pic = pictureQ(lang, seed);
  const out: KQ[] = [pic];
  if (lesson.q) {
    out.push(listenPickFromCloze(lesson.q, seed));
    out.push({ kind: 'cloze', q: lesson.q, full: lesson.ex });
    const word = lesson.q.opts[lesson.q.ans];
    if (TYPEABLE.has(lang) && word && !/\s/.test(word)) out.push({ kind: 'listenType', say: word, answer: word });
    else out.push(listenPickFromPicture(pictureQ(lang, seed + 5), seed));
  } else {
    out.push(listenPickFromPicture(pic, seed));
    const p2 = pictureQ(lang, seed + 3);
    out.push(p2);
    if (TYPEABLE.has(lang)) out.push({ kind: 'listenType', say: p2.say, answer: p2.say });
    else out.push(listenPickFromPicture(p2, seed + 1));
  }
  return out;
}

/** Sandık sınavı: tüm konulardan karışık tipte en çok 6 soru. */
export function buildChestQuestions(lang: string, topics: TourTopic[]): KQ[] {
  const out: KQ[] = [];
  topics.slice(0, 6).forEach((tp, i) => {
    const qs = buildTopicQuestions(lang, tp.lesson, tp.key);
    out.push(qs[(i + 1) % qs.length]);
  });
  return out;
}

export function norm(s: string): string {
  return s.trim().toLowerCase().replace(/[.,!?;:'"«»¿¡]/g, '');
}

export type GameMode = 'picture' | 'listen' | 'type' | 'mix';
export const GAME_MODES: GameMode[] = ['picture', 'listen', 'type', 'mix'];

/** Oyun Parkı: aynı soru modellerinden n soruluk oyun. `round` her yeni turda farklı kelimeler çıksın diye. */
export function buildGameQuestions(lang: string, mode: GameMode, n = 10, round = 0): KQ[] {
  const out: KQ[] = [];
  for (let i = 0; i < n; i++) {
    const seed = hash(`${mode}-${round}-${i}`) + i * 3;
    const pic = pictureQ(lang, seed);
    const kind: GameMode = mode === 'mix' ? (['picture', 'listen', 'type'] as GameMode[])[i % 3] : mode;
    if (kind === 'picture') out.push(pic);
    else if (kind === 'listen') out.push(listenPickFromPicture(pic, seed));
    else if (TYPEABLE.has(lang)) out.push({ kind: 'listenType', say: pic.say, answer: pic.say });
    else out.push(listenPickFromPicture(pic, seed + 1));
  }
  return out;
}
