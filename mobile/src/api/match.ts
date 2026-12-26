// Eşleştirme Çılgınlığı API (mobil ve web aynı).
import { api } from './client';
import type { MatchPair } from '@/utils/matchBoard';

export type MatchLevel = 'beginner' | 'intermediate' | 'advanced';
export interface MatchStart { run_id: string; duration: number; multiplier: number; lang: string; pairs: MatchPair[] }
export interface MatchBoardRow { rank: number; name: string; score: number; me: boolean }
export interface MatchLeaderboard { week_start: string; entries: MatchBoardRow[]; me: { rank: number; score: number } | null }
export interface MatchResult { score: number; correct: number; wrong: number; best_combo: number; xp: number; leaderboard: MatchLeaderboard }

export const matchApi = {
  start: async (source: string, level: MatchLevel) => (await api.post<MatchStart>('/match/start', { source, level })).data,
  finish: async (runId: string, events: string) => (await api.post<MatchResult>(`/match/${runId}/finish`, { events })).data,
  leaderboard: async () => (await api.get<MatchLeaderboard>('/match/leaderboard')).data,
};
