'use client';

// Olta Düellosu oyun alanı (mode='fishing') — web.
// Bekleme odası duels/[id]/page.tsx'te; tur başladıktan sonra (active) ve maç
// bitince (finished) bu bileşen devralır. Tur durumu 700 ms'de bir sorgulanır
// (polling; Realtime sonraki iyileştirme). Karar her zaman SUNUCUDA:
// ilk doğru cevap balığı tutar, yanlış cevap oltayı 1,8 sn dolandırır.
// Backend: duels.py::submit_round_fish / services/fishing_config.py

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { AxiosError } from 'axios';
import { Trophy, Timer, Fish as FishIcon } from 'lucide-react';
import { duelsApi, fishingApi } from '@/lib/api';
import { fishStrings } from '@/lib/fishingStrings';
import { useLocale } from '@/lib/i18n';
import type { DuelRoundPublic, DuelStatusResponse, FishKind } from '@/types';
import FishingScene, { type ScenePhase } from './FishingScene';
import { playCatch, playOpponentCatch, playTangle } from './fishingSound';

const POLL_MS = 700;
const ADVANCE_AFTER_CATCH_MS = 2200;
const ADVANCE_AFTER_GONE_MS = 1300;

interface Props {
  duel: DuelStatusResponse;
  userId?: string;
  /** Üst sayfanın durum çekimi (maç bittiğinde/odadan çıkıldığında çağrılır). */
  onRefresh: () => void;
}

