// lib/clipsApi.ts — "Lexis Clip" (müzikle dil öğrenme) web API istemcisi, 8 Aralık 2026.
// Backend: backend/app/api/routes/clips.py. Mobil karşılığı: mobile/src/api/clips.ts. Kurallar: content/muzikle-ogrenme/PROJE.md.
import { api } from './api';
import type { ClipDifficulty, ClipModel, ELyrics, SongLevel } from './clipEngine';

export interface ClipSong { id: string; slug: string; lang: string; level: SongLevel; title: string; duration_sec: number | null; audio_url: string; is_published?: boolean }
export interface ClipSongDetail extends ClipSong { lyrics: ELyrics & { title?: string } }
export interface ClipLives { premium: boolean; max: number | null; left: number | null }
export interface ClipPlayResult { xp_gained: number; multiplier: number; flawless: boolean; first_today: boolean }
export interface ClipContinueOffer { n: number; method: 'ad' | 'xp'; cost: number; allowed: boolean; balance: number }

export const clipsApi = {
  /** includeUnpublished: yalnız admin hesapta etkili (yayında olmayan prototip şarkıları test için). */
  songs: async (lang?: string, includeUnpublished?: boolean): Promise<ClipSong[]> =>
    (await api.get<{ songs: ClipSong[] }>('/clips/songs', { params: { lang, include_unpublished: includeUnpublished || undefined } })).data.songs,
  song: async (id: string): Promise<ClipSongDetail> => (await api.get<ClipSongDetail>(`/clips/songs/${id}`)).data,
  lives: async (): Promise<ClipLives> => (await api.get<ClipLives>('/clips/lives')).data,
  /** Yanlış / süre dolması / hatalı kontrol = 1 can (premium'da düşmez). */
  loseLife: async (count = 1): Promise<ClipLives> => (await api.post<ClipLives>('/clips/lives/consume', { count })).data,
  /** Canlar bitince devam teklifi: 1. reklam, sonrakiler artan XP; allowed=false ise şarkıdan çıkılır. */
  continueOffer: async (songId: string): Promise<ClipContinueOffer> =>
    (await api.get<ClipContinueOffer>('/clips/lives/continue', { params: { song_id: songId } })).data,
  continueSong: async (songId: string, adWatched = false): Promise<ClipLives & { xp_spent: number; n: number }> =>
    (await api.post('/clips/lives/continue', { song_id: songId, ad_watched: adWatched })).data,
  savePlay: async (p: { song_id: string; model: ClipModel; difficulty: ClipDifficulty; good: number; total: number }): Promise<ClipPlayResult> =>
    (await api.post<ClipPlayResult>('/clips/plays', p)).data,
};
