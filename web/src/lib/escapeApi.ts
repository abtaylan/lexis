// lib/escapeApi.ts — Kaçış Odası API. Mobil: mobile/src/api/escape.ts
import { api } from '@/lib/api';

export type EscapeLevel = 'beginner' | 'intermediate' | 'advanced';
export interface EscapeMatchLock { type: 'match'; pool: string[]; words: { w: string; owner: string; pick: string | null; fixed: boolean }[] }
export interface EscapeLettersLock { type: 'letters'; clue: string; length: number; slots: string[]; tiles: { id: number; ch: string }[] }
export interface EscapeRoom {
  code: string; status: 'lobby' | 'play' | 'done'; won: boolean | null; learn: string; native: string; lock_no: number; lock_count: number;
  lock: EscapeMatchLock | EscapeLettersLock | null; event: { n: number; kind: 'opened' | 'wrong' } | null; seconds_left: number | null;
  players: { pid: string; name: string; left: boolean }[];
  me: { pid: string; host: boolean };
}
export interface EscapeAct { lock: number; action: 'pick' | 'place' | 'undo' | 'hint'; item?: number; meaning?: string }

export const escapeApi = {
  create: async (b: { level: EscapeLevel }) => (await api.post<EscapeRoom>('/escape/rooms', b)).data,
  join: async (code: string) => (await api.post<EscapeRoom>('/escape/join', { code })).data,
  get: async (code: string) => (await api.get<EscapeRoom>(`/escape/rooms/${code}`)).data,
  start: async (code: string) => (await api.post<EscapeRoom>(`/escape/rooms/${code}/start`)).data,
  act: async (code: string, b: EscapeAct) => (await api.post<EscapeRoom>(`/escape/rooms/${code}/act`, b)).data,
  leave: async (code: string) => (await api.post(`/escape/rooms/${code}/leave`)).data,
};
