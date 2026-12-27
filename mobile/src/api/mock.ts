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
/* Analiz tipi web ile aynı */
export interface ExamResultAnalysis {
  headline: string;
  level: { scale: string; label: string; score: number; detail: string };
  overall: { correct: number; total: number; unanswered: number; pct: number };
  sections: { category: string; label: string; correct: number; total: number; unanswered: number; pct: number; status: 'strong' | 'ok' | 'weak'; lost: number; potential_gain_pts: number }[];
  skills: { tag: string; correct: number; total: number; pct: number; tip: string | null }[];
  strengths: string[]; weaknesses: string[];
  priorities: { category: string; label: string; pct: number; lost: number; potential_gain_pts: number; why: string; tips: string[] }[];
  time: { elapsed_sec: number; limit_sec: number; pace_sec: number; notes: string[] };
  behavior: string[]; plan: string[];
}
export interface MockResult {
  analysis?: ExamResultAnalysis;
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
  overview: {
    total_questions: number; mock_questions: number; practice_questions: number; study_seconds: number; active_days: number; streak: number;
    heatmap: { date: string; count: number }[]; weekly: { week: string; questions: number }[]; avg_sec_per_question: number | null;
    first_score: number | null; latest_score: number | null; improvement: number | null; best_rank: number | null;
    types: { exam_type: string; field: string | null; count: number; avg: number; best: number; last: number; change: number | null }[];
    next_level: { level: string; points: number; need: number } | null;
  };
  exams: { id: string; exam_type: string; field: string | null; kind: string; mock_no: number | null; live: boolean; score: number; correct: number; total: number;
    elapsed_sec: number | null; at: string; by_category: Record<string, { correct: number; total: number }>; rank?: number; participants?: number; percentile?: number }[];
  category_trends: Record<string, { at: string; pct: number }[]>;
  topic_trends: { topic_tag: string; total: number; pct: number; series: { week: string; pct: number; n: number }[] }[];
  practice_series: { at: string; exam_type: string; mode: string; total: number; pct: number }[];
}

export const mockApi = {
  catalog: async (lang = 'en'): Promise<MockCatalog> => (await api.get<MockCatalog>('/mock/catalog', { params: { lang } })).data,
  start: async (body: { exam_type: string; lang?: string; field?: string | null; mock_no: number; kind: 'short' | 'full' }): Promise<MockSessionPayload> =>
    (await api.post<MockSessionPayload>('/mock/start', body)).data,
  finish: async (id: string, answers: Record<string, string | null>): Promise<MockResult> =>
    (await api.post<MockResult>(`/mock/sessions/${id}/finish`, { answers })).data,
  daily: async (lang = 'en'): Promise<{ done_today: boolean; today_score: number | null; wrong_pool: number; next_short_mock: number | null }> => (await api.get('/mock/daily', { params: { lang } })).data,
  categoryStart: async (category: string, exam_type = 'yds', lang = 'en'): Promise<MockSessionPayload> => (await api.post<MockSessionPayload>('/mock/category/start', { category, exam_type, lang })).data,
  dailyStart: async (lang = 'en'): Promise<MockSessionPayload> => (await api.post<MockSessionPayload>('/mock/daily/start', null, { params: { lang } })).data,
  analysis: async (): Promise<MockAnalysis> => (await api.get<MockAnalysis>('/mock/analysis')).data,
};

export interface LiveExam {
  id: string; exam_type: 'yds' | 'yokdil'; field: string | null; title: string; year: number; season: number;
  status: 'polling' | 'scheduled' | 'live' | 'finished' | 'cancelled';
  starts_at: string | null; duration_min: number; join_window_min: number; poll_closes_at: string | null; join_deadline: string | null;
  options: { id: string; starts_at: string; votes: number }[]; my_vote: string | null; total_votes: number;
  my_session: { id: string; status: string; score: number | null } | null;
  can_join: boolean; ready: boolean; server_now: string;
  my_tier?: 'bronze' | 'silver' | 'gold' | null; my_question_count?: number | null;
}
export interface LiveLeaderboard {
  participants: number; my_rank: number | null; avg_score: number | null;
  top: { rank: number; score: number; correct: number; elapsed_sec: number; me: boolean }[];
}
export const liveApi = {
  list: async (): Promise<{ exams: LiveExam[]; server_now: string; my_tier?: 'bronze' | 'silver' | 'gold' | null }> => (await api.get('/live/exams')).data,
  vote: async (id: string, optionId: string): Promise<LiveExam> => (await api.post<LiveExam>(`/live/exams/${id}/vote`, { option_id: optionId })).data,
  join: async (id: string): Promise<MockSessionPayload> => (await api.post<MockSessionPayload>(`/live/exams/${id}/join`)).data,
  leaderboard: async (id: string): Promise<LiveLeaderboard> => (await api.get<LiveLeaderboard>(`/live/exams/${id}/leaderboard`)).data,
};

