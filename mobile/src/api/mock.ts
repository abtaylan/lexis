// src/api/mock.ts — YDS / YÖKDİL deneme sınavı API istemcisi (web/src/lib/api.ts'teki mockApi ile aynı uçlar).
import { api } from './client';

export interface MockQuestion {
  id: string; position: number; category: string; passage: string | null; group_key: string | null;
  question_text: string; options: { id: string; text: string }[];
}
export interface MockSessionPayload {
  session_id: string; exam_type: string; field: string | null; kind: 'short' | 'full' | 'live'; mock_no: number | null;
  started_at: string; ends_at: string; server_now: string; questions: MockQuestion[];
}
export interface MockCatalog {
  total: number; is_premium: boolean;
  blueprint: Record<string, { category: string; count: number; help: string }[]>;
  groups: { exam_type: 'yds' | 'yokdil'; field: string | null; ready_count: number;
    mocks: { mock_no: number; ready: boolean; best_short: number | null; best_full: number | null }[] }[];
}
export interface MockResult {
  session_id: string; score: number; correct: number; total: number; elapsed_sec?: number; review_locked?: boolean;
  by_category?: Record<string, { correct: number; total: number }>;
  review?: (MockQuestion & { correct_option: string; selected: string | null; is_correct: boolean; explanation: string | null })[];
  rank?: number; participants?: number; percentile?: number;
}
export interface MockAnalysis {
  mock_count: number; avg_full_score: number | null; estimated_score: number | null; estimated_level: string | null; best_score: number | null;
  trend: { at: string; score: number }[];
  categories: { category: string; correct: number; total: number; pct: number }[];
  weakest_categories: { category: string; correct: number; total: number; pct: number }[];
  practice_by_type: { exam_type: string; correct: number; total: number; pct: number }[];
  weak_topics: { topic_tag: string; correct: number; total: number; pct: number }[];
}

export const mockApi = {
  catalog: async (lang = 'en'): Promise<MockCatalog> => (await api.get<MockCatalog>('/mock/catalog', { params: { lang } })).data,
  start: async (body: { exam_type: string; lang?: string; field?: string | null; mock_no: number; kind: 'short' | 'full' }): Promise<MockSessionPayload> =>
    (await api.post<MockSessionPayload>('/mock/start', body)).data,
  finish: async (id: string, answers: Record<string, string | null>): Promise<MockResult> =>
    (await api.post<MockResult>(`/mock/sessions/${id}/finish`, { answers })).data,
  analysis: async (): Promise<MockAnalysis> => (await api.get<MockAnalysis>('/mock/analysis')).data,
};
