// src/api/readingLab.ts — Makale Çalışması (web: lib/api.ts readingLabApi karşılığı, 31 Aralık 2026). Backend: api/routes/reading_lab.py.
import { api } from './client';

export interface ReadingLabSession {
  id: string; session_date: string; title: string; source_kind: 'own' | 'lexis'; source_slug?: string | null; source_url?: string | null;
  article_text: string; data: Record<string, any>; steps_done: number[]; completed: boolean; updated_at: string;
}
export type ReadingLabInput = Pick<ReadingLabSession, 'title' | 'source_kind' | 'article_text' | 'data' | 'steps_done' | 'completed'> & { source_slug?: string | null; source_url?: string | null };
export type ReadingLabListItem = Pick<ReadingLabSession, 'id' | 'session_date' | 'title' | 'source_kind' | 'steps_done' | 'completed' | 'updated_at'>;
export type ReadingLabLibItem = {
  id: string; session_date: string; title: string; source_kind: 'own' | 'lexis'; source_url: string | null;
  completed: boolean; steps_done: number[]; missing: number[];
  set_ids: { vocab: string | null; colls: string | null; grammar: string | null };
  vocab: { term: string; meaning: string }[];
  colls: { term: string; meaning: string; example: string | null }[];
  grammar: { term: string; meaning: string }[];
  summary: string;
};
export type ReadingLabExport = {
  plan_id: string | null; empty: boolean; words_added: number;
  sets: { kind: 'vocab' | 'colls' | 'grammar'; id: string; name: string; count: number; added: number }[];
};

export const readingLabApi = {
  list: async () => (await api.get('/reading-lab/sessions')).data.sessions as ReadingLabListItem[],
  get: async (id: string) => (await api.get(`/reading-lab/sessions/${id}`)).data as ReadingLabSession,
  create: async (body: ReadingLabInput) => (await api.post('/reading-lab/sessions', body)).data as ReadingLabSession,
  update: async (id: string, body: ReadingLabInput) => (await api.put(`/reading-lab/sessions/${id}`, body)).data as ReadingLabSession,
  remove: async (id: string) => { await api.delete(`/reading-lab/sessions/${id}`); },
  library: async () => (await api.get('/reading-lab/library')).data.sessions as ReadingLabLibItem[],
  exportSession: async (id: string) => (await api.post(`/reading-lab/sessions/${id}/export`)).data as ReadingLabExport,
};
