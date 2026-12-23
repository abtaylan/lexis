// src/lib/offline/media.ts — ses dosyalarını cihaza indirme/çözümleme (expo-file-system, korumalı require).
import React from 'react';
import { sha256Hex } from '@/lib/sha256';

type FSL = {
  documentDirectory: string | null;
  getInfoAsync: (u: string) => Promise<{ exists: boolean; size?: number }>;
  makeDirectoryAsync: (u: string, o?: object) => Promise<void>;
  downloadAsync: (from: string, to: string) => Promise<{ status: number }>;
  deleteAsync: (u: string, o?: object) => Promise<void>;
};
function fs(): FSL | null {
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const f = require('expo-file-system/legacy') as FSL;
    return f?.documentDirectory ? f : null;
  } catch { return null; }
}
const dir = (f: FSL) => `${f.documentDirectory}lexis-offline/audio/`;
function nameFor(url: string): string {
  const ext = /\.(mp3|m4a|aac|wav|ogg)(\?|$)/i.exec(url)?.[1]?.toLowerCase() ?? 'mp3';
  return `${sha256Hex(encodeURI(url)).slice(0, 32)}.${ext}`;
}

export async function localAudioUri(url: string): Promise<string | null> {
  const f = fs();
  if (!f || !/^https?:/i.test(url)) return null;
  try {
    const p = dir(f) + nameFor(url);
    const i = await f.getInfoAsync(p);
    return i.exists && (i.size ?? 1) > 0 ? p : null;
  } catch { return null; }
}

export async function downloadAudio(url: string): Promise<boolean> {
  const f = fs();
  if (!f || !/^https?:/i.test(url)) return false;
  try {
    if (await localAudioUri(url)) return true;
    const d = dir(f);
    const di = await f.getInfoAsync(d);
    if (!di.exists) await f.makeDirectoryAsync(d, { intermediates: true });
    const r = await f.downloadAsync(url, d + nameFor(url));
    if (r.status !== 200) { await f.deleteAsync(d + nameFor(url), { idempotent: true }); return false; }
    return true;
  } catch { return false; }
}

export async function clearAudio(): Promise<void> {
  const f = fs();
  if (!f) return;
  try { await f.deleteAsync(dir(f), { idempotent: true }); } catch { /* yoksay */ }
}

/** İndirilmiş yerel kopya varsa onu, yoksa uzak URL'yi verir (bağlantı yoksa bile çalışır). */
export function useOfflineAudioUri(url: string): string {
  const [uri, setUri] = React.useState(url);
  React.useEffect(() => {
    let alive = true;
    setUri(url);
    void localAudioUri(url).then((l) => { if (alive && l) setUri(l); });
    return () => { alive = false; };
  }, [url]);
  return uri;
}
