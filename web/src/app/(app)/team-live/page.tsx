'use client';

// app/(app)/team-live/page.tsx — "Takım Canlı" (B6, 26 Aralık 2026): takımca zincir. Mobil: mobile/src/app/(app)/team-live.tsx
import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useLocale } from '@/lib/i18n';
import { phoneError, phoneT } from '@/lib/phoneStrings';
import { teamFill, teamliveT } from '@/lib/teamliveStrings';
import { teamliveApi, type TeamLiveLevel, type TeamLiveRoom } from '@/lib/teamliveApi';

const STORE = 'lexis_teamlive_room';
const errCode = (e: unknown) => (e as { response?: { data?: { detail?: unknown } } })?.response?.data?.detail;
const BOX = 'rounded-2xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-4';
const BTN = 'w-full rounded-2xl bg-indigo-600 px-4 py-3 font-extrabold text-white disabled:opacity-50';
const GHOST = 'w-full rounded-2xl border border-gray-200 dark:border-slate-700 px-4 py-3 font-extrabold text-gray-700 dark:text-slate-200';
const MUTED = 'text-center text-sm text-gray-500 dark:text-slate-400';
const INPUT = 'w-full rounded-2xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-3 text-gray-900 dark:text-slate-100';

function Chips<T extends string | number>({ label, value, options, onChange }: { label: string; value: T; options: [T, string][]; onChange: (v: T) => void }) {
  return (
    <div className="space-y-1.5">
      <p className="text-xs font-extrabold text-gray-400 dark:text-slate-500">{label}</p>
      <div className="flex flex-wrap gap-2">
        {options.map(([v, text]) => (
          <button key={String(v)} type="button" aria-pressed={v === value} onClick={() => onChange(v)}
            className={`rounded-full border px-3.5 py-2 text-sm font-bold ${v === value ? 'border-indigo-600 bg-indigo-600 text-white' : 'border-gray-200 dark:border-slate-700 text-gray-800 dark:text-slate-100'}`}>
            {text}
          </button>
        ))}
      </div>
    </div>
  );
}

