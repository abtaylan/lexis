// src/lib/offline/cache.ts — GET yanıtları için dosya tabanlı çevrimdışı önbellek.
// AsyncStorage'ın Android ~6 MB sınırını aşmamak için expo-file-system kullanılır; yoksa
// AsyncStorage'a düşer. Anahtar: URL + sıralı parametreler (kullanıcı değişince temizlenir).
import AsyncStorage from '@react-native-async-storage/async-storage';
import { sha256Hex } from '@/lib/sha256';

type FS = {
  documentDirectory: string | null;
  getInfoAsync: (u: string, o?: object) => Promise<{ exists: boolean; size?: number }>;
  makeDirectoryAsync: (u: string, o?: object) => Promise<void>;
  writeAsStringAsync: (u: string, c: string) => Promise<void>;
  readAsStringAsync: (u: string) => Promise<string>;
  deleteAsync: (u: string, o?: object) => Promise<void>;
  readDirectoryAsync: (u: string) => Promise<string[]>;
};

let fs: FS | null | undefined;
function getFs(): FS | null {
  if (fs !== undefined) return fs;
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    fs = require('expo-file-system/legacy') as FS;
    if (!fs?.documentDirectory) fs = null;
  } catch {
    fs = null;
  }
  return fs;
}

const DIR = () => `${getFs()!.documentDirectory}lexis-offline/`;
const FALLBACK_PREFIX = 'lexis_off_';
let dirReady = false;

async function ensureDir() {
  const f = getFs();
  if (!f || dirReady) return;
  const info = await f.getInfoAsync(DIR());
  if (!info.exists) await f.makeDirectoryAsync(DIR(), { intermediates: true });
  dirReady = true;
}

export function cacheKey(url: string, params?: Record<string, unknown>): string {
  const p = params
    ? Object.keys(params).filter((k) => params[k] !== undefined && params[k] !== null).sort().map((k) => `${k}=${String(params[k])}`).join('&')
    : '';
  return sha256Hex(encodeURI(`${url}?${p}`)).slice(0, 40);
}

export async function cacheWrite(key: string, data: unknown): Promise<void> {
  try {
    const body = JSON.stringify({ t: Date.now(), d: data });
    const f = getFs();
    if (f) { await ensureDir(); await f.writeAsStringAsync(`${DIR()}${key}.json`, body); }
    else if (body.length < 400_000) await AsyncStorage.setItem(FALLBACK_PREFIX + key, body);
  } catch { /* önbellek yazılamadı — kritik değil */ }
}

export async function cacheRead<T = unknown>(key: string): Promise<{ data: T; savedAt: number } | null> {
  try {
    const f = getFs();
    let raw: string | null = null;
    if (f) {
      const info = await f.getInfoAsync(`${DIR()}${key}.json`);
      if (info.exists) raw = await f.readAsStringAsync(`${DIR()}${key}.json`);
    } else raw = await AsyncStorage.getItem(FALLBACK_PREFIX + key);
    if (!raw) return null;
    const o = JSON.parse(raw) as { t: number; d: T };
    return { data: o.d, savedAt: o.t };
  } catch { return null; }
}

export async function cacheClearAll(): Promise<void> {
  try {
    const f = getFs();
    if (f) { await f.deleteAsync(DIR(), { idempotent: true }); dirReady = false; }
    const keys = await AsyncStorage.getAllKeys();
    const mine = keys.filter((k) => k.startsWith(FALLBACK_PREFIX));
    for (const k of mine) await AsyncStorage.removeItem(k);
  } catch { /* yoksay */ }
}

/** Önbelleğin kapladığı yaklaşık bayt (Çevrimdışı içerik ekranı için). */
export async function cacheSizeBytes(): Promise<number> {
  try {
    const f = getFs();
    if (!f) return 0;
    const info = await f.getInfoAsync(DIR());
    if (!info.exists) return 0;
    const names = await f.readDirectoryAsync(DIR());
    let total = 0;
    for (const n of names) {
      const i = await f.getInfoAsync(`${DIR()}${n}`);
      total += i.size ?? 0;
    }
    return total;
  } catch { return 0; }
}

export async function cacheEntryCount(): Promise<number> {
  try {
    const f = getFs();
    if (!f) return 0;
    const info = await f.getInfoAsync(DIR());
    return info.exists ? (await f.readDirectoryAsync(DIR())).length : 0;
  } catch { return 0; }
}