// Hata Atölyesi (16 Aralık 2026) — web: lib/api.ts workshopApi ile aynı.
export interface WorkshopItem {
  id: string; exam_type: 'yds' | 'yokdil'; lang: string; field: string | null; category: string; mock_no: number | null; position: number | null;
  question_text: string; wrong_count: number; attempts: number; status: 'pending' | 'fixed' | 'clean'; last_at: string;
}
export interface WorkshopSummary {
  pending: number; fixed: number; fix_rate: number; streak_days: number;
  categories: { category: string; pending: number; fixed: number }[]; suggest_category: string | null;
}
export interface WorkshopDetail extends WorkshopItem {
  passage: string | null; options: Record<string, string>; correct_option: string; explanation: string | null; topic_tag: string | null;
  pattern: string | null; history: { at: string; selected: string | null; is_correct: boolean; source: string }[]; can_add_words: boolean;
}
export const workshopApi = {
  summary: async (lang = 'en'): Promise<WorkshopSummary> => (await api.get('/mock/workshop/summary', { params: { lang } })).data,
  list: async (p: { lang?: string; status?: string; category?: string | null; exam_type?: string | null; limit?: number; offset?: number }): Promise<{ total: number; items: WorkshopItem[] }> =>
    (await api.get('/mock/workshop/list', { params: Object.fromEntries(Object.entries(p).filter(([, v]) => v != null && v !== '')) })).data,
  detail: async (id: string): Promise<WorkshopDetail> => (await api.get(`/mock/workshop/question/${id}`)).data,
  start: async (body: { lang?: string; status?: string; category?: string | null; exam_type?: string | null; question_ids?: string[]; similar_to?: string; count?: number }): Promise<MockSessionPayload> =>
    (await api.post<MockSessionPayload>('/mock/workshop/start', body)).data,
};

export interface CertSection { key: 'reading' | 'listening' | 'writing'; label: string; minutes: number; count: number; tts?: boolean; writing_tasks?: number }
export interface CertQuestion {
  id: string; position: number; category: string; passage: string | null; group_key: string | null; question_text: string;
  options: { id: string; text: string }[] | { min_words?: number; minutes?: number };
}
export interface CertSessionPayload {
  session_id: string; exam: string; mock_no: number; started_at: string; ends_at: string; server_now: string;
  sections: CertSection[]; tts_lang: string; questions: CertQuestion[];
}
export interface CertCatalog {
  is_premium: boolean;
  exams: { exam: string; name: string; lang: string; sections: CertSection[]; total_items: number; scored_items: number; total_minutes: number; ready_count: number;
    mocks: { mock_no: number; ready: boolean; best: number | null; locked: boolean }[] }[];
}
export interface CertResult {
  session_id: string; exam: string; mock_no: number; score: number; correct: number; total: number; elapsed_sec: number;
  by_category: Record<string, { correct: number; total: number }>;
  review: { id: string; position: number; category: string; passage: string | null; question_text: string; options: { id: string; text: string }[];
    correct_option: string; selected: string | null; is_correct: boolean; explanation: string | null; topic_tag: string | null }[];
  writing: { id: string; position: number; prompt: string; data: string | null; text: string; word_count: number; min_words: number | null; minutes: number | null; rubric: string[]; model_answer: string | null }[];
  analysis?: ExamResultAnalysis;
}
export const certMockApi = {
  catalog: async (): Promise<CertCatalog> => (await api.get<CertCatalog>('/cert-mock/catalog')).data,
  start: async (body: { exam: string; mock_no: number }): Promise<CertSessionPayload> => (await api.post<CertSessionPayload>('/cert-mock/start', body)).data,
  finish: async (sessionId: string, answers: Record<string, string | null>): Promise<CertResult> =>
    (await api.post<CertResult>(`/cert-mock/sessions/${sessionId}/finish`, { answers })).data,
  result: async (sessionId: string): Promise<CertResult> => (await api.get<CertResult>(`/cert-mock/sessions/${sessionId}/result`)).data,
};
