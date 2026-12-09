// lib/wordLabApi.ts — "Kelime Atölyesi" (9 Aralık 2026). Backend: backend/app/api/routes/word_lab.py (/word-lab). Mobil: mobile/src/api/wordLab.ts.
import { api } from './api';

export interface TeachNext { available: boolean; word_id?: string; word?: string; word_type?: string | null }
export interface TeachResult { verdict: 'great' | 'close' | 'miss'; score: number; word: string; meaning: string; example?: string | null }
export interface MapNode { id: string; word: string; meaning: string }
export interface MapEdge { a: string; b: string; kind: 'spelling' | 'meaning'; strength: number }
export interface ConfusionMap { nodes: MapNode[]; edges: MapEdge[]; total_weak: number }
export interface GhostRound { word_id: string; word: string; options: string[]; answer: string; ghost: { correct: boolean; time_ms: number; real: boolean } }
export interface GhostDuel { available: boolean; need?: number; rounds?: GhostRound[] }
export interface RadioItem { id: string; word: string; meaning: string; example?: string | null }
export interface WeeklyRadio { available: boolean; lang: string; items: RadioItem[] }
export interface MistakeCard { available: boolean; lang?: string; word?: string; meaning?: string; example?: string | null; wrong_count?: number }

export const wordLabApi = {
  teachNext: async (exclude?: string) => (await api.get<TeachNext>('/word-lab/teach-lexo/next', { params: { exclude } })).data,
  teachCheck: async (word_id: string, answer: string) => (await api.post<TeachResult>('/word-lab/teach-lexo/check', { word_id, answer })).data,
  confusionMap: async () => (await api.get<ConfusionMap>('/word-lab/confusion-map')).data,
  ghostStart: async (count = 8) => (await api.get<GhostDuel>('/word-lab/ghost-duel/start', { params: { count } })).data,
  weeklyRadio: async () => (await api.get<WeeklyRadio>('/word-lab/weekly-radio')).data,
  mistakeCard: async () => (await api.get<MistakeCard>('/word-lab/mistake-card')).data,
};
