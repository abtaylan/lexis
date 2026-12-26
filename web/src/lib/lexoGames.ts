// lib/lexoGames.ts — Lexo & Lexa oyunları (Hazine Avı, Lexa'nın Mutfağı):
// API istemcisi, yardımcılar ve ekran metinleri (3 Aralık 2026).
import { api } from '@/lib/api';
import { gameSourceParam } from '@/store/gameSource';
import type { Locale } from '@/lib/i18n';
import { GAMES_AR, GAMES_RU, GAMES_DE, GAMES_FR, GAMES_ES } from '@/lib/lexoGamesStringsA';
import { GAMES_IT, GAMES_JA, GAMES_PT, GAMES_NL, GAMES_KO, GAMES_ZH } from '@/lib/lexoGamesStringsB';
import type { WhichMode, WhichRound } from '@/lib/whichLang';
import { upperL } from '@/lib/gameText';

export interface GameRound { word_id: string; word: string; definition: string; options: string[]; lang?: string }

export interface PoolWord { id: string; word: string; definition: string; type?: string | null; lang?: string }
export type SortMode = 'type' | 'level' | 'order';
export interface SortWord { id: string; word: string; category: string; definition: string; lang?: string }
export interface ClozeRound { id: string; sentence: string; full: string; answer: string; definition: string; options: string[]; lang?: string }
export interface StoryGame { title: string; season: number; episode: number; items: { id: string; text: string }[]; answer: string[] }
export interface ListenRound { id: string; answer: string; tts_text: string; audio_url: string | null; options: string[]; lang?: string }


export interface DailyQuestion { id: string; kind: 'meaning' | 'cloze'; word?: string; sentence?: string; options: string[] }
export interface DailyState { day: string; done: boolean; streak: number; result: { score: number; total: number; xp: number; streak: number } | null; questions: DailyQuestion[] }
export interface DailyResult { score: number; total: number; results: Record<string, boolean>; correct: Record<string, string>; first_time: boolean; xp_gained: number; streak: number; new_badge: boolean }
export interface GameStatus { daily_done: boolean; streak: number }

export interface DailyGroups { date: string; lang: string; groups: { key: string; words: { text: string; meaning: string }[] }[] }
export interface LoanRound { word: string; source: string; origin: string; origins: string[]; meaning: string; answer: string; options: string[] }
export interface WheelWord { word: string; meaning: string; row: number; col: number; dir: 'h' | 'v' }
export interface WheelPuzzle { letters: string[]; rows: number; cols: number; words: WheelWord[]; bonus: string[] }
export interface SummitRound { prompt: string; answer: string; options: string[]; reverse: boolean }
export interface TabuCard { word: string; meaning: string; forbidden: string[] }

