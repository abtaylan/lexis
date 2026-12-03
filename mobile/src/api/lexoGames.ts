// src/api/lexoGames.ts — Lexo & Lexa oyunları (Hazine Avı, Lexa'nın Mutfağı), 3 Aralık 2026.
// Backend: GET /cartoon/game/rounds. Web karşılığı: web/src/lib/lexoGames.ts.
import { api } from './client';

export interface GameRound { word_id: string; word: string; definition: string; options: string[] }

export const lexoGamesApi = {
  rounds: async (count = 6) => (await api.get<{ rounds: GameRound[] }>('/cartoon/game/rounds', { params: { count } })).data.rounds,
};

export function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function scramble(word: string): string[] {
  const letters = word.toLowerCase().split('');
  if (letters.length < 2) return letters;
  for (let i = 0; i < 12; i++) {
    const s = shuffle(letters);
    if (s.join('') !== letters.join('')) return s;
  }
  return letters.reverse();
}

type Str = Record<string, string>;
const TR: Str = {
  hubTitle: 'Lexo & Lexa Oyunları', hubSub: 'Bölümlerdeki kelimelerle eğlenceli oyunlar.',
  treasureName: 'Hazine Avı', treasureDesc: 'Lexo ile kazı yap: doğru anlamı bul, hazineyi çıkar!',
  kitchenName: "Lexa'nın Mutfağı", kitchenDesc: 'Tarifteki kelimeyi harflerden hazırla, yemeği pişir!',
  play: 'Oyna', back: 'Oyunlara dön', error: 'Bir şeyler ters gitti, tekrar dene.',
  empty: 'Oynamak için önce birkaç kelime gerekiyor. Yeni bölümler yayınlandıkça burada olacak!',
  round: 'TUR', pickMeaning: 'Bu kelimenin anlamı hangisi?', correct: 'Harika! Doğru!', wrong: 'Olmadı! Doğrusu yeşil olan.',
  next: 'İleri', finish: 'Bitir', again: 'Tekrar oyna',
  treasureDone: 'Hazine bulundu!', kitchenDone: 'Yemek hazır!', score: '{c}/{t} doğru',
  recipe: 'TARİF', clear: 'Temizle', skip: 'Geç', answerWas: 'Cevap', cooked: 'Pişti!', tryAgain: 'Tekrar dene!',
};
const EN: Str = {
  hubTitle: 'Lexo & Lexa Games', hubSub: 'Fun games with the words from the episodes.',
  treasureName: 'Treasure Hunt', treasureDesc: 'Dig with Lexo: find the right meaning and unearth the treasure!',
  kitchenName: "Lexa's Kitchen", kitchenDesc: 'Spell the word from the recipe using the letters and cook the dish!',
  play: 'Play', back: 'Back to games', error: 'Something went wrong, please try again.',
  empty: 'We need a few words first. New episodes will bring more games!',
  round: 'ROUND', pickMeaning: 'Which meaning fits this word?', correct: 'Great! Correct!', wrong: 'Not quite! The right one is green.',
  next: 'Next', finish: 'Finish', again: 'Play again',
  treasureDone: 'Treasure found!', kitchenDone: 'Dish is ready!', score: '{c}/{t} correct',
  recipe: 'RECIPE', clear: 'Clear', skip: 'Skip', answerWas: 'Answer', cooked: 'Cooked!', tryAgain: 'Try again!',
};
export function gamesT(locale: string): Str { return locale === 'tr' ? TR : EN; }
