// lib/babelApi.ts — Babil Düellosu API. Mobil: mobile/src/api/babel.ts
import { api } from '@/lib/api';

export type BabelLevel = 'beginner' | 'intermediate' | 'advanced';
export interface BabelPlayer { pid: string; name: string; lang: string; bot: boolean; score: number; correct: number; left: boolean }
export interface BabelRoom {
  code: string; status: 'lobby' | 'question' | 'reveal' | 'done'; round: number; total: number; seconds_left: number | null;
  prompt: string | null; hint: string | null; answers: Record<string, string>; solved: string[]; winner: string | null;
  me: { pid: string; host: boolean; lang: string }; players: BabelPlayer[]; correct?: boolean;
}

export const babelApi = {
  create: async (b: { level: BabelLevel; bot: boolean }) => (await api.post<BabelRoom>('/babel/rooms', b)).data,
  join: async (code: string) => (await api.post<BabelRoom>('/babel/join', { code })).data,
  get: async (code: string) => (await api.get<BabelRoom>(`/babel/rooms/${code}`)).data,
  start: async (code: string) => (await api.post<BabelRoom>(`/babel/rooms/${code}/start`)).data,
  answer: async (code: string, round: number, text: string) => (await api.post<BabelRoom>(`/babel/rooms/${code}/answer`, { round, text })).data,
  leave: async (code: string) => (await api.post(`/babel/rooms/${code}/leave`)).data,
  league: async () => (await api.get<{ rows: { lang: string; wins: number }[] }>('/babel/league')).data,
};
