// src/api/kidTour.ts — Çocuk modu Dünya Turu ilerleme senkronu + liderlik tablosu (13 Aralık 2026).
// Backend: api/routes/kid_tour.py, tablo kid_tour_progress (migration 146).
import { api } from './client';

export type Outfits = Record<string, Record<string, string>>;
export interface KidTourRemote { done: string[]; chests: string[]; stars: Record<string, number>; xp: number; cefr_level: string | null; meb_level: string | null; outfit?: Outfits }
export interface KidBoardRow { rank: number; name: string; xp: number; stars: number; cefr_level: string | null; me: boolean }
export interface KidBoard { top: KidBoardRow[]; me: { rank: number | null; xp: number; stars: number } | null }

export const kidTourApi = {
  get: () => api.get<KidTourRemote>('/me/kid-tour').then((r) => r.data),
  put: (b: Partial<KidTourRemote>) => api.put<KidTourRemote>('/me/kid-tour', b).then((r) => r.data),
  board: () => api.get<KidBoard>('/me/kid-tour/leaderboard').then((r) => r.data),
};
