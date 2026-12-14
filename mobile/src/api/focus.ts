// src/api/focus.ts — Odak Odası (web lib/api.ts focusApi ile birebir). Backend: backend/app/api/routes/focus.py
import { api } from './client';

export type FocusSeat = { public_id: string; seat: number; nickname: string; state: 'focus' | 'break'; outfit?: unknown; is_me: boolean };
export type FocusRoomState = { room: { id: string; name: string; capacity: number }; count: number; seats: FocusSeat[]; heartbeat_interval?: number };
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

// Karakterim (14 Aralık 2026) — web characterApi ile birebir.
export const characterApi = {
  get: async () =>
    (await api.get('/character')).data as { config: Record<string, string>; total_xp: number; catalog: Record<string, Record<string, number>> },
  save: async (config: Record<string, string>) => (await api.put('/character', { config })).data as { config: Record<string, string> },
};

// Harf Çemberi (15 Aralık 2026) — web harfApi ile birebir.
export type HarfLetter = { letter: string; status: 'pending' | 'pass' | 'correct' | 'wrong'; word?: string };
export type HarfState = {
  id: string; status: 'active' | 'finished'; source: 'exam' | 'pool' | 'own'; exam: string | null; learning_lang: string;
  total_seconds: number; remaining_seconds: number; letters: HarfLetter[];
  current: { index: number; letter: string; meaning: string; definition: string; pos: string; length: number } | null;
  correct: number; wrong: number; passed: number; xp: number;
};
export type HarfOptions = { learning_lang: string; native_lang: string; supported: boolean; letters: number; seconds: number[]; exam_cards: number; exams: Record<string, number> };
export const harfApi = {
  options: async (): Promise<HarfOptions> => (await api.get('/harf/options')).data,
  start: async (source: 'exam' | 'pool' | 'own', exam: string | null, seconds: number): Promise<HarfState> =>
    (await api.post('/harf/start', { source, exam, seconds })).data,
  answer: async (id: string, guess: string): Promise<{ result: 'correct' | 'wrong' | 'timeout' | 'finished'; word?: string; state: HarfState }> =>
    (await api.post(`/harf/runs/${id}/answer`, { guess })).data,
  pass: async (id: string): Promise<{ state: HarfState }> => (await api.post(`/harf/runs/${id}/pass`)).data,
  goto: async (id: string, index: number): Promise<{ state: HarfState }> => (await api.post(`/harf/runs/${id}/goto`, { index })).data,
  finish: async (id: string): Promise<{ state: HarfState; reveal: { letter: string; word: string; meaning: string; status: string }[] }> =>
    (await api.post(`/harf/runs/${id}/finish`)).data,
};
