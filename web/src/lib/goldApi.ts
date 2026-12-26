// lib/goldApi.ts — Altın Avı API. Mobil: mobile/src/api/gold.ts
import { api } from '@/lib/api';

export type GoldLevel = 'beginner' | 'intermediate' | 'advanced';
export interface GoldPlayer { pid: string; name: string; bot: boolean; left: boolean; gold: number; shield: boolean; right: number }
export interface GoldEvent { type: string; by: string; target: string | null; amount: number }
export interface GoldRoom {
  code: string; status: 'lobby' | 'play' | 'done'; seconds_left: number | null; players: GoldPlayer[]; log: GoldEvent[]; winner: string | null;
  me: {
    pid: string; host: boolean; phase: 'question' | 'chest' | 'steal';
    last: { type: string; amount: number; target: string | null; answer?: string; prompt?: string } | null;
    question: { id: number; prompt: string; options: string[] } | null;
  };
}

export const goldApi = {
  create: async (b: { level: GoldLevel; bots: number }) => (await api.post<GoldRoom>('/gold/rooms', b)).data,
  join: async (code: string) => (await api.post<GoldRoom>('/gold/join', { code })).data,
  get: async (code: string) => (await api.get<GoldRoom>(`/gold/rooms/${code}`)).data,
  start: async (code: string) => (await api.post<GoldRoom>(`/gold/rooms/${code}/start`)).data,
  answer: async (code: string, qid: number, choice: number) => (await api.post<GoldRoom>(`/gold/rooms/${code}/answer`, { qid, choice })).data,
  open: async (code: string) => (await api.post<GoldRoom>(`/gold/rooms/${code}/open`)).data,
  steal: async (code: string, target: string) => (await api.post<GoldRoom>(`/gold/rooms/${code}/steal`, { target })).data,
  leave: async (code: string) => (await api.post(`/gold/rooms/${code}/leave`)).data,
};
