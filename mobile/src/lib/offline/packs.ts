// src/lib/offline/packs.ts — "Çevrimdışı içerik" indirme paketleri (23 Aralık 2026).
// Her paket, ekranların kullandığı GET uç noktalarını (aynı parametrelerle) çağırır; axios katmanı yanıtları
// zaten önbelleğe yazdığı için ekstra bir şey saklamaya gerek yoktur. Ziyaret edilen her ekran da
// çevrimiçiyken kendiliğinden önbelleğe girer; paketler bunu "önceden ısıtma" olarak yapar.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { api } from '@/api/client';
import { cacheWrite, cacheClearAll, cacheSizeBytes, cacheEntryCount } from './cache';
import { WORDS_ALL_KEY } from './localWords';
import { downloadAudio, clearAudio } from './media';
import { isOnline } from './network';

export type PackId = 'words' | 'games' | 'exams' | 'reading' | 'progress' | 'songs';
export const PACK_IDS: PackId[] = ['words', 'games', 'exams', 'reading', 'progress', 'songs'];
const META_KEY = 'lexis_offline_meta_v1';
type Meta = Partial<Record<PackId, number>>;

export async function getMeta(): Promise<Meta> {
  try { return JSON.parse((await AsyncStorage.getItem(META_KEY)) ?? '{}') as Meta; } catch { return {}; }
}
async function setMeta(id: PackId) {
  const m = await getMeta();
  m[id] = Date.now();
  try { await AsyncStorage.setItem(META_KEY, JSON.stringify(m)); } catch { /* yoksay */ }
}

type Progress = (done: number, total: number) => void;
type Job = () => Promise<unknown>;

const get = (url: string, params?: Record<string, unknown>) => api.get(url, { params, timeout: 30000 }).then((r) => r.data);
const soft = async <T,>(p: Promise<T>): Promise<T | null> => { try { return await p; } catch { return null; } };

async function runJobs(jobs: Job[], onProgress?: Progress, concurrency = 4): Promise<number> {
  let i = 0, done = 0, failed = 0;
  const total = jobs.length;
  const worker = async () => {
    while (i < jobs.length) {
      const my = i++;
      try { await jobs[my](); } catch { failed++; }
      done++;
      onProgress?.(done, total);
    }
  };
  await Promise.all(Array.from({ length: Math.min(concurrency, Math.max(1, total)) }, worker));
  return failed;
}

const arr = (x: unknown): Record<string, unknown>[] => (Array.isArray(x) ? (x as Record<string, unknown>[]) : []);

async function buildWords(): Promise<Job[]> {
  const jobs: Job[] = [];
  jobs.push(async () => {
    // Tüm kelime listesi (arama/filtre/sayfa için yerel yedek) — 100'lük sayfalarla.
    const items: unknown[] = [];
    let page = 1, pages = 1;
    do {
      const d = (await get('/words', { page, page_size: 100 })) as { items?: unknown[]; total?: number; page_size?: number };
      items.push(...(d.items ?? []));
      pages = Math.min(80, Math.ceil((d.total ?? 0) / (d.page_size ?? 100)) || 1);
      page++;
    } while (page <= pages);
    await cacheWrite(WORDS_ALL_KEY, items);
  });
  for (const p of [undefined, 'learning', 'learned']) jobs.push(() => get('/words', { page: 1, page_size: 1, status: p }));
  jobs.push(() => get('/words', { page: 1, page_size: 10 }));
  jobs.push(() => get('/words/due/today'));
  for (const u of ['/study-program/current', '/study-program/weekly-quiz', '/study-program/weekly-bulk-practice', '/study-program/monthly-tactic-exam']) jobs.push(() => soft(get(u)));
  jobs.push(() => soft(get('/words/word-of-the-day')));
  // Kelime Setlerim (24 Aralık 2026): set listesi + her setin kartları cihaza indirilir; çevrimdışıyken çalışılabilir.
  jobs.push(async () => {
    const l = (await soft(get('/word-sets'))) as { sets?: { id: string }[] } | undefined;
    for (const st of l?.sets ?? []) await soft(get(`/word-sets/${st.id}`));
  });
  return jobs;
}

async function buildGames(): Promise<Job[]> {
  const jobs: Job[] = [];
  for (const c of [12, 14, 20]) jobs.push(() => soft(get('/cartoon/game/pool', { count: c })));
  for (const u of ['rounds', 'cloze', 'listen']) jobs.push(() => soft(get(`/cartoon/game/${u}`, { count: 6 })));
  for (const u of ['story', 'daily', 'status']) jobs.push(() => soft(get(`/cartoon/game/${u}`)));
  jobs.push(() => soft(get('/daily-challenge/today')));
  for (const u of ['/word-lab/teach-lexo/next', '/word-lab/confusion-map', '/word-lab/weekly-radio', '/word-lab/mistake-card']) jobs.push(() => soft(get(u)));
  jobs.push(() => soft(get('/word-lab/ghost-duel/start', { count: 8 })));
  return jobs;
}

async function buildExams(): Promise<Job[]> {
  return [
    () => soft(get('/exams/exam-catalog')), () => soft(get('/exams/exam-types')),
    () => soft(get('/exams/tactics')), () => soft(get('/exams/stats/weak-topics')), () => soft(get('/exams/placement/status')),
  ];
}