export const lexoGamesApi = {
  summit: async (peak: number) => (await api.get<{ lang: string; peak: number; rounds: SummitRound[] }>('/cartoon/game/summit', { params: { peak } })).data,
  wheel: async () => (await api.get<{ lang: string; supported: boolean; puzzle: WheelPuzzle | null }>('/cartoon/game/wheel')).data,
  loan: async (ui: string) => (await api.get<{ lang: string; rounds: LoanRound[] }>('/cartoon/game/loan', { params: { ui } })).data,
  groups: async (ui: string) => (await api.get<DailyGroups>('/cartoon/game/groups', { params: { ui } })).data,
  tabu: async (level: string) => (await api.get<{ cards: TabuCard[]; lang: string }>('/cartoon/game/tabu', { params: { level } })).data,
  status: async () => (await api.get<GameStatus>('/cartoon/game/status')).data,
  daily: async () => (await api.get<DailyState>('/cartoon/game/daily')).data,
  submitDaily: async (answers: { id: string; answer: string }[]) => (await api.post<DailyResult>('/cartoon/game/daily', { answers })).data,
  complete: async (game: string, score: number, total: number) => (await api.post<{ xp_gained: number; capped: boolean; new_badges?: string[] }>('/cartoon/game/complete', { game, score, total })).data,
  rounds: async (count = 6, single = false) => (await api.get<{ rounds: GameRound[] }>('/cartoon/game/rounds', { params: { count, source: gameSourceParam(), single: single && gameSourceParam() ? true : undefined } })).data.rounds,
  whichLang: async (mode: WhichMode, ui: string) => (await api.get<{ rounds: WhichRound[] }>('/cartoon/game/which-lang', { params: { mode, ui } })).data.rounds,
  sort: async (mode: SortMode) => (await api.get<{ words: SortWord[] }>('/cartoon/game/sort', { params: { mode, source: gameSourceParam() } })).data.words,
  pool: async (count = 12) => (await api.get<{ words: PoolWord[] }>('/cartoon/game/pool', { params: { count, source: gameSourceParam() } })).data.words,
  cloze: async (count = 6) => (await api.get<{ rounds: ClozeRound[] }>('/cartoon/game/cloze', { params: { count, source: gameSourceParam() } })).data.rounds,
  story: async () => (await api.get<{ story: StoryGame | null }>('/cartoon/game/story')).data.story,
  // Altyapı: Telaffuz/ses bölümü gelince "Dinle ve Bul" bunu kullanacak (audio_url şimdilik null).
  listen: async (count = 6) => (await api.get<{ rounds: ListenRound[]; audio_ready: boolean }>('/cartoon/game/listen', { params: { count, source: gameSourceParam() } })).data,
};

