// src/store/kidMode.tsx — Çocuk modu durumu (12 Aralık 2026). Web karşılığı: web/src/store/kidMode.tsx.
// Yetişkin dashboard'daki karttan çocuk modunu açar; çıkış ebeveyn PIN'i ister. Durum cihazda
// (AsyncStorage, kullanıcı id'sine göre) tutulur; PIN tuzlu SHA-256 ile saklanır.
// NOT: Bu bir "çocuk kilidi"dir, sertleştirilmiş güvenlik sınırı değil. Çocuk modunda reklam GÖSTERİLMEZ
// (adsManager.setAdsKidMode) ve yalnızca izinli ekranlar açılır (isKidAllowedScreen).
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useAuth } from '@/store/auth';
import { bulkStorage } from '@/utils/storage';
import { sha256Hex } from '@/lib/sha256';
import { setAdsKidMode } from '@/lib/adsManager';

const PREFIX = 'lexis_kid_';
const onKey = (uid: string) => `${PREFIX}on_${uid}`;
const pinKey = (uid: string) => `${PREFIX}pin_${uid}`;

function randomSalt(): string {
  return Array.from({ length: 8 }, () => Math.floor(Math.random() * 256).toString(16).padStart(2, '0')).join('');
}

// Çocuk modunda açılabilen ekranlar. Sosyal/mesaj/lig/düello/premium/profil/kurum ekranları yok:
// oralara gidilirse (app)/_layout.tsx çocuğu 'kids' ekranına geri yollar.
const KID_ALLOWED = new Set(['kids', 'kids-reinforce', 'kids-cartoon', 'kids-songs', 'kids-play', 'kids-board', 'kids-me', 'kids-wardrobe', 'clip', 'quiz', 'flashcards', 'game', 'match', 'lexo-lexa', 'word-cards', 'stats', 'daily-word', 'homework', 'homework-detail']);

export function isKidAllowedScreen(name: string | undefined): boolean {
  if (!name) return false;
  return KID_ALLOWED.has(name) || name.startsWith('lexo-') || name.startsWith('word-lab') || name.startsWith('word-set');
}

interface KidModeContextType {
  kidReady: boolean;
  kidMode: boolean;
  hasPin: boolean;
  setPin: (pin: string) => Promise<void>;
  verifyPin: (pin: string) => Promise<boolean>;
  enterKidMode: () => Promise<void>;
  leaveKidMode: () => Promise<void>;
  resetKidMode: () => Promise<void>;
}

const KidModeContext = createContext<KidModeContextType | null>(null);

export function KidModeProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const uid = user?.id ?? 'anon';
  const [state, setState] = useState<{ uid: string; on: boolean; hasPin: boolean } | null>(null);

  useEffect(() => {
    let cancelled = false;
    Promise.all([bulkStorage.getItem(onKey(uid)), bulkStorage.getItem(pinKey(uid))]).then(([on, pin]) => {
      if (!cancelled) setState({ uid, on: on === '1', hasPin: !!pin });
    });
    return () => {
      cancelled = true;
    };
  }, [uid]);

  const ready = state?.uid === uid;
  const kidMode = ready && !!state?.on;
  const hasPin = ready && !!state?.hasPin;

  // Çocuk modunda hiç reklam gösterilmez (geçiş/ödüllü/banner).
  useEffect(() => {
    setAdsKidMode(kidMode);
  }, [kidMode]);

  const setPin = useCallback(
    async (pin: string) => {
      const salt = randomSalt();
      await bulkStorage.setItem(pinKey(uid), `${salt}:${sha256Hex(`${salt}:${pin}`)}`);
      setState((s) => (s ? { ...s, hasPin: true } : { uid, on: false, hasPin: true }));
    },
    [uid],
  );

  const verifyPin = useCallback(
    async (pin: string) => {
      const stored = await bulkStorage.getItem(pinKey(uid));
      if (!stored) return false;
      const [salt, hash] = stored.split(':');
      return sha256Hex(`${salt}:${pin}`) === hash;
    },
    [uid],
  );

  const enterKidMode = useCallback(async () => {
    await bulkStorage.setItem(onKey(uid), '1');
    setState((s) => ({ uid, on: true, hasPin: s?.hasPin ?? false }));
  }, [uid]);

  // Yalnızca PIN doğrulandıktan sonra çağrılır (bkz. KidTabBar).
  const leaveKidMode = useCallback(async () => {
    await bulkStorage.removeItem(onKey(uid));
    setState((s) => ({ uid, on: false, hasPin: s?.hasPin ?? false }));
  }, [uid]);

  // "PIN'imi unuttum": mod ve PIN silinir (arkasından oturum kapatılır).
  const resetKidMode = useCallback(async () => {
    await bulkStorage.removeItem(onKey(uid));
    await bulkStorage.removeItem(pinKey(uid));
    setState({ uid, on: false, hasPin: false });
  }, [uid]);

  const value = useMemo(
    () => ({ kidReady: ready, kidMode, hasPin, setPin, verifyPin, enterKidMode, leaveKidMode, resetKidMode }),
    [ready, kidMode, hasPin, setPin, verifyPin, enterKidMode, leaveKidMode, resetKidMode],
  );
  return <KidModeContext.Provider value={value}>{children}</KidModeContext.Provider>;
}

export function useKidMode(): KidModeContextType {
  const ctx = useContext(KidModeContext);
  if (!ctx) throw new Error('useKidMode must be used inside KidModeProvider');
  return ctx;
}

/** Provider dışında da güvenli: çocuk modu açık mı (tema paleti için). */
export function useIsKidMode(): boolean {
  return useContext(KidModeContext)?.kidMode ?? false;
}