async function buildReading(): Promise<Job[]> {
  const jobs: Job[] = [];
  jobs.push(() => soft(get('/articles/current')));
  jobs.push(async () => {
    const list = (await soft(get('/articles', {}))) as { items?: { slug: string }[] } | null;
    for (const a of (list?.items ?? []).slice(0, 25)) await soft(get(`/articles/${a.slug}`));
  });
  jobs.push(async () => {
    const b = (await soft(get('/books'))) as { books?: { id: string }[]; chapters?: { book_id: string; episode: number }[] } | null;
    for (const bk of b?.books ?? []) {
      const ch = (await soft(get(`/books/${bk.id}/chapters`))) as { chapters?: { episode: number }[] } | null;
      for (const c of ch?.chapters ?? []) await soft(get(`/books/${bk.id}/chapters/${c.episode}`));
    }
  });
  jobs.push(async () => {
    await soft(get('/cartoon/roadmap'));
    const l = (await soft(get('/cartoon/episodes'))) as { items?: { id: string }[] } | null;
    for (const e of (l?.items ?? []).slice(0, 60)) { await soft(get(`/cartoon/episodes/${e.id}`)); await soft(get(`/cartoon/episodes/${e.id}/quiz`)); }
  });
  jobs.push(async () => {
    await soft(get('/grammar/categories')); await soft(get('/grammar/topics/numbers'));
    const t = arr(await soft(get('/grammar/topics')));
    for (const x of t.slice(0, 120)) { const s = x.slug as string; if (s) { await soft(get(`/grammar/topics/${s}`)); await soft(get(`/grammar/topics/${s}/study-passage`)); } }
  });
  jobs.push(async () => {
    const n = (await soft(get('/study-notes'))) as unknown;
    const days = arr(Array.isArray(n) ? n : (n as { items?: unknown })?.items);
    for (const d of days.slice(0, 60)) { const dt = (d.date ?? d.day) as string | undefined; if (dt) await soft(get(`/study-notes/${dt}`)); }
  });
  return jobs;
}

async function buildProgress(): Promise<Job[]> {
  const urls: [string, Record<string, unknown>?][] = [
    ['/schedule'], ['/schedule/templates'], ['/schedule/calendar-feed'], ['/schedule/missed'], ['/schedule/roadmap'], ['/schedule/day-completions'],
    ['/stats/summary'], ['/stats/history', { days: 7 }], ['/stats/history', { days: 30 }], ['/stats/history', { days: 90 }], ['/stats/analytics'],
    ['/stats/xp'], ['/stats/badges'], ['/stats/badges/catalog'], ['/quests'], ['/me/level-goal'], ['/languages'], ['/me/languages'],
    ['/stats/leaderboard', { period: 'weekly', limit: 50 }],
  ];
  return urls.map(([u, p]) => () => soft(get(u, p)));
}

async function buildSongs(): Promise<Job[]> {
  const list = (await soft(get('/clips/songs', {}))) as { songs?: { id: string; audio_url: string }[] } | null;
  const songs = list?.songs ?? [];
  const jobs: Job[] = [() => soft(get('/clips/lives'))];
  for (const s of songs.slice(0, 40)) {
    jobs.push(() => soft(get(`/clips/songs/${s.id}`)));
    if (s.audio_url) jobs.push(() => downloadAudio(s.audio_url));
  }
  return jobs;
}

const BUILDERS: Record<PackId, () => Promise<Job[]>> = {
  words: buildWords, games: buildGames, exams: buildExams, reading: buildReading, progress: buildProgress, songs: buildSongs,
};

/** Bir paketi indirir. Çevrimdışıyken false döner. İlerleme 0..1 olarak bildirilir. */
export async function downloadPack(id: PackId, onProgress?: (frac: number) => void): Promise<boolean> {
  if (!isOnline()) return false;
  const jobs = await BUILDERS[id]();
  const failed = await runJobs(jobs, (d, t) => onProgress?.(t ? d / t : 1));
  if (failed < jobs.length) await setMeta(id);
  return failed < jobs.length;
}

export async function downloadAll(onProgress?: (id: PackId, frac: number) => void, ids: PackId[] = PACK_IDS.filter((p) => p !== 'songs')): Promise<boolean> {
  let ok = true;
  for (const id of ids) ok = (await downloadPack(id, (f) => onProgress?.(id, f))) && ok;
  return ok;
}

export async function clearOffline(): Promise<void> {
  await cacheClearAll();
  await clearAudio();
  try { await AsyncStorage.removeItem(META_KEY); } catch { /* yoksay */ }
}

export async function usage(): Promise<{ bytes: number; entries: number }> {
  return { bytes: await cacheSizeBytes(), entries: await cacheEntryCount() };
}

/** Uygulama açılışında: çevrimiçiyse temel paketleri (kelime + program/ilerleme) 12 saatte bir tazele. */
export async function autoRefresh(): Promise<void> {
  if (!isOnline()) return;
  const meta = await getMeta();
  const stale = (id: PackId) => !meta[id] || Date.now() - (meta[id] as number) > 12 * 3600 * 1000;
  for (const id of ['words', 'progress'] as PackId[]) if (stale(id)) await downloadPack(id);
}
