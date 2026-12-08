// src/api/clips.ts — "Lexis Clip" (müzikle dil öğrenme), 8 Aralık 2026.
// Backend: api/routes/clips.py. Tasarım/kurallar: content/muzikle-ogrenme/PROJE.md (§4c, §4e).
import { api } from './client';

export type SongLevel = 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';
export type ClipDifficulty = 'basic' | 'normal' | 'advance' | 'extreme' | 'pro';
/** 1 Durdurmalı · 2 Akışlı · 3 Karaoke · 4 Sıralama · 5 Eşleştirme · 6 Dinle-yaz */
export type ClipModel = 1 | 2 | 3 | 4 | 5 | 6;

export interface ClipSong { id: string; slug: string; lang: string; level: SongLevel; title: string; duration_sec: number | null; audio_url: string; is_published?: boolean }
export interface ClipWord { w: string; line: number; start: number; end: number }
export interface ClipBlank { word_index: number; answer: string; distractors: string[]; pause_at: number; resume_from: number; word_end: number }
export interface ClipLine { i: number; section: string; start: number; end: number; text: string; tr?: string; target_words?: string[]; blanks?: ClipBlank[] }
export interface ClipLyrics { id: string; lang: string; level: SongLevel; title: string; lines: ClipLine[]; words: ClipWord[]; glossary: Record<string, string> }
export interface ClipSongDetail extends ClipSong { lyrics: ClipLyrics }
export interface ClipLives { premium: boolean; max: number | null; left: number | null }
export interface ClipContinueOffer { n: number; method: 'ad' | 'xp'; cost: number; allowed: boolean; balance: number }
export interface ClipPlayResult { xp_gained: number; multiplier: number; flawless: boolean; first_today: boolean }

/** Oyun zorluğu (şarkı seviyesinden bağımsız). Sunucu çarpanı kendisi hesaplar; bu tablo yalnızca arayüz içindir. */
export const CLIP_DIFFICULTIES: Record<ClipDifficulty, { multiplier: number; blanksPerLine: number; speed: number; hideLyrics: boolean }> = {
  basic: { multiplier: 2, blanksPerLine: 1, speed: 1.0, hideLyrics: false },
  normal: { multiplier: 4, blanksPerLine: 2, speed: 1.0, hideLyrics: false },
  advance: { multiplier: 6, blanksPerLine: 3, speed: 1.15, hideLyrics: false },
  extreme: { multiplier: 8, blanksPerLine: 4, speed: 1.3, hideLyrics: false },
  pro: { multiplier: 10, blanksPerLine: 2, speed: 1.5, hideLyrics: true },
};
export const CLIP_ANSWER_WINDOW_SEC = 60;

export const clipsApi = {
  // includeUnpublished: sadece admin hesapta etkili (prototype sarkilari test icin)
  songs: async (lang?: string, level?: SongLevel, includeUnpublished?: boolean) =>
    (
      await api.get<{ songs: ClipSong[] }>('/clips/songs', {
        params: { lang, level, include_unpublished: includeUnpublished || undefined },
      })
    ).data.songs,
  song: async (id: string) => (await api.get<ClipSongDetail>(`/clips/songs/${id}`)).data,
  lives: async () => (await api.get<ClipLives>('/clips/lives')).data,
  /** Yanlış cevap / süre dolması / hatalı kontrol = can kaybı (premium'da düşmez). */
  loseLife: async (count = 1) => (await api.post<ClipLives>('/clips/lives/consume', { count })).data,
  /** Canlar bitince devam teklifi: 1. reklam, sonrakiler artan XP; allowed=false ise şarkıdan çıkılır. */
  continueOffer: async (songId: string) =>
    (await api.get<{ n: number; method: 'ad' | 'xp'; cost: number; allowed: boolean; balance: number }>(
      '/clips/lives/continue', { params: { song_id: songId } })).data,
  /** adWatched: 1. devamda reklam bitince true. Dönüş: yeni can durumu. */
  continueSong: async (songId: string, adWatched = false) =>
    (await api.post<ClipLives & { xp_spent: number; n: number }>(
      '/clips/lives/continue', { song_id: songId, ad_watched: adWatched })).data,
  savePlay: async (p: { song_id: string; model: ClipModel; difficulty: ClipDifficulty; good: number; total: number }) =>
    (await api.post<ClipPlayResult>('/clips/plays', p)).data,
};
