// src/api/focus.ts — Odak Odası (web lib/api.ts focusApi ile birebir). Backend: backend/app/api/routes/focus.py
import { api } from './client';

export type FocusSeat = { public_id: string; seat: number; nickname: string; state: 'focus' | 'break'; outfit?: unknown; is_me: boolean };
export type FocusRoomState = { room: { id: string; name: string }; count: number; seats: FocusSeat[]; heartbeat_interval?: number };
export type FocusJoin = FocusRoomState & { session_id: string; started_at: string; planned_min: number; heartbeat_interval: number };

export const focusApi = {
  join: async (planned_min: number, capacity = 12): Promise<FocusJoin> => (await api.post('/focus/rooms/join', { planned_min, capacity })).data,
  room: async (roomId: string, sessionId: string): Promise<FocusRoomState> =>
    (await api.get(`/focus/rooms/${roomId}`, { params: { session_id: sessionId } })).data,
  heartbeat: async (sid: string) => (await api.post(`/focus/sessions/${sid}/heartbeat`)).data,
  setState: async (sid: string, state: 'focus' | 'break') => (await api.post(`/focus/sessions/${sid}/state`, { state })).data,
  leave: async (sid: string) => (await api.post(`/focus/sessions/${sid}/leave`)).data,
  complete: async (sid: string): Promise<{ ok: boolean; xp_awarded: number; rewarded?: boolean; already?: boolean }> =>
    (await api.post(`/focus/sessions/${sid}/complete`)).data,
  statsToday: async (): Promise<{ focused_today: number; online_now: number }> => (await api.get('/focus/stats/today')).data,
  report: async (public_id: string) => (await api.post('/focus/report', { public_id })).data,
  block: async (public_id: string) => (await api.post('/focus/block', { public_id })).data,
};
