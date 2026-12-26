// src/api/bluff.ts — Kandır Beni API. Web: web/src/lib/bluffApi.ts
import { api } from './client';

export interface BluffPlayer { pid: string; name: string; bot: boolean; score: number; fooled: number; correct: number; left: boolean; done: boolean }
export interface BluffOption { id: string; text: string; mine: boolean; truth?: boolean; authors?: string[]; voters?: string[] }
export interface BluffRoom {
  code: string; status: 'lobby' | 'write' | 'vote' | 'reveal' | 'done'; lang: string; round: number; total: number;
  seconds_left: number | null; word: string | null;
  me: { pid: string; host: boolean; fake: string | null; vote: string | null };
  players: BluffPlayer[]; options: BluffOption[];
}
export interface BluffCreate { rounds: number; level: 'beginner' | 'intermediate' | 'advanced'; style: 'meaning' | 'definition'; source: string; bots: number }

export const bluffApi = {
  create: async (b: BluffCreate) => (await api.post<BluffRoom>('/bluff/rooms', b)).data,
  join: async (code: string) => (await api.post<BluffRoom>('/bluff/join', { code })).data,
  get: async (code: string) => (await api.get<BluffRoom>(`/bluff/rooms/${code}`)).data,
  start: async (code: string) => (await api.post<BluffRoom>(`/bluff/rooms/${code}/start`)).data,
  fake: async (code: string, text: string) => (await api.post<BluffRoom>(`/bluff/rooms/${code}/fake`, { text })).data,
  vote: async (code: string, optionId: string) => (await api.post<BluffRoom>(`/bluff/rooms/${code}/vote`, { option_id: optionId })).data,
  next: async (code: string) => (await api.post<BluffRoom>(`/bluff/rooms/${code}/next`)).data,
  leave: async (code: string) => (await api.post(`/bluff/rooms/${code}/leave`)).data,
  report: async (code: string, optionId: string) => (await api.post(`/bluff/rooms/${code}/report`, { option_id: optionId })).data,
};
