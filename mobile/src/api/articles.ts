// src/api/articles.ts — Haftalık Makale (web: lib/api.ts articlesApi karşılığı). Backend: app/api/routes/articles.py.
import { api } from '@/api/client';
import type { ArticleData, ArticleListItem } from '@/constants/weeklyArticle';

export const articlesApi = {
  current: async (level?: string): Promise<ArticleData> => (await api.get('/articles/current', { params: level ? { level } : {} })).data,
  get: async (slug: string, level?: string): Promise<ArticleData> => (await api.get(`/articles/${slug}`, { params: level ? { level } : {} })).data,
  archive: async (params: { q?: string; date_from?: string; date_to?: string; topic?: string }) =>
    (await api.get('/articles', { params })).data as { items: ArticleListItem[]; total: number; my_level: string },
  complete: async (slug: string, level: string, quiz_score: number | null) =>
    (await api.post(`/articles/${slug}/complete`, { level, quiz_score })).data as { xp_gained: number; already: boolean },
  addWords: async (slug: string) => (await api.post(`/articles/${slug}/words`)).data as { added: string[]; skipped: string[] },
};