export type GameSection = 'words' | 'speed' | 'story';
export interface GameMeta {
  id: string; href: string; emoji: string; from: string; to: string; section: GameSection;
  who: 'lexo' | 'lexa'; pose: 'merhaba' | 'mutlu' | 'dusunuyor' | 'bekliyor'; name: string; desc: string; soon?: boolean;
}
/** Oyun listesi (hub bunu çizer). Yeni oyun = buraya bir satır + sayfa. */
export const GAMES: GameMeta[] = [
  { id: 'treasure', href: '/lexo-games/treasure', emoji: '💎', from: '#7B5CD6', to: '#534AB7', section: 'words', who: 'lexo', pose: 'merhaba', name: 'treasureName', desc: 'treasureDesc' },
  { id: 'kitchen', href: '/lexo-games/kitchen', emoji: '🍲', from: '#2FB8A8', to: '#1F8C80', section: 'words', who: 'lexa', pose: 'mutlu', name: 'kitchenName', desc: 'kitchenDesc' },
  { id: 'memory', href: '/lexo-games/memory', emoji: '🃏', from: '#F59E0B', to: '#D97706', section: 'words', who: 'lexo', pose: 'dusunuyor', name: 'memoryName', desc: 'memoryDesc' },
  { id: 'harf', href: '/lexo-games/harf', emoji: '🔤', from: '#F97316', to: '#EA580C', section: 'speed', who: 'lexo', pose: 'merhaba', name: 'harfName', desc: 'harfDesc' },
  { id: 'hat', href: '/lexo-games/hat', emoji: '🎩', from: '#EC4899', to: '#BE185D', section: 'words', who: 'lexa', pose: 'merhaba', name: 'hatName', desc: 'hatDesc' },
  { id: 'search', href: '/lexo-games/search', emoji: '🔎', from: '#0EA5E9', to: '#0369A1', section: 'words', who: 'lexo', pose: 'dusunuyor', name: 'searchName', desc: 'searchDesc' },
  { id: 'spell', href: '/lexo-games/spell', emoji: '⌨️', from: '#84CC16', to: '#4D7C0F', section: 'words', who: 'lexa', pose: 'mutlu', name: 'spellName', desc: 'spellDesc' },
  { id: 'sort', href: '/lexo-games/sort', emoji: '🧺', from: '#D97706', to: '#92400E', section: 'words', who: 'lexa', pose: 'mutlu', name: 'sortName', desc: 'sortDesc' },
  { id: 'balloon', href: '/lexo-games/balloon', emoji: '🎈', from: '#F43F5E', to: '#E11D48', section: 'speed', who: 'lexa', pose: 'mutlu', name: 'balloonName', desc: 'balloonDesc' },
  { id: 'train', href: '/lexo-games/train', emoji: '🚂', from: '#3B82F6', to: '#1D4ED8', section: 'speed', who: 'lexo', pose: 'merhaba', name: 'trainName', desc: 'trainDesc' },
  { id: 'rain', href: '/lexo-games/rain', emoji: '🌧️', from: '#06B6D4', to: '#0E7490', section: 'speed', who: 'lexo', pose: 'bekliyor', name: 'rainName', desc: 'rainDesc' },
  { id: 'meteor', href: '/lexo-games/meteor', emoji: '☄️', from: '#6366F1', to: '#4338CA', section: 'speed', who: 'lexo', pose: 'bekliyor', name: 'meteorName', desc: 'meteorDesc' },
  { id: 'cloze', href: '/lexo-games/cloze', emoji: '✏️', from: '#10B981', to: '#047857', section: 'story', who: 'lexa', pose: 'dusunuyor', name: 'clozeName', desc: 'clozeDesc' },
  { id: 'story', href: '/lexo-games/story', emoji: '📖', from: '#8B5CF6', to: '#6D28D9', section: 'story', who: 'lexo', pose: 'mutlu', name: 'storyName', desc: 'storyDesc' },
  { id: 'listen', href: '/lexo-games/listen', emoji: '🎧', from: '#64748B', to: '#334155', section: 'story', who: 'lexa', pose: 'bekliyor', name: 'listenName', desc: 'listenDesc' },
  { id: 'lang', href: '/lexo-games/lang', emoji: '🌍', from: '#0D9488', to: '#115E59', section: 'story', who: 'lexo', pose: 'dusunuyor', name: 'langName', desc: 'langDesc' },
  { id: 'groups', href: '/lexo-games/groups', emoji: '🧩', from: '#8B5CF6', to: '#6D28D9', section: 'words', who: 'lexa', pose: 'dusunuyor', name: 'groupsName', desc: 'groupsDesc' },
  { id: 'loan', href: '/lexo-games/loan', emoji: '🕵️', from: '#CA8A04', to: '#854D0E', section: 'words', who: 'lexo', pose: 'dusunuyor', name: 'loanName', desc: 'loanDesc' },
  { id: 'wheel', href: '/lexo-games/wheel', emoji: '🎡', from: '#14B8A6', to: '#0F766E', section: 'words', who: 'lexa', pose: 'mutlu', name: 'wheelName', desc: 'wheelDesc' },
  { id: 'summit', href: '/lexo-games/summit', emoji: '🏔️', from: '#6366F1', to: '#4338CA', section: 'words', who: 'lexo', pose: 'mutlu', name: 'summitName', desc: 'summitDesc' },
  { id: 'shop', href: '/lexo-games/shop', emoji: '🏪', from: '#F59E0B', to: '#B45309', section: 'words', who: 'lexo', pose: 'mutlu', name: 'shopName', desc: 'shopDesc' },
  { id: 'cards', href: '/lexo-games/cards', emoji: '🃏', from: '#9F1239', to: '#6B21A8', section: 'words', who: 'lexo', pose: 'mutlu', name: 'cardsName', desc: 'cardsDesc' },
  { id: 'defense', href: '/lexo-games/defense', emoji: '🏰', from: '#166534', to: '#14532D', section: 'speed', who: 'lexo', pose: 'mutlu', name: 'defenseName', desc: 'defenseDesc' },
  { id: 'script', href: '/lexo-games/script', emoji: '✍️', from: '#0F766E', to: '#134E4A', section: 'words', who: 'lexo', pose: 'mutlu', name: 'scriptName', desc: 'scriptDesc' },
  { id: 'tabu', href: '/lexo-games/tabu', emoji: '🤐', from: '#DB2777', to: '#9D174D', section: 'speed', who: 'lexo', pose: 'dusunuyor', name: 'tabuName', desc: 'tabuDesc' },
];

