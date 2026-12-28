'use client';

// store/kidMode.tsx — Çocuk modu durumu (12 Aralık 2026).
// Yetişkin, dashboard'daki karttan çocuk modunu açar; çıkış ebeveyn PIN'i ister. Durum cihazda
// (localStorage, kullanıcı id'sine göre) tutulur. PIN tuzlu SHA-256 ile saklanır.
// NOT: Bu bir "çocuk kilidi"dir, sertleştirilmiş güvenlik sınırı değil — tarayıcı verisini silen
// biri modu kapatabilir. Amaç, 9+ yaş çocuğun kazara yetişkin alanına geçmesini engellemek.
// useSyncExternalStore: sunucu/hydration anında 'ssr' döner, böylece localStorage okunurken
// hydration uyuşmazlığı olmaz (kidReady=false iken layout yükleniyor gösterir).
import { useCallback, useSyncExternalStore } from 'react';
import { useAuth } from '@/store/auth';

const PREFIX = 'lexis_kid_';
const listeners = new Set<() => void>();
const mem: Record<string, string> = {};

function emit() {
  listeners.forEach((l) => l());
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  const onStorage = (e: StorageEvent) => {
    if (!e.key || e.key.startsWith(PREFIX)) cb();
  };
  window.addEventListener('storage', onStorage);
  return () => {
    listeners.delete(cb);
    window.removeEventListener('storage', onStorage);
  };
}

function read(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return mem[key] ?? null;
  }
}

function write(key: string, value: string | null) {
  if (value === null) delete mem[key];
  else mem[key] = value;
  try {
    if (value === null) window.localStorage.removeItem(key);
    else window.localStorage.setItem(key, value);
  } catch {
    /* gizli sekme vb. — bellekteki kopya yeterli */
  }
  emit();
}

const onKey = (uid: string) => `${PREFIX}on_${uid}`;
const pinKey = (uid: string) => `${PREFIX}pin_${uid}`;

async function hashPin(pin: string, salt: string): Promise<string> {
  const data = new TextEncoder().encode(`${salt}:${pin}`);
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const buf = await crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, '0')).join('');
  }
  let h = 5381;
  for (const b of data) h = ((h << 5) + h + b) | 0;
  return `x${(h >>> 0).toString(16)}`;
}

function randomSalt(): string {
  const a = new Uint8Array(8);
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) crypto.getRandomValues(a);
  else for (let i = 0; i < a.length; i++) a[i] = Math.floor(Math.random() * 256);
  return Array.from(a).map((b) => b.toString(16).padStart(2, '0')).join('');
}

// Çocuk modunda açılabilen sayfalar. Sosyal/mesajlaşma/lig/düello/premium/profil/kurum sayfaları
// bilerek yok: bu rotalara gidilirse layout çocuğu /kids'e geri yollar.
const KID_ALLOWED = ['/kids', '/quiz', '/flashcards', '/game', '/match', '/lexo-games', '/lexo-lexa', '/word-cards', '/word-lab', '/stats', '/daily-word', '/clip', '/focus', '/homework', '/join'];

export function isKidAllowedPath(pathname: string | null): boolean {
  if (!pathname) return false;
  return KID_ALLOWED.some((p) => pathname === p || pathname.startsWith(`${p}/`));
}

export function useKidMode() {
  const { user } = useAuth();
  const uid = user?.id ?? 'anon';

  const onSnap = useSyncExternalStore(
    subscribe,
    () => (read(onKey(uid)) === '1' ? 'on' : 'off'),
    () => 'ssr',
  );
  const pinSnap = useSyncExternalStore(
    subscribe,
    () => (read(pinKey(uid)) ? 'pin' : 'nopin'),
    () => 'ssr',
  );

  const setPin = useCallback(
    async (pin: string) => {
      const salt = randomSalt();
      const hash = await hashPin(pin, salt);
      write(pinKey(uid), `${salt}:${hash}`);
    },
    [uid],
  );

  const verifyPin = useCallback(
    async (pin: string) => {
      const stored = read(pinKey(uid));
      if (!stored) return false;
      const [salt, hash] = stored.split(':');
      return (await hashPin(pin, salt)) === hash;
    },
    [uid],
  );

  const enterKidMode = useCallback(() => write(onKey(uid), '1'), [uid]);
  // Yalnızca PIN doğrulandıktan sonra çağrılır (bkz. KidShell).
  const leaveKidMode = useCallback(() => write(onKey(uid), null), [uid]);
  // "PIN'imi unuttum": mod ve PIN silinir (arkasından oturum kapatılır).
  const resetKidMode = useCallback(() => {
    write(onKey(uid), null);
    write(pinKey(uid), null);
  }, [uid]);

  return {
    kidReady: onSnap !== 'ssr',
    kidMode: onSnap === 'on',
    hasPin: pinSnap === 'pin',
    setPin,
    verifyPin,
    enterKidMode,
    leaveKidMode,
    resetKidMode,
  };
}
