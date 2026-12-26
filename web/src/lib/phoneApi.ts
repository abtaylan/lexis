// lib/phoneApi.ts — Bozuk Telefon API. Mobil: mobile/src/api/phone.ts
import { api } from '@/lib/api';

export type PhoneLevel = 'beginner' | 'intermediate' | 'advanced';
export interface PhonePlayer { pid: string; name: string; bot: boolean; left: boolean }
export interface PhoneHop { pid: string; lang: string; text: string; sim: number; skipped: boolean }
export interface PhoneRoom {
  code: string; status: 'lobby' | 'turn' | 'done'; a: string; b: string; step: number; total: number; seconds_left: number | null;
  turn: string | null; read: string | null; read_lang: string | null; write_lang: string | null; original: string | null;
  chain: PhoneHop[]; results: { scores: Record<string, number>; keeper: string | null; breaker: string | null; final: number } | null;
  me: { pid: string; host: boolean }; players: PhonePlayer[];
}

export const phoneApi = {
  create: async (b: { level: PhoneLevel; bots: number }) => (await api.post<PhoneRoom>('/phone/rooms', b)).data,
  join: async (code: string) => (await api.post<PhoneRoom>('/phone/join', { code })).data,
  get: async (code: string) => (await api.get<PhoneRoom>(`/phone/rooms/${code}`)).data,
  start: async (code: string) => (await api.post<PhoneRoom>(`/phone/rooms/${code}/start`)).data,
  send: async (code: string, step: number, text: string) => (await api.post<PhoneRoom>(`/phone/rooms/${code}/send`, { step, text })).data,
  leave: async (code: string) => (await api.post(`/phone/rooms/${code}/leave`)).data,
};