export function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Kelimenin harflerini karıştırır; mümkünse orijinal dizilimden farklı olur. */
export function scramble(word: string): string[] {
  const letters = word.toLowerCase().split('');
  if (letters.length < 2) return letters;
  for (let i = 0; i < 12; i++) {
    const s = shuffle(letters);
    if (s.join('') !== letters.join('')) return s;
  }
  return letters.reverse();
}

export interface GridWord { word: string; cells: [number, number][] }
/** Kelime Avı tablosu: kelimeleri →, ↓, ↘ yönlerinde yerleştirir, kalan hücreleri rastgele harfle doldurur. */
export function buildGrid(words: string[], size = 9, lang?: string): { grid: string[][]; placed: GridWord[] } {
  const grid: (string | null)[][] = Array.from({ length: size }, () => Array(size).fill(null));
  const dirs: [number, number][] = [[0, 1], [1, 0], [1, 1]];
  const placed: GridWord[] = [];
  for (const raw of words) {
    const w = upperL(raw, lang);
    if (w.length > size) continue;
    for (let t = 0; t < 120; t++) {
      const [dr, dc] = dirs[Math.floor(Math.random() * dirs.length)];
      const r0 = Math.floor(Math.random() * size);
      const c0 = Math.floor(Math.random() * size);
      const r1 = r0 + dr * (w.length - 1);
      const c1 = c0 + dc * (w.length - 1);
      if (r1 >= size || c1 >= size) continue;
      const cells: [number, number][] = [];
      let ok = true;
      for (let i = 0; i < w.length; i++) {
        const r = r0 + dr * i; const c = c0 + dc * i;
        if (grid[r][c] !== null && grid[r][c] !== w[i]) { ok = false; break; }
        cells.push([r, c]);
      }
      if (!ok) continue;
      cells.forEach(([r, c], i) => { grid[r][c] = w[i]; });
      placed.push({ word: raw, cells });
      break;
    }
  }
  // Latin dışı / ek harfli setlerde dolgu harfleri kelimelerin kendi harflerinden gelir.
  const own = placed.flatMap((p) => upperL(p.word, lang).split(''));
  const abc = own.every((ch) => /[A-Z]/.test(ch)) ? 'ABCDEFGHIJKLMNOPQRSTUVWXYZ' : own.join('');
  return { grid: grid.map((row) => row.map((ch) => ch ?? abc[Math.floor(Math.random() * abc.length)])), placed };
}
/** İki hücre arasındaki düz çizgi (yatay/dikey/çapraz); değilse null. */
export function lineCells(a: [number, number], b: [number, number]): [number, number][] | null {
  const dr = b[0] - a[0]; const dc = b[1] - a[1];
  if (!(dr === 0 || dc === 0 || Math.abs(dr) === Math.abs(dc))) return null;
  const n = Math.max(Math.abs(dr), Math.abs(dc)) + 1;
  const sr = Math.sign(dr); const sc = Math.sign(dc);
  return Array.from({ length: n }, (_, i) => [a[0] + sr * i, a[1] + sc * i] as [number, number]);
}

