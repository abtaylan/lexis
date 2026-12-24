// lib/wordSetsApi.ts — "Kelime Setlerim" (24 Aralık 2026). Backend: backend/app/api/routes/word_sets.py (/word-sets). Mobil: mobile/src/api/wordSets.ts.
import { api } from './api';

export interface WSSet { id: string; name: string; source_lang: string; target_lang: string; plan_id: string | null; share_code: string | null; count: number; known: number }
export interface WSPlan { id: string; name: string; set_count: number; count: number; known: number }
export interface WSLimits { sets: number | null; cards: number | null; plans: number | null }
export interface WSList { sets: WSSet[]; plans: WSPlan[]; tier: string | null; limits: WSLimits; used: { sets: number; cards: number; plans: number }; can_share: boolean }
export interface WSItem { id: string; term: string; meaning: string; example: string | null; word_type: string | null; position: number; box: number; correct: number; wrong: number }
export interface WSDetail { id: string; name: string; source_lang: string; target_lang: string; plan: { id: string; name: string } | null; share_code: string | null; items: WSItem[]; known: number }
export interface WSItemIn { term: string; meaning: string; example?: string | null; word_type?: string | null }

export const wordSetsApi = {
  list: async () => (await api.get<WSList>('/word-sets')).data,
  get: async (id: string) => (await api.get<WSDetail>(`/word-sets/${id}`)).data,
  create: async (b: { name: string; source_lang: string; target_lang: string; plan_id?: string | null; items?: WSItemIn[] }) => (await api.post<WSSet>('/word-sets', b)).data,
  patch: async (id: string, b: { name?: string; plan_id?: string | null; clear_plan?: boolean }) => (await api.patch(`/word-sets/${id}`, b)).data,
  remove: async (id: string) => (await api.delete(`/word-sets/${id}`)).data,
  addItems: async (id: string, items: WSItemIn[]) => (await api.post<{ added: number }>(`/word-sets/${id}/items`, { items })).data,
  patchItem: async (itemId: string, b: Partial<WSItemIn>) => (await api.patch(`/word-sets/items/${itemId}`, b)).data,
  removeItem: async (itemId: string) => (await api.delete(`/word-sets/items/${itemId}`)).data,
  progress: async (id: string, results: { item_id: string; correct: boolean }[]) => (await api.post(`/word-sets/${id}/progress`, { results })).data,
  split: async (id: string, size: number) => (await api.post<{ plan: { id: string; name: string }; sets: { id: string; name: string; count: number }[] }>(`/word-sets/${id}/split`, { size })).data,
  autofill: async (id: string) => (await api.post<{ filled: number; checked: number }>(`/word-sets/${id}/autofill`)).data,
  toWords: async (id: string) => (await api.post<{ added: number; skipped: number }>(`/word-sets/${id}/to-words`)).data,
  share: async (id: string) => (await api.post<{ share_code: string }>(`/word-sets/${id}/share`)).data,
  unshare: async (id: string) => (await api.delete(`/word-sets/${id}/share`)).data,
  sharedPreview: async (code: string) => (await api.get<{ name: string; source_lang: string; target_lang: string; count: number; sample: { term: string; meaning: string }[] }>(`/word-sets/shared/${encodeURIComponent(code)}`)).data,
  join: async (code: string) => (await api.post<{ id: string; name: string; count: number }>(`/word-sets/shared/${encodeURIComponent(code)}/join`)).data,
  createPlan: async (name: string) => (await api.post<{ id: string; name: string }>('/word-sets/plans', { name })).data,
  renamePlan: async (id: string, name: string) => (await api.patch(`/word-sets/plans/${id}`, { name })).data,
  removePlan: async (id: string) => (await api.delete(`/word-sets/plans/${id}`)).data,
};
