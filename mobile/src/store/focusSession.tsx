// src/store/focusSession.tsx — Birlikte Çalış oturumu, UYGULAMA GENELİNDE (14 Aralık 2026). Web: web/src/store/focusSession.tsx.
// Kullanıcı odadayken başka ekranlara geçse de heartbeat + sayaç kopmaz; ScreenContainer üstte <FocusBanner/> gösterir.
// Mobilde Realtime yok → koltuklar yalnızca focus ekranı izlerken (setWatching) 4 sn POLLING ile çekilir.
import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { focusApi, type FocusRoomState } from '@/api/focus';

export type FocusPhase = 'lobby' | 'room' | 'done';

type Ctx = {
  phase: FocusPhase;
  room: FocusRoomState | null;
  sessionId: string | null;
  myState: 'focus' | 'break';
  remaining: number;
  xp: number | null;
  busy: boolean;
  error: boolean;
  join: (minutes: number, capacity?: number) => Promise<void>;
  toggleBreak: () => Promise<void>;
  leave: () => Promise<void>;
  reset: () => void;
  refetch: () => Promise<void>;
  setWatching: (on: boolean) => void;
  statsVersion: number;
};

const FocusCtx = createContext<Ctx | null>(null);
const POLL_MS = 4000;

export function FocusSessionProvider({ children }: { children: React.ReactNode }) {
  const [phase, setPhase] = useState<FocusPhase>('lobby');
  const [room, setRoom] = useState<FocusRoomState | null>(null);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [endsAt, setEndsAt] = useState(0);
  const [now, setNow] = useState(() => Date.now());
  const [myState, setMyState] = useState<'focus' | 'break'>('focus');
  const [xp, setXp] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  const [watching, setWatching] = useState(false);
  const [statsVersion, setStatsVersion] = useState(0);
  const hbSec = useRef(20);
  const completing = useRef(false);
  const live = useRef({ phase, sessionId });
  useEffect(() => { live.current = { phase, sessionId }; });

  const roomId = room?.room.id;
  const refetch = useCallback(async () => {
    if (!roomId || !sessionId) return;
    try { setRoom(await focusApi.room(roomId, sessionId)); } catch { /* sessiz */ }
  }, [roomId, sessionId]);

  useEffect(() => {
    if (phase !== 'room') return;
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [phase]);

  useEffect(() => {
    if (phase !== 'room' || !sessionId) return;
    const id = setInterval(() => { focusApi.heartbeat(sessionId).catch(() => {}); }, hbSec.current * 1000);
    return () => clearInterval(id);
  }, [phase, sessionId]);

  useEffect(() => {
    if (phase !== 'room' || !roomId || !watching) return;
    const poll = setInterval(refetch, POLL_MS);
    const first = setTimeout(refetch, 0);
    return () => { clearTimeout(first); clearInterval(poll); };
  }, [phase, roomId, watching, refetch]);

  const remaining = Math.round((endsAt - now) / 1000);

  const finish = useCallback(async () => {
    const sid = live.current.sessionId;
    if (!sid || completing.current) return;
    completing.current = true;
    try { setXp((await focusApi.complete(sid)).xp_awarded ?? 0); } catch { setXp(0); }
    setPhase('done');
    setStatsVersion((v) => v + 1);
  }, []);

  useEffect(() => {
    if (phase === 'room' && remaining <= 0) {
      const id = setTimeout(() => { finish(); }, 0);
      return () => clearTimeout(id);
    }
  }, [phase, remaining, finish]);

  useEffect(() => {
    return () => {
      const { phase: ph, sessionId: sid } = live.current;
      if (sid && ph === 'room') focusApi.leave(sid).catch(() => {});
    };
  }, []);

  const join = useCallback(async (minutes: number, capacity = 12) => {
    setBusy(true); setError(false);
    try {
      const r = await focusApi.join(minutes, capacity);
      hbSec.current = r.heartbeat_interval || 20;
      setSessionId(r.session_id);
      setRoom(r);
      setEndsAt(new Date(r.started_at).getTime() + r.planned_min * 60_000);
      setNow(Date.now());
      setMyState('focus'); setXp(null); completing.current = false;
      setPhase('room');
    } catch { setError(true); }
    setBusy(false);
  }, []);

  const toggleBreak = useCallback(async () => {
    if (!sessionId) return;
    const prev = myState;
    const next = prev === 'focus' ? 'break' : 'focus';
    setMyState(next);
    try { await focusApi.setState(sessionId, next); refetch(); } catch { setMyState(prev); }
  }, [sessionId, myState, refetch]);

  const reset = useCallback(() => { setPhase('lobby'); setRoom(null); setSessionId(null); setXp(null); }, []);
  const leave = useCallback(async () => {
    if (sessionId) await focusApi.leave(sessionId).catch(() => {});
    reset();
    setStatsVersion((v) => v + 1);
  }, [sessionId, reset]);

  const value = useMemo<Ctx>(() => ({
    phase, room, sessionId, myState, remaining, xp, busy, error,
    join, toggleBreak, leave, reset, refetch, setWatching, statsVersion,
  }), [phase, room, sessionId, myState, remaining, xp, busy, error, join, toggleBreak, leave, reset, refetch, statsVersion]);

  return <FocusCtx.Provider value={value}>{children}</FocusCtx.Provider>;
}

/** Sağlayıcı yoksa (ör. giriş ekranları) null döner; ScreenContainer güvenle kullanır. */
export function useFocusSessionOptional(): Ctx | null {
  return useContext(FocusCtx);
}
export function useFocusSession(): Ctx {
  const c = useContext(FocusCtx);
  if (!c) throw new Error('useFocusSession must be used within FocusSessionProvider');
  return c;
}
