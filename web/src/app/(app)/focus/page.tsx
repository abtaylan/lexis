'use client';

// Odak Odası (14 Aralık 2026) — ortak sessiz çalışma odası. Sohbet YOK; herkes kendi masasında.
// Canlılık: Supabase Realtime (focus_presence) "uyandırır", asıl veri REST'ten çekilir; 5 sn polling güvenlik ağı.
// Alt Geri / Ana Menü çubuğu (app)/layout.tsx'ten gelir; sayfaya ayrıca geri butonu konmaz.
// Karakterler şimdilik 2D yer tutucu; 3D yeni karakterler sonraki aşamada gelecek.
import { useCallback, useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { Timer, Coffee, Play, LogOut, Flag, Ban, Users, Loader2 } from 'lucide-react';
import { useLocale } from '@/lib/i18n';
import { focusApi, type FocusRoomState, type FocusSeat } from '@/lib/api';
import { supabase } from '@/lib/supabase';
import { FOCUS_STRINGS, fillN } from '@/lib/focusStrings';

const FocusScene3D = dynamic(() => import('@/components/focus/FocusScene3D'), { ssr: false });
const MINUTES = [15, 25, 45] as const;
type Phase = 'lobby' | 'room' | 'done';

const fmt = (sec: number) => {
  const s = Math.max(0, sec);
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
};

// Yer tutucu karakter: nickname'den türetilen renk + basit gövde/baş.
function Avatar({ name, state, me }: { name: string; state: 'focus' | 'break'; me: boolean }) {
  let h = 0;
  for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) % 360;
  const body = `hsl(${h} 65% 55%)`;
  return (
    <svg viewBox="0 0 64 64" className={`h-14 w-14 ${me ? 'drop-shadow-[0_0_6px_rgba(76,111,255,0.9)]' : ''}`} aria-hidden>
      <rect x="14" y="34" width="36" height="24" rx="10" fill={body} />
      <circle cx="32" cy="24" r="13" fill="#FFD9B8" />
      <circle cx="27" cy="23" r="1.8" fill="#1f2937" />
      <circle cx="37" cy="23" r="1.8" fill="#1f2937" />
      {state === 'break' ? <ellipse cx="32" cy="30" rx="3" ry="2.2" fill="#b45309" /> : <path d="M28 30 Q32 33 36 30" stroke="#1f2937" strokeWidth="1.6" fill="none" strokeLinecap="round" />}
      {state === 'break' && <path d="M46 14 q4 -4 8 0 q-4 4 -8 0z" fill="#a78bfa" />}
    </svg>
  );
}

