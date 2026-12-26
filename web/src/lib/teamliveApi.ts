// lib/teamliveApi.ts — Takım Canlı API. Mobil: mobile/src/api/teamlive.ts
import { api } from '@/lib/api';

export type TeamLiveLevel = 'beginner' | 'intermediate' | 'advanced';
export interface TeamLivePlayer { pid: string; name: string; bot: boolean; left: boolean; team: number | null; teacher: boolean | null; right: number; wrong: number }
export interface TeamLiveTeam { id: number; chain: number; best: number; mistake: { by: string; prompt: string; answer: string } | null }
export interface TeamLiveRoom {
  code: string; status: 'lobby' | 'play' | 'done'; target: number; seconds_left: number | null; team_count: number; bots: number;
  players: TeamLivePlayer[]; teams: TeamLiveTeam[]; winner: number | null;
  me: { pid: string; host: boolean; team: number | null; teacher: boolean; question: { qn: number; prompt: string; options: string[] } | null };
}

export const teamliveApi = {
  create: async (b: { level: TeamLiveLevel; bots: number; teams: number; teacher: boolean }) => (await api.post<TeamLiveRoom>('/teamlive/rooms', b)).data,
  join: async (code: string) => (await api.post<TeamLiveRoom>('/teamlive/join', { code })).data,
  get: async (code: string) => (await api.get<TeamLiveRoom>(`/teamlive/rooms/${code}`)).data,
  start: async (code: string) => (await api.post<TeamLiveRoom>(`/teamlive/rooms/${code}/start`)).data,
  answer: async (code: string, qn: number, choice: number) => (await api.post<TeamLiveRoom>(`/teamlive/rooms/${code}/answer`, { qn, choice })).data,
  leave: async (code: string) => (await api.post(`/teamlive/rooms/${code}/leave`)).data,
};
