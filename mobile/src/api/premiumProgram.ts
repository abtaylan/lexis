// src/api/premiumProgram.ts — web'deki premiumProgramApi'nin mobil karşılığı (kurum kodu + seviye/kota durumu).
import { api } from './client';

export interface PremiumProgramStatus {
  tier: 'bronze' | 'silver' | 'gold' | null;
  until: string | null;
  source: string | null;
  features: Record<string, { limit?: number | null; used?: number; period?: string; unlocked?: boolean; min_tier?: string }>;
  redemption: { status: string; org_name: string; tier: string; require_social: boolean } | null;
  claims: Record<string, { status: string; note?: string | null }>;
}

export const premiumProgramApi = {
  me: async (): Promise<PremiumProgramStatus> => (await api.get<PremiumProgramStatus>('/premium-program/me')).data,
  redeem: async (code: string) =>
    (await api.post<{ status: string; org_name: string; tier: string; require_social: boolean }>('/premium-program/redeem', { code })).data,
};