export default function TeamLivePage() {
  const { locale } = useLocale();
  const t = phoneT(locale);
  const tt = teamliveT(locale);
  const qc = useQueryClient();
  // Sayfa yenilenirse odada kal.
  const [code, setCode] = useState<string | null>(() => {
    if (typeof window === 'undefined') return null;
    try { return window.sessionStorage.getItem(STORE); } catch { return null; }
  });
  const [joinCode, setJoinCode] = useState('');
  const [level, setLevel] = useState<TeamLiveLevel>('beginner');
  const [bots, setBots] = useState(1);
  const [teams, setTeams] = useState(2);
  const [teacher, setTeacher] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const remember = (next: string | null) => {
    setCode(next);
    try { if (next) window.sessionStorage.setItem(STORE, next); else window.sessionStorage.removeItem(STORE); } catch { /* depolama kapalı */ }
  };

  const q = useQuery({ queryKey: ['teamlive', code], queryFn: () => teamliveApi.get(code as string), enabled: !!code, refetchInterval: (x) => (x.state.data?.status === 'done' ? false : 1000), gcTime: 0 });
  const room = code ? q.data : undefined;
  const run = useMutation({
    mutationFn: (fn: () => Promise<TeamLiveRoom>) => fn(),
    onSuccess: (r) => { setError(null); qc.setQueryData(['teamlive', r.code], r); remember(r.code); },
    onError: (e) => setError(phoneError(t, errCode(e))),
  });
  const act = (fn: () => Promise<TeamLiveRoom>) => { setError(null); run.mutate(fn); };
  const leave = () => {
    if (code) void teamliveApi.leave(code).catch(() => {});
    remember(null); setError(null);
  };
  const nameOf = (pid: string | null | undefined) => room?.players.find((p) => p.pid === pid)?.name ?? '';
  const teamName = (id: number) => teamFill(tt.team, { n: id + 1 });
  const canStart = !!room && room.players.filter((p) => !p.teacher).length >= 1 && room.players.filter((p) => !p.teacher).length + room.bots >= 2;

  const LABEL = 'text-xs font-extrabold text-gray-400 dark:text-slate-500';

  return (
    <div className="mx-auto w-full max-w-2xl space-y-4 p-4 md:p-8">
      <header>
        <h1 className="text-2xl font-extrabold text-gray-900 dark:text-slate-100">🤝 {tt.title}</h1>
        <p className="text-sm text-gray-500 dark:text-slate-400">{tt.subtitle}</p>
      </header>
      {error && <p role="alert" className="font-bold text-red-600">{error}</p>}

      {!code ? (
        <>
          <p className="text-sm text-gray-600 dark:text-slate-300">{tt.how}</p>
          <section className={`${BOX} space-y-2`}>
            <h2 className="font-extrabold text-gray-900 dark:text-slate-100">{t.join}</h2>
            <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); if (joinCode.trim().length >= 4) act(() => teamliveApi.join(joinCode.trim())); }}>
              <input value={joinCode} onChange={(e) => setJoinCode(e.target.value.toUpperCase())} placeholder={t.codePh} aria-label={t.codePh} maxLength={8} className={INPUT} />
              <button type="submit" disabled={joinCode.trim().length < 4 || run.isPending} className="rounded-2xl bg-indigo-600 px-5 font-extrabold text-white disabled:opacity-50">{t.joinBtn}</button>
            </form>
          </section>
          <section className={`${BOX} space-y-4`}>
            <h2 className="font-extrabold text-gray-900 dark:text-slate-100">{t.create}</h2>
            <Chips label={t.level} value={level} onChange={setLevel} options={[['beginner', t.levelA], ['intermediate', t.levelB], ['advanced', t.levelC]]} />
            <Chips label={`🤖 ${t.bots}`} value={bots} onChange={setBots} options={[[0, '0'], [1, '1'], [2, '2'], [4, '4'], [6, '6']]} />
            <Chips label={tt.teams} value={teams} onChange={setTeams} options={[[2, '2'], [3, '3'], [4, '4']]} />
            <Chips label={tt.teacher} value={teacher} onChange={setTeacher} options={[[0, '—'], [1, '🧑‍🏫']]} />
            {teacher === 1 && <p className={MUTED}>{tt.teacherHint}</p>}
            <button type="button" className={BTN} disabled={run.isPending} onClick={() => act(() => teamliveApi.create({ level, bots, teams, teacher: teacher === 1 }))}>{t.create}</button>
          </section>
        </>
      ) : !room ? (
        <>
          <p className={MUTED}>{q.isError ? t.errGeneric : '…'}</p>
          <button type="button" className={GHOST} onClick={leave}>{t.leave}</button>
        </>
      ) : (
        <>
          {room.status === 'lobby' && (
            <>
              <button type="button" className={`${BOX} w-full text-center`} onClick={() => { void navigator.clipboard?.writeText(room.code); }}>
                <span className={`block ${MUTED}`}>{t.roomCode}</span>
                <span className="block text-4xl font-extrabold tracking-[0.3em] text-indigo-600">{room.code}</span>
                <span className={`block ${MUTED}`}>{t.shareCode} 📋</span>
              </button>
              {room.me.host ? (
                <>
                  <button type="button" className={BTN} disabled={!canStart || run.isPending} onClick={() => act(() => teamliveApi.start(room.code))}>{t.start}</button>
                  {!canStart && <p className={MUTED}>{t.needPlayers}</p>}
                </>
              ) : <p className={MUTED}>{t.waitHost}</p>}
            </>
          )}

          {room.status !== 'lobby' && (
            <>
              {room.status === 'play' && <p className="text-center font-extrabold text-gray-900 dark:text-slate-100">⏱ {room.seconds_left ?? 0}{room.me.team != null ? ` · ${teamName(room.me.team)}` : ''}</p>}
              {room.status === 'done' && <p className="text-center text-xl font-extrabold text-gray-900 dark:text-slate-100">{room.winner != null ? `🏆 ${teamFill(tt.winner, { team: teamName(room.winner) })}` : tt.draw}</p>}
              {room.teams.map((team) => (
                <div key={team.id} className={`${BOX} space-y-1.5 ${team.id === room.me.team ? '!border-indigo-600' : ''}`}>
                  <div className="flex justify-between font-extrabold">
                    <span className="text-gray-900 dark:text-slate-100">{teamName(team.id)}</span>
                    <span className="text-indigo-600">{teamFill(tt.chainGoal, { n: room.status === 'done' ? team.best : team.chain, total: room.target })}</span>
                  </div>
                  <div className="flex gap-1">
                    {Array.from({ length: room.target }, (_, i) => <span key={i} className={`h-2.5 flex-1 rounded ${i < (room.status === 'done' ? team.best : team.chain) ? 'bg-indigo-600' : 'bg-gray-200 dark:bg-slate-700'}`} />)}
                  </div>
                  <p className="text-xs text-gray-500">{room.players.filter((p) => p.team === team.id && !p.left).map((p) => `${p.name} (${teamFill(tt.right, { n: p.right })})`).join(', ')}</p>
                  {team.mistake && room.status === 'play' && (team.id === room.me.team || room.me.team == null) && (
                    <p className="text-xs font-bold text-red-600">{teamFill(tt.reset, { x: nameOf(team.mistake.by), word: team.mistake.prompt, answer: team.mistake.answer })}</p>
                  )}
                </div>
              ))}
              {room.status === 'play' && room.me.question && (
                <>
                  <div className={`${BOX} space-y-1.5 text-center`}>
                    <p dir="auto" className="text-2xl font-extrabold text-gray-900 dark:text-slate-100">{room.me.question.prompt}</p>
                    <p className={MUTED}>{tt.hint}</p>
                  </div>
                  {room.me.question.options.length === 0 && <p className={MUTED}>{tt.noAnswer}</p>}
                  {room.me.question.options.map((option, i) => (
                    <button key={option} type="button" dir="auto" className={GHOST} disabled={run.isPending} onClick={() => { const q2 = room.me.question; if (q2) act(() => teamliveApi.answer(room.code, q2.qn, i)); }}>{option}</button>
                  ))}
                </>
              )}
            </>
          )}

          {room.status === 'lobby' && (
            <div className="space-y-2">
              <p className={LABEL}>{t.players}</p>
              {room.players.map((p) => (
                <div key={p.pid} className={BOX}>
                  <p className="font-bold text-gray-900 dark:text-slate-100">{p.teacher ? '🧑‍🏫 ' : '👤 '}{p.name}{p.pid === room.me.pid ? ` (${t.you})` : ''}</p>
                </div>
              ))}
              {room.bots > 0 && <p className={MUTED}>🤖 × {room.bots}</p>}
            </div>
          )}

          <button type="button" className={room.status === 'done' ? BTN : GHOST} onClick={leave}>{room.status === 'done' ? t.again : t.leave}</button>
        </>
      )}
    </div>
  );
}
