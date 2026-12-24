// src/lib/offline/queue.ts — genel yazma kuyruğu. İzinli (fire-and-forget) POST/PUT istekleri
// çevrimdışıyken sıraya alınır, bağlantı gelince sırayla gönderilir.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { DeviceEventEmitter } from 'react-native';

const KEY = 'lexis_offline_queue_v1';
const MAX_ATTEMPTS = 5;

export interface QueuedWrite {
  id: string;
  method: 'post' | 'put' | 'patch';
  url: string;
  data?: unknown;
  params?: Record<string, unknown>;
  createdAt: number;
  attempts: number;
}

/** Çevrimdışı sıraya ALINABİLEN yollar (sonucu ekranda hemen gerekmeyenler). */
const QUEUEABLE: RegExp[] = [
  /^\/cartoon\/game\/complete$/,
  /^\/articles\/[^/]+\/complete$/,
  /^\/clips\/plays$/,
  /^\/schedule\/day-completion$/,
  /^\/exams\/topics\/[^/]+\/(practice-attempt|translation-attempt)$/,
  /^\/notifications\/[^/]*read[^/]*$/,
  /^\/me\/push-tokens$/,
  /^\/study-notes(\/.*)?$/,
  /^\/word-lab\/[^/]+\/(result|attempt|progress)$/,
  /^\/word-sets\/[^/]+\/progress$/, // Kelime Setlerim çalışma sonucu (24 Aralık 2026): set ve kartlar GET önbelleğinden okunur, sonuç bağlantı gelince gider
];

export function isQueueable(method: string | undefined, url: string | undefined): boolean {
  if (!url) return false;
  const m = (method ?? 'get').toLowerCase();
  if (m !== 'post' && m !== 'put' && m !== 'patch') return false;
  const path = url.split('?')[0];
  return QUEUEABLE.some((r) => r.test(path));
}

let mem: QueuedWrite[] | null = null;
async function load(): Promise<QueuedWrite[]> {
  if (mem) return mem;
  try { mem = JSON.parse((await AsyncStorage.getItem(KEY)) ?? '[]') as QueuedWrite[]; } catch { mem = []; }
  return mem;
}
async function save() { try { await AsyncStorage.setItem(KEY, JSON.stringify(mem ?? [])); } catch { /* yoksay */ } }

export async function enqueueWrite(w: Omit<QueuedWrite, 'id' | 'createdAt' | 'attempts'>): Promise<void> {
  const q = await load();
  q.push({ ...w, id: `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`, createdAt: Date.now(), attempts: 0 });
  await save();
  DeviceEventEmitter.emit('lexis:queue-changed');
}

export async function queueCount(): Promise<number> { return (await load()).length; }
export async function clearQueue(): Promise<void> { mem = []; await save(); }

let flushing = false;
/** Sırayı gönderir; ağ hatasında durur, 4xx'te kaydı atar, 5xx'te 5 denemeye kadar tutar. */
export async function flushQueue(send: (w: QueuedWrite) => Promise<void>): Promise<number> {
  if (flushing) return 0;
  flushing = true;
  let sent = 0;
  try {
    const q = await load();
    while (q.length) {
      const w = q[0];
      try {
        await send(w);
        q.shift(); sent++;
      } catch (e) {
        const status = (e as { response?: { status?: number } })?.response?.status;
        if (!status) break; // ağ yok — sonra tekrar
        if (status >= 400 && status < 500) { q.shift(); continue; }
        w.attempts += 1;
        if (w.attempts >= MAX_ATTEMPTS) { q.shift(); continue; }
        break;
      }
    }
    await save();
  } finally { flushing = false; }
  if (sent) { DeviceEventEmitter.emit('lexis:queue-flushed', sent); DeviceEventEmitter.emit('lexis:queue-changed'); }
  return sent;
}
