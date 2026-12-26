// Eşleştirme Çılgınlığı oyun durumu (mobil ve web aynı mantık).
import { useCallback, useEffect, useRef, useState } from 'react';
import { matchApi, type MatchLevel, type MatchResult, type MatchStart } from '@/lib/matchApi';
import { boardCleared, liveScore, newBoard, removePair, type Board } from '@/lib/matchBoard';

export type Side = 'left' | 'right';
export type Phase = 'setup' | 'loading' | 'play' | 'saving' | 'done';
export const errCode = (e: unknown) => (e as { response?: { data?: { detail?: unknown } } })?.response?.data?.detail;

export function useMatchGame(onSaved: () => void) {
  const [phase, setPhase] = useState<Phase>('setup');
  const [board, setBoard] = useState<Board | null>(null);
  const [left, setLeft] = useState(0);
  const [picked, setPicked] = useState<{ side: Side; id: number } | null>(null);
  const [bad, setBad] = useState<{ l: number; r: number } | null>(null);
  const [events, setEvents] = useState('');
  const [result, setResult] = useState<MatchResult | null>(null);
  const [error, setError] = useState<unknown>(null);
  const run = useRef<MatchStart | null>(null);
  const log = useRef('');
  const [multiplier, setMultiplier] = useState(1);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  const flash = useRef<ReturnType<typeof setTimeout> | null>(null);
  const alive = useRef(true);
  const active = useRef(false);

  const stopTimers = () => {
    if (timer.current) clearInterval(timer.current);
    if (flash.current) clearTimeout(flash.current);
  };
  useEffect(() => {
    alive.current = true;
    return () => { alive.current = false; stopTimers(); };
  }, []);

  const finish = useCallback(async () => {
    if (!active.current || !run.current) return;
    active.current = false;
    stopTimers();
    setPhase('saving');
    try {
      const r = await matchApi.finish(run.current.run_id, log.current);
      if (!alive.current) return;
      setResult(r);
      onSaved();
    } catch (e) {
      if (alive.current) setError(e);
    }
    if (alive.current) setPhase('done');
  }, [onSaved]);

  const start = useCallback(async (source: string, level: MatchLevel) => {
    setPhase('loading');
    setError(null);
    setResult(null);
    try {
      const s = await matchApi.start(source, level);
      if (!alive.current) return;
      stopTimers();
      run.current = s;
      log.current = '';
      setMultiplier(s.multiplier);
      active.current = true;
      setEvents('');
      setPicked(null);
      setBad(null);
      setBoard(newBoard(s.pairs));
      setLeft(s.duration);
      setPhase('play');
      const end = Date.now() + s.duration * 1000;
      timer.current = setInterval(() => {
        const rest = Math.max(0, Math.ceil((end - Date.now()) / 1000));
        setLeft(rest);
        if (rest === 0) void finish();
      }, 250);
    } catch (e) {
      if (!alive.current) return;
      setError(e);
      setPhase('setup');
    }
  }, [finish]);

  const tap = (side: Side, id: number) => {
    if (!active.current || !board || !run.current) return;
    setBad(null);
    if (!picked || picked.side === side) {
      setPicked(picked?.id === id && picked.side === side ? null : { side, id });
      return;
    }
    const l = side === 'left' ? id : picked.id;
    const r = side === 'right' ? id : picked.id;
    const ok = l === r;
    log.current += ok ? '1' : '0';
    setEvents(log.current);
    setPicked(null);
    if (!ok) {
      setBad({ l, r });
      if (flash.current) clearTimeout(flash.current);
      flash.current = setTimeout(() => setBad(null), 450);
      return;
    }
    const next = removePair(board, l, run.current.pairs);
    setBoard(next);
    if (boardCleared(next)) void finish();
  };

  const live = liveScore(events, multiplier);
  const reset = () => { stopTimers(); active.current = false; setPhase('setup'); setResult(null); setError(null); };
  return { phase, board, left, picked, bad, result, error, live, start, tap, reset };
}