type Str = Record<string, string>;
const TR: Str = {
  hubTitle: 'Lexo & Lexa Oyunları', hubSub: 'Çizgi filmdeki kelimelerle 12 oyun.',
  treasureName: 'Hazine Avı', treasureDesc: 'Lexo ile kazı yap: doğru anlamı bul, hazineyi çıkar!',
  kitchenName: "Lexa'nın Mutfağı", kitchenDesc: 'Tarifteki kelimeyi harflerden hazırla, yemeği pişir!',
  play: 'Oyna', back: 'Oyunlara dön', loading: 'Yükleniyor…', error: 'Bir şeyler ters gitti, tekrar dene.',
  empty: 'Oynamak için önce birkaç kelime gerekiyor. Yeni bölümler yayınlandıkça burada olacak!',
  round: 'Tur', pickMeaning: 'Bu kelimenin anlamı hangisi?', correct: 'Harika! Doğru!', wrong: 'Olmadı! Doğrusu yeşil olan.',
  next: 'İleri', finish: 'Bitir', again: 'Tekrar oyna',
  treasureDone: 'Hazine bulundu!', kitchenDone: 'Yemek hazır!', score: '{c}/{t} doğru',
  kitchenPrompt: 'Tarifteki kelimeyi harflerden hazırla', recipe: 'Tarif', clear: 'Temizle', skip: 'Geç',
  answerWas: 'Cevap', cooked: 'Pişti!', tryAgain: 'Tekrar dene!',
  memoryName: 'Hafıza Kartları', memoryDesc: 'Kelimeyi anlamıyla eşleştir.',
  hatName: 'Sihirli Şapka', hatDesc: 'Harfleri tahmin et, kelimeyi şapkadan çıkar.',
  harfName: 'Harf Çemberi', harfDesc: 'Çemberdeki harfle başlayan kelimeyi bul.', harfDone: 'Çember tamamlandı!',
  balloonName: 'Balon Patlat', balloonDesc: 'Doğru anlamı taşıyan balonu patlat.',
  trainName: 'Hızlı Tren', trainDesc: '30 saniyede doğru mu yanlış mı?',
  tabuName: 'Anlat Bakalım', tabuDesc: 'Yasak kelimeleri kullanmadan anlat; takımın bilsin.', tabuDone: 'Güzel anlattınız!',
  groupsName: 'Günlük Dört Grup', groupsDesc: '16 kelimeyi 4 gizli gruba ayır; her gün yeni bulmaca.', groupsDone: 'Bugünün bulmacası bitti!',
  loanName: 'Ödünç Kelime Dedektifi', loanDesc: 'Türkçedeki alıntı kelimenin kaynağını ve karşılığını bul.', loanDone: 'Dosya kapandı!',
  wheelName: 'Çark Bulmaca', wheelDesc: 'Harfleri kaydır, kelimeleri bul, ızgarayı doldur.', wheelDone: 'Izgara tamam!',
  summitName: 'Zirve Yarışı', summitDesc: 'Doğru cevap tırmandırır, yanlış düşürür. 6 zirve: A1’den C2’ye.', summitDone: 'Tüm zirveler senin!',
  shopName: 'Lexo’nun Dükkânı', shopDesc: 'Bildiğin kelimeler raftaki ürün olur. Her gün 12 müşteri.', shopDone: 'Bugünlük satışlar tamam!',
  cardsName: 'Kart Savaşı', cardsDesc: 'Desten kelimelerin. Bildiğin kart canavara vurur.', cardsDone: 'Zafer senin!',
  scriptName: 'Yazı Atölyesi', scriptDesc: 'Harf, hece ve radikalleri birleştirip yazıyı kur.', scriptDone: 'Atölye tamam!',
  defenseName: 'Kule Savunma', defenseDesc: 'Doğru cevap kule kurar. 5 dalgaya karşı kaleyi koru.', defenseDone: 'Savunma başarılı!',
  sortName: 'Sepet Atölyesi', sortDesc: 'Kelimeleri doğru sepete sürükle ya da seviyeye göre sırala.', sortDone: 'Sepetler doldu!', sortByType: 'Türe göre', sortByLevel: 'Seviyeye göre', sortOrder: 'Seviye sıralaması', sortTheme: 'Konuya göre', sortHint: 'Kartı sepete sürükle ya da sepete dokun.', orderHint: 'Kolaydan zora doğru sırayla dokun.', sortSystemOnly: 'Bu mod yalnız Sistem kelimeleriyle oynanır.', catNoun: 'İsim', catVerb: 'Fiil', catAdj: 'Sıfat', langName: 'Hangi Dil?', langDesc: 'Cümleyi dinle, 13 dilden hangisi olduğunu bul.', langDone: 'Kulağın dillere alıştı!', meteorName: 'Kelime Meteoru', meteorDesc: 'Meteor olup düşen anlamları kelimesini yazarak yok et.', meteorDone: 'Meteor yağmuru bitti!', rainName: 'Kelime Yağmuru', rainDesc: 'Düşen kelimeler arasından doğrusunu yakala.',
  clozeName: 'Cümleyi Tamamla', clozeDesc: 'Bölümden bir cümle: eksik kelimeyi bul.',
  storyName: 'Hikâye Sırası', storyDesc: 'Bölümdeki olayları doğru sıraya diz.',
  listenName: 'Dinle ve Bul', listenDesc: 'Duyduğun kelimeyi bul.', soon: 'Yakında',
  listenPrompt: 'Ne duydun? Doğru kelimeyi seç.', listenDone: 'Kulakların çok iyi!', hearAgain: 'Tekrar dinle',
  secWords: 'Kelime oyunları', secSpeed: 'Hız oyunları', secStory: 'Cümle ve hikâye',
  moves: 'Hamle', time: 'Süre', seconds: 'sn', lives: 'Can', streak: 'Seri', best: 'En iyi seri',
  memoryDone: 'Hepsini eşleştirdin!', hatDone: 'Şapkadan hepsi çıktı!', balloonDone: 'Tüm balonlar patladı!',
  trainDone: 'Tren vardı!', rainDone: 'Yağmur dindi!', clozeDone: 'Cümleler tamam!', storyDone: 'Hikâye yerli yerinde!',
  memoryHint: 'Kelimeyi anlamıyla eşleştir', balloonHint: 'Bu kelimenin anlamını taşıyan balonu patlat',
  isMeaning: 'Bu anlam doğru mu?', yes: 'Doğru', no: 'Yanlış', timeUp: 'Süre doldu!', gameOver: 'Oyun bitti!',
  hatHint: 'İpucu', wordWas: 'Kelime', catchWord: 'Bu anlama uyan kelimeyi yakala', pickWord: 'Eksik kelimeyi seç',
  orderStory: 'Cümleleri hikâyedeki sıraya diz', check: 'Kontrol et', showAnswer: 'Cevabı göster', reset: 'Sıfırla',
  storyOk: 'Doğru sıra!', storyNo: 'Henüz değil, tekrar dene.', noStory: 'Hikâye oyunu için yayınlanmış bir bölüm lazım.',
  listenSoon: 'Dinle ve Bul, Telaffuz bölümüyle birlikte geliyor.', start: 'Başla', ready: 'Hazır mısın?',
  searchName: 'Kelime Avı', searchDesc: 'Harf tablosunda saklanan kelimeleri bul.',
  spellName: 'Yazım Ustası', spellDesc: 'Anlamı oku, kelimeyi doğru yaz.',
  searchDone: 'Hepsini buldun!', spellDone: 'Yazım ustası oldun!',
  searchHint: 'Kelimenin ilk ve son harfine dokun.', found: 'Bulundu', typeIt: 'Kelimeyi yaz…', hintBtn: 'İpucu', hintsUsed: 'ipucu', lettersCount: 'harf',
  dailyName: 'Günlük Macera', dailyDesc: 'Her gün 5 yeni soru. Seriyi bozma!', streakDays: '{n} gün seri', startDaily: 'Maceraya başla',
  dailyDone: 'Bugünün macerası tamam!', comeBack: 'Yarın yeni sorular seni bekliyor.', todayDone: 'Bugün tamamlandı ✓',
  xpGained: '+{n} XP', xpCapped: 'Bugünkü oyun XP sınırı doldu.', newBadge: 'Yeni rozet kazandın!', question: 'Soru', sentenceQ: 'Eksik kelimeyi seç', meaningQ: 'Bu kelimenin anlamı?',
  streakLine: 'Seri', todayScore: 'Bugünkü skor',
};
const EN: Str = {
  hubTitle: 'Lexo & Lexa Games', hubSub: 'Fun games with the words from the episodes.',
  treasureName: 'Treasure Hunt', treasureDesc: 'Dig with Lexo: find the right meaning and unearth the treasure!',
  kitchenName: "Lexa's Kitchen", kitchenDesc: 'Spell the word from the recipe using the letters and cook the dish!',
  play: 'Play', back: 'Back to games', loading: 'Loading…', error: 'Something went wrong, please try again.',
  empty: 'We need a few words first. New episodes will bring more games!',
  round: 'Round', pickMeaning: 'Which meaning fits this word?', correct: 'Great! Correct!', wrong: 'Not quite! The right one is green.',
  next: 'Next', finish: 'Finish', again: 'Play again',
  treasureDone: 'Treasure found!', kitchenDone: 'Dish is ready!', score: '{c}/{t} correct',
  kitchenPrompt: 'Spell the recipe word using the letters', recipe: 'Recipe', clear: 'Clear', skip: 'Skip',
  answerWas: 'Answer', cooked: 'Cooked!', tryAgain: 'Try again!',
  memoryName: 'Memory Cards', memoryDesc: 'Match each word with its meaning.',
  hatName: 'Magic Hat', hatDesc: 'Guess the letters and pull the word out of the hat.',
  harfName: 'Letter Wheel', harfDesc: 'Find the word that starts with the letter on the wheel.', harfDone: 'Wheel complete!',
  balloonName: 'Balloon Pop', balloonDesc: 'Pop the balloon with the right meaning.',
  trainName: 'Speed Train', trainDesc: 'True or false in 30 seconds.',
  tabuName: 'Describe It', tabuDesc: 'Explain the word without the forbidden ones; your team guesses.', tabuDone: 'Great describing!',
  groupsName: 'Daily Four Groups', groupsDesc: 'Sort 16 words into 4 hidden groups; a new puzzle every day.', groupsDone: 'Today’s puzzle is done!',
  loanName: 'Loanword Detective', loanDesc: 'Trace Turkish loanwords to their source and find their meaning.', loanDone: 'Case closed!',
  wheelName: 'Word Wheel', wheelDesc: 'Swipe the letters, find words, fill the grid.', wheelDone: 'Grid complete!',
  summitName: 'Summit Climb', summitDesc: 'Right answers climb, wrong ones drop you. 6 summits: A1 to C2.', summitDone: 'Every summit is yours!',
  shopName: 'Lexo’s Shop', shopDesc: 'Words you know become goods on the shelf. 12 customers a day.', shopDone: 'That’s all for today!',
  cardsName: 'Card Battle', cardsDesc: 'Your words are your deck. Know a card to strike.', cardsDone: 'Victory!',
  scriptName: 'Script Workshop', scriptDesc: 'Combine letters, jamo and radicals to build words.', scriptDone: 'Workshop complete!',
  defenseName: 'Tower Defense', defenseDesc: 'Right answers build towers. Hold off 5 waves.', defenseDone: 'Well defended!',
  sortName: 'Sorting Workshop', sortDesc: 'Drag words into the right basket or order them by level.', sortDone: 'Baskets are full!', sortByType: 'By word type', sortByLevel: 'By level', sortOrder: 'Level order', sortTheme: 'By theme', sortHint: 'Drag the card to a basket, or tap a basket.', orderHint: 'Tap the words from easiest to hardest.', sortSystemOnly: 'This mode works with System words only.', catNoun: 'Noun', catVerb: 'Verb', catAdj: 'Adjective', langName: 'Which Language?', langDesc: 'Listen to a sentence and guess which of 13 languages it is.', langDone: 'Your ear knows languages!', meteorName: 'Word Meteor', meteorDesc: 'Destroy the falling meanings by typing their words.', meteorDone: 'The meteor shower is over!', rainName: 'Word Rain', rainDesc: 'Catch the right word as it falls.',
  clozeName: 'Complete the Sentence', clozeDesc: 'A line from the episode: find the missing word.',
  storyName: 'Story Order', storyDesc: 'Put the events of the episode in order.',
  listenName: 'Listen & Find', listenDesc: 'Find the word you hear.', soon: 'Soon',
  listenPrompt: 'What did you hear? Pick the word.', listenDone: 'Sharp ears!', hearAgain: 'Listen again',
  secWords: 'Word games', secSpeed: 'Speed games', secStory: 'Sentences and stories',
  moves: 'Moves', time: 'Time', seconds: 's', lives: 'Lives', streak: 'Streak', best: 'Best streak',
  memoryDone: 'You matched them all!', hatDone: 'All words out of the hat!', balloonDone: 'All balloons popped!',
  trainDone: 'The train has arrived!', rainDone: 'The rain has stopped!', clozeDone: 'Sentences complete!', storyDone: 'The story is in place!',
  memoryHint: 'Match each word with its meaning', balloonHint: 'Pop the balloon with the meaning of this word',
  isMeaning: 'Is this meaning right?', yes: 'True', no: 'False', timeUp: "Time's up!", gameOver: 'Game over!',
  hatHint: 'Hint', wordWas: 'The word', catchWord: 'Catch the word that fits this meaning', pickWord: 'Pick the missing word',
  orderStory: 'Put the lines in story order', check: 'Check', showAnswer: 'Show answer', reset: 'Reset',
  storyOk: 'Right order!', storyNo: 'Not yet, try again.', noStory: 'The story game needs a published episode.',
  listenSoon: 'Listen & Find is coming with the Pronunciation section.', start: 'Start', ready: 'Ready?',
  searchName: 'Word Search', searchDesc: 'Find the words hidden in the letter grid.',
  spellName: 'Spelling Pro', spellDesc: 'Read the meaning, spell the word.',
  searchDone: 'You found them all!', spellDone: 'Spelling pro!',
  searchHint: 'Tap the first and the last letter of a word.', found: 'Found', typeIt: 'Type the word…', hintBtn: 'Hint', hintsUsed: 'hints', lettersCount: 'letters',
  dailyName: 'Daily Adventure', dailyDesc: '5 new questions every day. Keep your streak!', streakDays: '{n}-day streak', startDaily: 'Start the adventure',
  dailyDone: "Today's adventure is done!", comeBack: 'New questions are waiting for you tomorrow.', todayDone: 'Done for today ✓',
  xpGained: '+{n} XP', xpCapped: "Today's game XP limit is reached.", newBadge: 'You earned a new badge!', question: 'Question', sentenceQ: 'Pick the missing word', meaningQ: 'What does this word mean?',
  streakLine: 'Streak', todayScore: "Today's score",
};
// 13 dil: tr/en burada, diğer 11 dil lexoGamesStringsA/B.ts içinde (mobil ile aynı metinler). Eksik anahtar İngilizceye düşer.
export const GAME_STRINGS: Partial<Record<Locale, Str>> = {
  tr: TR, en: EN,
  ar: { ...EN, ...GAMES_AR }, ru: { ...EN, ...GAMES_RU }, de: { ...EN, ...GAMES_DE }, fr: { ...EN, ...GAMES_FR }, es: { ...EN, ...GAMES_ES },
  it: { ...EN, ...GAMES_IT }, ja: { ...EN, ...GAMES_JA }, pt: { ...EN, ...GAMES_PT }, nl: { ...EN, ...GAMES_NL }, ko: { ...EN, ...GAMES_KO }, zh: { ...EN, ...GAMES_ZH },
};
export function gamesT(locale: Locale): Str { return GAME_STRINGS[locale] ?? EN; }
