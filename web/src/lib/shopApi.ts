// lib/shopApi.ts — Lexo'nun Dükkânı API. Mobil: mobile/src/api/shop.ts
import { api } from '@/lib/api';

export interface ShopState {
  learn: string; finished: boolean; coins: number; sales: number; level: number; next_level: number | null;
  served: number; total: number; correct: number; bonus: number; streak: number;
  shelf: { word: string; meaning: string; stars: number }[]; shelf_count: number;
  decor: { id: string; price: number; emoji: string; owned: boolean }[];
  customer: { n: number; type: 'new' | 'order'; prompt: string; options: string[] } | null;
  last: { ok: boolean; type: 'new' | 'order'; word: string; meaning: string; coins: number } | null;
}

export const shopApi = {
  get: async () => (await api.get<ShopState>('/shop')).data,
  answer: async (n: number, choice: number) => (await api.post<ShopState>('/shop/answer', { n, choice })).data,
  buy: async (item: string) => (await api.post<ShopState>('/shop/buy', { item })).data,
};
