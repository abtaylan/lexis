// src/api/cartoon.ts — "Lexo & Lexa" çizgi film entegrasyonu (3 Aralık 2026).
// Backend: api/routes/cartoon.py. Web karşılığı: web/src/lib/cartoonApi.ts.
import { api } from './client';

export interface CartoonEpisode {
  id: string; season: number; episode: number; title: string; summary: string | null;
  youtube_url: string | null; level: string; published_at: string | null;
  word_count: number; quiz_done: boolean; quiz_score: number | null; quiz_total: number | null;
}
export interface CartoonWord { id: string; position: number; word: string; definition: string; word_type: string | null; in_my_list: boolean }
export interface CartoonQuizQuestion { word_id: string; word: string; options: string[] }
export interface CartoonQuizResult {
  score: number; total: number; results: Record<string, boolean>; correct_definitions: Record<string, string>;
  first_time: boolean; xp_gained: number; new_badge: boolean;
}

export const cartoonApi = {
  list: async () => (await api.get<{ items: CartoonEpisode[]; can_add_words: boolean }>('/cartoon/episodes')).data,
  get: async (id: string) =>
    (await api.get<{ episode: CartoonEpisode; words: CartoonWord[]; completion: { score: number; total: number } | null; can_add_words: boolean }>(`/cartoon/episodes/${id}`)).data,
  addWord: async (episodeId: string, wordId: string) => (await api.post(`/cartoon/episodes/${episodeId}/words/${wordId}/add`)).data,
  quiz: async (id: string) => (await api.get<{ questions: CartoonQuizQuestion[] }>(`/cartoon/episodes/${id}/quiz`)).data,
  submitQuiz: async (id: string, answers: { word_id: string; definition: string }[]) =>
    (await api.post<CartoonQuizResult>(`/cartoon/episodes/${id}/quiz`, { answers })).data,
};

export const CARTOON_STRINGS: Record<'tr' | 'en', Record<string, string>> = {
  tr: {
    title: 'Lexo & Lexa', subtitle: 'Çizgi film serisi — izle, kelimeleri öğren, quizi çöz.',
    loading: 'Yükleniyor…', error: 'Bir şeyler ters gitti, tekrar dene.',
    empty: 'Henüz yayınlanmış bölüm yok. Lexo ve Lexa çok yakında burada!',
    latest: 'Son bölüm', all: 'Tüm bölümler', season: 'Sezon', ep: 'Bölüm', words: 'kelime',
    watch: "YouTube'da İzle", wordsTitle: 'Bu bölümün kelimeleri', addToList: 'Listeme ekle', added: 'Listende',
    addedToast: 'Kelime listene eklendi', enOnly: 'Bu kelimeleri listene eklemek için öğrenilen dilin İngilizce olmalı.',
    startQuiz: 'Mini Quiz', retryQuiz: 'Quizi tekrar çöz', quizTitle: 'Doğru tanımı seç', next: 'İleri', finish: 'Bitir',
    score: 'Skorun', xpGained: 'XP kazandın', badgeGained: 'Yeni rozet: Lexo & Lexa Hayranı!', close: 'Kapat', back: 'Bölümler',
    tile: 'Lexo & Lexa',
  },
  en: {
    title: 'Lexo & Lexa', subtitle: 'The cartoon series — watch, learn the words, take the quiz.',
    loading: 'Loading…', error: 'Something went wrong, please try again.',
    empty: 'No episodes yet. Lexo and Lexa are coming very soon!',
    latest: 'Latest episode', all: 'All episodes', season: 'Season', ep: 'Episode', words: 'words',
    watch: 'Watch on YouTube', wordsTitle: 'Words in this episode', addToList: 'Add to my list', added: 'In your list',
    addedToast: 'Word added to your list', enOnly: 'Your learning language must be English to add these words.',
    startQuiz: 'Mini Quiz', retryQuiz: 'Retake quiz', quizTitle: 'Pick the right definition', next: 'Next', finish: 'Finish',
    score: 'Your score', xpGained: 'XP earned', badgeGained: 'New badge: Lexo & Lexa Fan!', close: 'Close', back: 'Episodes',
    tile: 'Lexo & Lexa',
  },
};
export function cartoonT(locale: string) { return locale === 'tr' ? CARTOON_STRINGS.tr : CARTOON_STRINGS.en; }
