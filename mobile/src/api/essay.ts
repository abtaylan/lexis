// src/api/essay.ts — Yazma Atölyesi (Essay Dersleri) API istemcisi. Bkz. backend/app/api/routes/essay.py.
import { api } from './client';
import type { EssayBlockContent, EssayDraft, EssayLessonDetail, EssayLessonSummary, EssayPhrase, EssayTemplate, EssayTracksResponse } from '@/lib/essayTypes';

export const essayApi = {
  tracks: async () => (await api.get<EssayTracksResponse>('/essay/tracks')).data,
  lessons: async (track?: string) => (await api.get<EssayLessonSummary[]>('/essay/lessons', { params: track ? { track } : undefined })).data,
  lesson: async (slug: string) => (await api.get<EssayLessonDetail>(`/essay/lessons/${slug}`)).data,
  templates: async () => (await api.get<EssayTemplate[]>('/essay/templates')).data,
  phrases: async () => (await api.get<EssayPhrase[]>('/essay/phrases')).data,
  drafts: async () => (await api.get<EssayDraft[]>('/essay/drafts')).data,
  draft: async (id: string) => (await api.get<EssayDraft>(`/essay/drafts/${id}`)).data,
  createDraft: async (body: { template_slug?: string | null; title: string; blocks_content: EssayBlockContent[] }) =>
    (await api.post<EssayDraft>('/essay/drafts', body)).data,
  updateDraft: async (id: string, body: { title?: string; blocks_content?: EssayBlockContent[] }) =>
    (await api.put<EssayDraft>(`/essay/drafts/${id}`, body)).data,
  deleteDraft: async (id: string) => {
    await api.delete(`/essay/drafts/${id}`);
  },
  progress: async (lesson_slug: string, step: number, completed: boolean) => {
    await api.post('/essay/progress', { lesson_slug, step, completed });
  },
};
