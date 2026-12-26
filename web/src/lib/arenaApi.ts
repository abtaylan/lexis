// lib/arenaApi.ts — Kelime Arenası API. Mobil: mobile/src/api/arena.ts
import { api } from '@/lib/api';

export type ArenaMode = 'survival' | 'race';
export type ArenaLevel = 'beginner' | 'intermediate' | 'advanced';
export interface ArenaPlayer { pid: string; name: string; bot: boolean; score: number; correct: number; lives: number; left: boolean; last: boolean | null }
export interface ArenaRoom {
  code: string; status: 'lobby' | 'question' | 'reveal' | 'done'; mode: ArenaMode; round: number; seconds_left: number | null;
  word: string | null; options: string[]; answer: number | null;
  me: { pid: string; host: boolean; pick: number | null }; players: ArenaPlayer[];
}
export interface ArenaCreate { mode: ArenaMode; level: ArenaLevel; source: string; bots: number }

export const arenaApi = {
  create: async (b: ArenaCreate) => (await api.post<ArenaRoom>('/arena/rooms', b)).data,
  join: async (code: string) => (await api.post<ArenaRoom>('/arena/join', { code })).data,
  get: async (code: string) => (await api.get<ArenaRoom>(`/arena/rooms/${code}`)).data,
  start: async (code: string) => (await api.post<ArenaRoom>(`/arena/rooms/${code}/start`)).data,
  answer: async (code: string, round: number, option: number) => (await api.post<ArenaRoom>(`/arena/rooms/${code}/answer`, { round, option })).data,
  leave: async (code: string) => (await api.post(`/arena/rooms/${code}/leave`)).data,
};