export default function FocusPage() {
  const { locale } = useLocale();
  const t = FOCUS_STRINGS[locale] ?? FOCUS_STRINGS.en;
  const [phase, setPhase] = useState<Phase>('lobby');
  const [minutes, setMinutes] = useState<number>(25);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [msg, setMsg] = useState('');
  const [stats, setStats] = useState<{ focused_today: number; online_now: number } | null>(null);
  const [room, setRoom] = useState<FocusRoomState | null>(null);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [endsAt, setEndsAt] = useState(0);
  const [now, setNow] = useState(() => Date.now());
  const [myState, setMyState] = useState<'focus' | 'break'>('focus');
  const [xp, setXp] = useState<number | null>(null);
  const [menuFor, setMenuFor] = useState<string | null>(null);
  const [view3d, setView3d] = useState(false);
  const hbSec = useRef(20);
  const completing = useRef(false);

  const loadStats = useCallback(async () => {
    try { setStats(await focusApi.statsToday()); } catch { /* sessiz */ }
  }, []);

  useEffect(() => {
    let cancelled = false;
    focusApi.statsToday().then((s) => { if (!cancelled) setStats(s); }).catch(() => {});
    return () => { cancelled = true; };
  }, []);

  const refetch = useCallback(async () => {
    if (!room || !sessionId) return;
    try { setRoom(await focusApi.room(room.room.id, sessionId)); } catch { /* sessiz */ }
  }, [room, sessionId]);

  const roomId = room?.room.id;

  // Saniye sayacı
  useEffect(() => {
    if (phase !== 'room') return;
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [phase]);

  // Heartbeat
  useEffect(() => {
    if (phase !== 'room' || !sessionId) return;
    const id = setInterval(() => { focusApi.heartbeat(sessionId).catch(() => {}); }, hbSec.current * 1000);
    return () => clearInterval(id);
  }, [phase, sessionId]);

  // Realtime uyandırma + polling güvenlik ağı
  useEffect(() => {
    if (phase !== 'room' || !roomId) return;
    const ch = supabase
      .channel(`focus-room-${roomId}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'focus_presence', filter: `room_id=eq.${roomId}` }, () => { refetch(); })
      .subscribe();
    const poll = setInterval(refetch, 5000);
    return () => { clearInterval(poll); supabase.removeChannel(ch); };
  }, [phase, roomId, refetch]);

  const remaining = Math.round((endsAt - now) / 1000);

  const finish = useCallback(async () => {
    if (!sessionId || completing.current) return;
    completing.current = true;
    try {
      const r = await focusApi.complete(sessionId);
      setXp(r.xp_awarded ?? 0);
    } catch { setXp(0); }
    setPhase('done');
    loadStats();
  }, [sessionId, loadStats]);

  useEffect(() => {
    if (phase === 'room' && remaining <= 0) {
      const id = setTimeout(() => { finish(); }, 0);
      return () => clearTimeout(id);
    }
  }, [phase, remaining, finish]);

  // Sayfadan çıkarken oturumu kapat
  useEffect(() => {
    return () => {
      if (sessionId && phase === 'room') focusApi.leave(sessionId).catch(() => {});
    };
  }, [sessionId, phase]);

  const join = async () => {
    setBusy(true); setErr('');
    try {
      const r = await focusApi.join(minutes);
      hbSec.current = r.heartbeat_interval || 20;
      setSessionId(r.session_id);
      setRoom(r);
      setEndsAt(new Date(r.started_at).getTime() + r.planned_min * 60_000);
      setNow(Date.now());
      setMyState('focus'); setXp(null); completing.current = false;
      setPhase('room');
    } catch { setErr(t.error); }
    setBusy(false);
  };

  const toggleBreak = async () => {
    if (!sessionId) return;
    const next = myState === 'focus' ? 'break' : 'focus';
    setMyState(next);
    try { await focusApi.setState(sessionId, next); refetch(); } catch { setMyState(myState); }
  };

  const leave = async () => {
    if (sessionId) await focusApi.leave(sessionId).catch(() => {});
    setPhase('lobby'); setRoom(null); setSessionId(null); loadStats();
  };

  const act = async (kind: 'report' | 'block', s: FocusSeat) => {
    setMenuFor(null);
    try {
      if (kind === 'report') { await focusApi.report(s.public_id); setMsg(t.reportSent); }
      else { await focusApi.block(s.public_id); setMsg(t.blocked); refetch(); }
    } catch { setMsg(t.error); }
    setTimeout(() => setMsg(''), 3000);
  };

  const card = 'rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900';

  return (
    <div dir={locale === 'ar' ? 'rtl' : 'ltr'} className="mx-auto max-w-3xl space-y-5 p-4 sm:p-6">
      <header className="flex items-center gap-3">
        <div className="rounded-xl bg-indigo-100 p-2.5 text-indigo-600 dark:bg-indigo-950 dark:text-indigo-300"><Timer className="h-6 w-6" /></div>
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-white">{t.title}</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">{t.subtitle}</p>
        </div>
      </header>

      {msg && <div role="status" className="rounded-xl bg-emerald-50 px-4 py-2 text-sm text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">{msg}</div>}
      {err && <div role="alert" className="rounded-xl bg-red-50 px-4 py-2 text-sm text-red-700 dark:bg-red-950 dark:text-red-300">{err}</div>}

      {phase === 'lobby' && (
        <section className={card}>
          <p className="mb-4 text-sm text-slate-600 dark:text-slate-300">{t.quiet}</p>
          {stats && (
            <div className="mb-4 flex flex-wrap gap-4 text-sm text-slate-500 dark:text-slate-400">
              <span className="flex items-center gap-1.5"><Users className="h-4 w-4" />{fillN(t.onlineNow, stats.online_now)}</span>
              <span>{fillN(t.focusedToday, stats.focused_today)}</span>
            </div>
          )}
          <div className="mb-5 flex gap-2" role="radiogroup">
            {MINUTES.map((m) => (
              <button key={m} type="button" role="radio" aria-checked={minutes === m} onClick={() => setMinutes(m)}
                className={`flex-1 rounded-xl border px-3 py-3 text-lg font-bold transition ${minutes === m ? 'border-indigo-500 bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-200' : 'border-slate-200 text-slate-600 dark:border-slate-700 dark:text-slate-300'}`}>
                {m} <span className="text-xs font-medium">{t.minutes}</span>
              </button>
            ))}
          </div>
          <button type="button" onClick={join} disabled={busy}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 font-semibold text-white hover:bg-indigo-700 disabled:opacity-60">
            {busy ? <><Loader2 className="h-4 w-4 animate-spin" />{t.joining}</> : <><Play className="h-4 w-4" />{t.join}</>}
          </button>
        </section>
      )}

      {phase === 'room' && room && (
        <>
          <section className={`${card} text-center`}>
            <div className="text-xs uppercase tracking-wide text-slate-400">{t.roomLabel}: {room.room.name} · {fillN(t.onlineNow, room.count)}</div>
            <div className="my-2 text-6xl font-extrabold tabular-nums text-slate-900 dark:text-white" aria-live="off">{fmt(remaining)}</div>
            <div className="text-sm text-slate-500">{t.timeLeft}</div>
            <div className="mt-4 flex justify-center gap-2">
              <button type="button" onClick={toggleBreak}
                className="flex items-center gap-1.5 rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800">
                {myState === 'focus' ? <><Coffee className="h-4 w-4" />{t.takeBreak}</> : <><Play className="h-4 w-4" />{t.resume}</>}
              </button>
              <button type="button" onClick={leave}
                className="flex items-center gap-1.5 rounded-xl border border-red-200 px-4 py-2 text-sm font-semibold text-red-600 hover:bg-red-50 dark:border-red-900 dark:hover:bg-red-950">
                <LogOut className="h-4 w-4" />{t.leave}
              </button>
            </div>
          </section>

          <section className={card}>
            <div className="mb-3 flex justify-end">
              <button type="button" onClick={() => setView3d((v) => !v)} aria-pressed={view3d}
                className="rounded-full border border-slate-200 px-3 py-1 text-xs font-bold text-slate-600 dark:border-slate-700 dark:text-slate-300">{view3d ? '2D' : '3D (beta)'}</button>
            </div>
            {view3d && <div className="mb-3"><FocusScene3D seats={room.seats} dark={typeof document !== 'undefined' && document.documentElement.classList.contains('dark')} /></div>}
            <ul className="grid grid-cols-3 gap-3 sm:grid-cols-4">
              {room.seats.map((s) => (
                <li key={s.public_id} className="relative flex flex-col items-center rounded-xl bg-slate-50 p-2 dark:bg-slate-800/60">
                  <Avatar name={s.nickname} state={s.state} me={s.is_me} />
                  <div className="mt-1 flex max-w-full items-center gap-1 text-xs font-semibold text-slate-700 dark:text-slate-200">
                    <span className={`h-2 w-2 shrink-0 rounded-full ${s.state === 'focus' ? 'bg-emerald-500' : 'bg-amber-400'}`} />
                    <span className="truncate">{s.is_me ? t.you : s.nickname}</span>
                  </div>
                  <div className="text-[11px] text-slate-400">{s.state === 'focus' ? t.focusing : t.onBreak}</div>
                  {!s.is_me && (
                    <button type="button" aria-label={`${t.report} / ${t.block}`} onClick={() => setMenuFor(menuFor === s.public_id ? null : s.public_id)}
                      className="absolute right-1 top-1 rounded p-1 text-slate-300 hover:text-slate-500">⋯</button>
                  )}
                  {menuFor === s.public_id && (
                    <div className="absolute right-1 top-7 z-10 w-32 rounded-lg border border-slate-200 bg-white p-1 text-xs shadow dark:border-slate-700 dark:bg-slate-900">
                      <button type="button" onClick={() => act('report', s)} className="flex w-full items-center gap-1.5 rounded px-2 py-1.5 hover:bg-slate-100 dark:hover:bg-slate-800"><Flag className="h-3.5 w-3.5" />{t.report}</button>
                      <button type="button" onClick={() => act('block', s)} className="flex w-full items-center gap-1.5 rounded px-2 py-1.5 hover:bg-slate-100 dark:hover:bg-slate-800"><Ban className="h-3.5 w-3.5" />{t.block}</button>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          </section>
        </>
      )}

      {phase === 'done' && (
        <section className={`${card} text-center`}>
          <div className="text-4xl">🎯</div>
          <h2 className="mt-2 text-lg font-bold text-slate-900 dark:text-white">{t.doneTitle}</h2>
          <p className="mt-1 text-sm text-slate-500">{xp && xp > 0 ? fillN(t.doneXp, xp) : t.doneNoXp}</p>
          <button type="button" onClick={() => { setPhase('lobby'); setRoom(null); setSessionId(null); }}
            className="mt-4 rounded-xl bg-indigo-600 px-5 py-2.5 font-semibold text-white hover:bg-indigo-700">{t.again}</button>
        </section>
      )}
    </div>
  );
}
