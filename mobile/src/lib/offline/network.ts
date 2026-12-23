// src/lib/offline/network.ts — tek noktadan ağ durumu (çevrimdışı mod, 23 Aralık 2026).
// expo-network OTA güvenliği için try/catch require ile alınır (eski native build'lerde yoksa
// sessizce "online" varsayılır). Ayrıca axios ağ hataları da durumu çevrimdışı yapar.
import { useSyncExternalStore } from 'react';
import { DeviceEventEmitter } from 'react-native';

let online = true;
const listeners = new Set<() => void>();

export function isOnline(): boolean {
  return online;
}

export function setOnline(v: boolean): void {
  if (online === v) return;
  online = v;
  listeners.forEach((l) => l());
  DeviceEventEmitter.emit(v ? 'lexis:back-online' : 'lexis:went-offline');
}

function subscribe(cb: () => void): () => void {
  listeners.add(cb);
  return () => { listeners.delete(cb); };
}

export function useOnlineStatus(): boolean {
  return useSyncExternalStore(subscribe, () => online, () => true);
}

let started = false;
export function startNetworkWatcher(): void {
  if (started) return;
  started = true;
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const Net = require('expo-network');
    const apply = (s: { isConnected?: boolean; isInternetReachable?: boolean | null }) => {
      if (s.isConnected === false || s.isInternetReachable === false) setOnline(false);
      else if (s.isConnected === true) setOnline(true);
    };
    Net.getNetworkStateAsync?.().then(apply).catch(() => {});
    Net.addNetworkStateListener?.(apply);
  } catch {
    /* modül yok — axios hatalarından çıkarım yapılır */
  }
}
