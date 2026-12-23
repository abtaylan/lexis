// src/lib/offline/localWords.ts — kelime listesi çevrimdışı yedeği. "Kelimelerim ve tekrar" paketi tüm
// listeyi 'words_all' anahtarıyla saklar; /words aramaları ve /words/due/today bundan türetilir
// (böylece arama/filtre/sayfa kombinasyonlarının hepsi önbelleğe girmek zorunda kalmaz).
import { cacheRead } from './cache';

export const WORDS_ALL_KEY = 'words_all_v1';
type W = { word?: string; meaning?: string; meaning_native?: string; meaning_target?: string; status?: string; list_type?: string; next_review_at?: string };

async function all(): Promise<W[] | null> {
  const hit = await cacheRead<W[]>(WORDS_ALL_KEY);
  return hit ? hit.data : null;
}

export async function localWordsList(params: Record<string, unknown> | undefined): Promise<unknown | null> {
  const list = await all();
  if (!list) return null;
  const page = Number(params?.page ?? 1) || 1;
  const size = Number(params?.page_size ?? 20) || 20;
  const q = typeof params?.search === 'string' ? (params.search as string).trim().toLowerCase() : '';
  const status = typeof params?.status === 'string' ? (params.status as string) : '';
  const lt = typeof params?.list_type === 'string' ? (params.list_type as string) : '';
  let f = list;
  if (status) f = f.filter((w) => w.status === status);
  if (lt) f = f.filter((w) => w.list_type === lt);
  if (q) f = f.filter((w) => [w.word, w.meaning, w.meaning_native, w.meaning_target].some((v) => (v ?? '').toLowerCase().includes(q)));
  const start = (page - 1) * size;
  return { items: f.slice(start, start + size), total: f.length, page, page_size: size };
}

export async function localWordsDue(): Promise<unknown | null> {
  const list = await all();
  if (!list) return null;
  const now = Date.now();
  const items = list.filter((w) => w.status !== 'archived' && w.status !== 'learned'
    && (!w.next_review_at || new Date(w.next_review_at).getTime() <= now));
  return { items };
}