export default function FishingArena({ duel, userId, onRefresh }: Props) {
  const router = useRouter();
  const { locale } = useLocale();
  const t = fishStrings(locale);

  const [round, setRound] = useState<DuelRoundPublic | null>(null);
  const [now, setNow] = useState(() => Date.now());
  const [clockOffset, setClockOffset] = useState(0); // sunucu - istemci (ms)
  const [lockUntilMs, setLockUntilMs] = useState<number | null>(null);
  const [wrongOpt, setWrongOpt] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [replaying, setReplaying] = useState(false);
  const roundIndexRef = useRef<number | null>(null);
  const soundedRoundRef = useRef<number | null>(null);
  const finished = duel.status === 'finished';

  // ── tur durumu (polling) ──
  useEffect(() => {
    if (finished) return;
    let stop = false;
    const tick = async () => {
      try {
        let r = await duelsApi.getCurrentRound(duel.id);
        if (!r.started_at) r = await duelsApi.beginRound(duel.id);
        if (stop) return;
        if (r.server_now) setClockOffset(new Date(r.server_now).getTime() - Date.now());
        if (roundIndexRef.current !== r.round_index) {
          roundIndexRef.current = r.round_index;
          setWrongOpt(null);
          setLockUntilMs(null);
        }
        if (r.lock_until) setLockUntilMs(new Date(r.lock_until).getTime());
        setRound(r);
      } catch (err) {
        // 400 = düello artık aktif değil (bitti) → üst sayfa durumu yenilesin
        if (err instanceof AxiosError && err.response?.status === 400) onRefresh();
      }
    };
    void tick();
    const id = setInterval(tick, POLL_MS);
    return () => {
      stop = true;
      clearInterval(id);
    };
  }, [duel.id, finished, onRefresh]);

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 150);
    return () => clearInterval(id);
  }, []);

  // ── türetilmiş durum ──
  const serverNow = now + clockOffset;
  const endsMs = round?.ends_at ? new Date(round.ends_at).getTime() : null;
  const expired = endsMs !== null && serverNow > endsMs;
  const hasWinner = !!round?.winner_id;
  const over = hasWinner || expired;
  const locked = lockUntilMs !== null && lockUntilMs > serverNow;
  const secondsLeft = endsMs !== null ? Math.max(0, Math.ceil((endsMs - serverNow) / 1000)) : null;
  const matchMs = round?.match_ends_at ? new Date(round.match_ends_at).getTime() : null;
  const matchSecondsLeft = matchMs !== null ? Math.max(0, Math.ceil((matchMs - serverNow) / 1000)) : null;
  const iWon = hasWinner && round?.winner_id === userId;
  const roundIndex = round?.round_index;

  const phase: ScenePhase = hasWinner ? (iWon ? 'me-catch' : 'opp-catch') : expired ? 'gone' : locked ? 'tangled' : 'idle';

  // ses: tur sonucu bir kez çalınır
  useEffect(() => {
    if (roundIndex === undefined || !hasWinner || soundedRoundRef.current === roundIndex) return;
    soundedRoundRef.current = roundIndex;
    if (iWon) playCatch();
    else playOpponentCatch();
  }, [roundIndex, hasWinner, iWon]);

  // tur bitince (balık tutuldu/kaçtı) kısa bir gösterimden sonra sıradaki tura geç
  useEffect(() => {
    if (finished || roundIndex === undefined || !over) return;
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout>;
    const attempt = async () => {
      if (cancelled) return;
      try {
        const st = await duelsApi.advanceRound(duel.id);
        if (st.status === 'finished') onRefresh();
      } catch {
        // diğer istemci zaten ilerletmiş olabilir; poll yeni turu getirir
      }
      if (!cancelled) timer = setTimeout(attempt, 1500);
    };
    timer = setTimeout(attempt, hasWinner ? ADVANCE_AFTER_CATCH_MS : ADVANCE_AFTER_GONE_MS);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [duel.id, finished, roundIndex, over, hasWinner, onRefresh]);

  const handlePick = async (opt: string) => {
    if (!round || busy || over || locked) return;
    setBusy(true);
    try {
      const res = await duelsApi.fish(duel.id, opt);
      if (res.locked && res.lock_until) {
        setLockUntilMs(new Date(res.lock_until).getTime());
        setWrongOpt(opt);
        playTangle();
      } else if (res.caught || res.round_over) {
        setRound((prev) =>
          prev
            ? {
                ...prev,
                winner_id: res.winner_id ?? prev.winner_id,
                correct_option: res.correct_option ?? prev.correct_option,
              }
            : prev,
        );
      }
    } catch {
      // 400 (süre doldu / tur bitti): sonraki poll durumu getirir
    } finally {
      setBusy(false);
    }
  };

  // ── skorlar ──
  const me = duel.participants.find((p) => p.user_id === userId);
  const opp = duel.participants.find((p) => p.user_id !== userId);
  const myScore = round?.scores?.[userId ?? ''] ?? me?.score ?? 0;
  const oppScore = round?.scores?.[opp?.user_id ?? ''] ?? opp?.score ?? 0;
  const initial = (name?: string | null) => (name || '?').trim()[0]?.toUpperCase() ?? '?';

  // ── maç bitti ──
  if (finished) {
    const mine = me?.score ?? 0;
    const theirs = opp?.score ?? 0;
    const title = mine > theirs ? t.wonTitle : mine < theirs ? t.lostTitle : t.drawTitle;
    const stage = duel.roadmap_stage ?? null;
    const node = duel.roadmap_node ?? null;
    const replay = async () => {
      if (!stage || !node) return;
      setReplaying(true);
      try {
        const d = await fishingApi.play(stage, node);
        router.push(`/duels/${d.id}`);
      } catch {
        setReplaying(false);
      }
    };
    return (
      <div className="max-w-2xl mx-auto p-4 md:p-8 space-y-4">
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-gray-100 dark:border-slate-800 shadow-sm p-5 space-y-4 text-center">
          <Trophy className="w-10 h-10 mx-auto text-amber-500" />
          <h2 className="text-xl font-bold text-gray-900 dark:text-slate-100">{title}</h2>
          <div className="space-y-1 text-left">
            {[...duel.participants].sort((a, b) => b.score - a.score).map((p, i) => (
              <div key={p.user_id} className="flex items-center justify-between px-3 py-2 rounded-lg bg-gray-50 dark:bg-slate-800">
                <span className="flex items-center gap-2 text-sm text-gray-700 dark:text-slate-300">
                  <span className="text-xs text-gray-400 w-4">{i + 1}.</span>
                  {p.username || p.user_id.slice(0, 8)} {p.user_id === userId && `(${t.youLabel})`}
                </span>
                <span className="font-semibold text-gray-900 dark:text-slate-100 tabular-nums">
                  {p.score} {t.ptsLabel}
                </span>
              </div>
            ))}
          </div>
          {stage ? (
            <div className="flex flex-col sm:flex-row gap-2">
              <button
                type="button"
                onClick={() => router.push('/fishing')}
                className="flex-1 px-4 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium"
              >
                {t.backToRoadmap}
              </button>
              <button
                type="button"
                disabled={replaying}
                onClick={replay}
                className="flex-1 px-4 py-2.5 rounded-lg border border-gray-200 dark:border-slate-700 text-gray-700 dark:text-slate-200 text-sm font-medium disabled:opacity-50"
              >
                {t.replayBtn}
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => router.push('/duels')}
              className="w-full px-4 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium"
            >
              {t.backToLobby}
            </button>
          )}
        </div>
      </div>
    );
  }

  const kind: FishKind = (round?.fish_kind as FishKind) ?? 'small';
  const fishName = { small: t.fishSmall, medium: t.fishMedium, big: t.fishBig, golden: t.fishGolden }[kind];
  const oppName = opp?.username || t.opponentLabel;

  let status = '';
  if (round) {
    if (hasWinner) status = iWon ? t.caughtYouTpl.replace('{n}', String(round.fish_points ?? 0)) : t.caughtOppTpl.replace('{name}', oppName);
    else if (expired) status = t.fishGone;
    else if (locked) status = t.tangled;
  }

  return (
    <div className="max-w-2xl mx-auto p-4 md:p-8 space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-sm font-semibold text-gray-700 dark:text-slate-200">
          <FishIcon className="w-4 h-4 text-blue-500" />
          {t.fishCountTpl.replace('{n}', String(round?.fish_caught ?? 0)).replace('{target}', String(round?.fish_target ?? 10))}
        </div>
        <div className="flex items-center gap-3 text-sm tabular-nums text-gray-500 dark:text-slate-400">
          {matchSecondsLeft !== null && (
            <span className="flex items-center gap-1">
              <Timer className="w-4 h-4" />
              {Math.floor(matchSecondsLeft / 60)}:{String(matchSecondsLeft % 60).padStart(2, '0')}
            </span>
          )}
          {secondsLeft !== null && !over && (
            <span className="font-bold text-blue-600 dark:text-blue-400">{secondsLeft}s</span>
          )}
        </div>
      </div>

      <FishingScene
        phase={phase}
        fishKind={kind}
        roundKey={roundIndex ?? 0}
        myInitial={initial(me?.username)}
        oppInitial={initial(opp?.username)}
        myScore={myScore}
        oppScore={oppScore}
        ariaLabel={t.title}
      />

      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-gray-100 dark:border-slate-800 shadow-sm p-4 space-y-3">
        {!round ? (
          <p className="text-sm text-gray-400 dark:text-slate-500 text-center py-6">{t.waitingOpponent}</p>
        ) : (
          <>
            <div className="flex items-center justify-between text-xs text-gray-400 dark:text-slate-500">
              <span>{fishName} · +{round.fish_points}</span>
              <span>{me?.username} ({t.youLabel})</span>
            </div>
            <p className="text-base font-medium text-gray-900 dark:text-slate-100 text-center py-1">{round.definition}</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {(round.options ?? []).map((opt) => {
                const isCorrect = over && round.correct_option === opt;
                const isWrong = wrongOpt === opt && !over;
                let cls =
                  'border-gray-200 dark:border-slate-700 text-gray-800 dark:text-slate-200 hover:bg-blue-50 dark:hover:bg-slate-800 active:scale-[0.98]';
                if (isCorrect) cls = 'border-green-400 bg-green-50 text-green-700 dark:bg-green-500/10 dark:text-green-400';
                else if (isWrong) cls = 'border-red-400 bg-red-50 text-red-700 dark:bg-red-500/10 dark:text-red-400';
                return (
                  <button
                    key={opt}
                    type="button"
                    disabled={busy || over || locked}
                    onClick={() => handlePick(opt)}
                    className={`min-h-14 px-4 py-3 rounded-xl border-2 text-base font-semibold transition disabled:cursor-default disabled:opacity-70 ${cls}`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
            <p
              className={`text-sm text-center font-medium min-h-5 ${
                hasWinner && iWon ? 'text-green-600 dark:text-green-400' : locked ? 'text-red-500 dark:text-red-400' : 'text-gray-500 dark:text-slate-400'
              }`}
            >
              {status}
            </p>
          </>
        )}
      </div>
    </div>
  );
}
