// lib/lavaApi.ts — Lav Kaçışı API. Mobil: mobile/src/api/lava.ts
import { api } from '@/lib/api';

export type LavaLevel = 'beginner' | 'intermediate' | 'advanced';
export interface LavaPlayer { pid: string; name: string; bot: boolean; left: boolean; right: number; wrong: number }
export interface LavaRoom {
  code: string; status: 'lobby' | 'play' | 'done'; bots: number; won: boolean | null; height: number; lava: number; goal: number; seconds_left: number | null;
  players: LavaPlayer[];
  me: { pid: string; host: boolean; last: { qn: number; ok: boolean; prompt: string; answer: string } | null; question: { qn: number; prompt: string; options: string[] } | null };
}

export const lavaApi = {
  create: async (b: { level: LavaLevel; bots: number }) => (await api.post<LavaRoom>('/lava/rooms', b)).data,
  join: async (code: string) => (await api.post<LavaRoom>('/lava/join', { code })).data,
  get: async (code: string) => (await api.get<LavaRoom>(`/lava/rooms/${code}`)).data,
  start: async (code: string) => (await api.post<LavaRoom>(`/lava/rooms/${code}/start`)).data,
  answer: async (code: string, qn: number, choice: number) => (await api.post<LavaRoom>(`/lava/rooms/${code}/answer`, { qn, choice })).data,
  leave: async (code: string) => (await api.post(`/lava/rooms/${code}/leave`)).data,
};
