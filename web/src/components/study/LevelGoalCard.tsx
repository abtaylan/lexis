'use client';

// web/src/components/study/LevelGoalCard.tsx
//
// "Hedefine Giden Yol" karti (27 Aralik 2026 yeniden tasarim): kapali halde
// yalnizca yuzde, egilim cizgisi ve seviye seridi; tiklayinca dort olcut ve
// sonraki adim acilir. Mobil ikizi: mobile/src/components/LevelGoalCard.tsx.

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ChevronDown, ChevronUp } from 'lucide-react';
import type { Locale } from '@/lib/i18n';
import type { LevelGoal } from '@/lib/api';
import { LEVEL_GOAL_STRINGS, fillTpl } from './levelGoalStrings';

const CEFR_ORDER = ['a1', 'a2', 'b1', 'b2', 'c1', 'c2'];
const CHART_W = 130;
const CHART_H = 46;

interface Progress {
  percent: number;
  status: 'new' | 'fresh' | 'fading' | 'stale';
  days_inactive: number | null;
  delta_7d: number;
  trend: number[];
  vocab: { pct: number; known: number; required: number; due: number };
  accuracy: { pct: number; correct: number; total: number; more_needed: number; last_answer_days: number | null };
  consistency: { pct: number; active_days: number; window: number };
  program: { pct: number; done: number; due: number } | null;
}

function TrendLine({ values, color }: { values: number[]; color: string }) {
  if (values.length < 2) return null;
  const min = Math.min(...values);
  const span = Math.max(10, Math.max(...values) - min);
  const points = values.map((v, i) => ({
    x: 4 + (i * (CHART_W - 8)) / (values.length - 1),
    y: CHART_H - 4 - ((v - min) / span) * (CHART_H - 8),
  }));
  const last = points[points.length - 1];
  return (
    <svg width={CHART_W} height={CHART_H} aria-hidden="true" className="shrink-0">
      <polyline
        points={points.map((p) => `${p.x},${p.y}`).join(' ')}
        fill="none"
        stroke={color}
        strokeWidth={2.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx={last.x} cy={last.y} r={3.5} fill={color} />
    </svg>
  );
}

function Bar({ pct, color }: { pct: number; color: string }) {
  return (
    <div className="h-1.5 w-full rounded-full bg-gray-100 dark:bg-slate-800 overflow-hidden">
      <div className="h-full rounded-full transition-all" style={{ width: `${Math.max(0, Math.min(100, pct))}%`, backgroundColor: color }} />
    </div>
  );
}

function MetricRow({ label, pct, detail, color }: { label: string; pct: number | null; detail: string; color: string }) {
  return (
    <div className="border-t border-gray-100 dark:border-slate-800 py-2.5 flex flex-col gap-1.5">
      <div className="flex justify-between text-[13px] font-semibold text-gray-900 dark:text-slate-100">
        <span>{label}</span>
        <span>{pct === null ? '—' : `%${pct}`}</span>
      </div>
      <Bar pct={pct ?? 0} color={color} />
      <p className="text-xs text-gray-500 dark:text-slate-400">{detail}</p>
    </div>
  );
}

const CARD = 'bg-white dark:bg-slate-900 rounded-2xl border border-gray-100 dark:border-slate-800 shadow-sm p-4';

export function LevelGoalCard({
  goal,
  locale,
  onSetTarget,
  settingTarget,
  forceShowPicker,
  onRequestChangeTarget,
}: {
  goal: LevelGoal;
  locale: Locale;
  onSetTarget: (targetLevel: string) => void;
  settingTarget?: boolean;
  // "Hedefi değiştir" linkine basılınca dashboard bunu true yapıp seçim
  // kutusunu (needs_target ile AYNI UI) tekrar gösterir -- backend'e
  // ayrı bir "hedefi temizle" isteği atmadan, sadece client-side.
  forceShowPicker?: boolean;
  onRequestChangeTarget?: () => void;
}) {
  const router = useRouter();
  const s = LEVEL_GOAL_STRINGS[locale] ?? LEVEL_GOAL_STRINGS.en;
  const currentIdx = goal.current_level ? CEFR_ORDER.indexOf(goal.current_level) : -1;
  const [picked, setPicked] = useState(goal.target_level ?? goal.suggested_target_level ?? '');
  const [open, setOpen] = useState(false);

  // Seviye tespit yapilmadiysa kart gosterilmez (dashboard uyarisi var).
  if (!goal.available) return null;

  if (goal.needs_target || forceShowPicker) {
    const options = CEFR_ORDER.filter((_, i) => i > currentIdx);
    return (
      <div className={CARD}>
        <p className="text-sm font-bold text-gray-900 dark:text-slate-100">{s.needsTitle}</p>
        <p className="text-xs text-gray-400 dark:text-slate-500 mt-0.5">{s.needsDesc}</p>
        <div className="flex items-center gap-2 mt-3">
          <select
            value={picked}
            onChange={(e) => setPicked(e.target.value)}
            className="flex-1 text-sm rounded-xl border border-gray-200 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 px-3 py-2"
          >
            {options.map((lvl) => (
              <option key={lvl} value={lvl}>
                {lvl.toUpperCase()}
              </option>
            ))}
          </select>
          <button
            type="button"
            disabled={!picked || settingTarget}
            onClick={() => picked && onSetTarget(picked)}
            className="text-xs font-bold rounded-xl px-3 py-2 text-white shrink-0 disabled:opacity-50"
            style={{ backgroundColor: '#1D4ED8' }}
          >
            {settingTarget ? s.saving : s.setCta}
          </button>
        </div>
      </div>
    );
  }

  const percent = goal.percent ?? 0;
  const reached = percent >= 100;
  const p = (goal as LevelGoal & { progress?: Progress }).progress;
  const nextLevel = (goal as LevelGoal & { next_level?: string | null }).next_level;
  const stale = p?.status === 'stale';
  const faded = stale || p?.status === 'fading';
  const accent = reached ? '#3B6D11' : faded ? '#B45309' : '#1D4ED8';
  const goalLevel = (nextLevel ?? goal.target_level ?? '').toUpperCase();

  const chip = !p
    ? null
    : stale
      ? s.verify
      : p.status === 'fading'
        ? fillTpl(s.away, { n: p.days_inactive ?? 0 })
        : p.status === 'new'
          ? s.isNew
          : s.fresh;

  const startIdx = Math.max(0, CEFR_ORDER.indexOf(goal.placement_level ?? goal.current_level ?? 'a1'));
  const targetIdx = CEFR_ORDER.indexOf(goal.target_level ?? 'c2');
  const levels = CEFR_ORDER.slice(Math.min(startIdx, currentIdx), Math.max(targetIdx, currentIdx) + 1);

  const goStep = () => {
    if (p && !stale && p.accuracy.more_needed === 0 && p.vocab.due > 0) router.push('/flashcards');
    else router.push('/game?mode=multiple_choice');
  };
  const ctaLabel = !p
    ? s.ctaPractice
    : stale
      ? s.ctaVerify
      : p.accuracy.more_needed > 0
        ? fillTpl(s.ctaSolve, { n: p.accuracy.more_needed })
        : p.vocab.due > 0
          ? s.ctaReview
          : s.ctaPractice;

  return (
    <div className={CARD}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        title={open ? s.hide : s.show}
        className="w-full text-start flex flex-col gap-2"
      >
        <span className="flex items-center justify-between gap-2">
          <span className="flex-1 text-sm font-bold text-gray-900 dark:text-slate-100">{fillTpl(s.title, { level: goalLevel })}</span>
          {chip && (
            <span
              className="text-[11px] font-bold rounded-md px-2 py-0.5"
              style={{ backgroundColor: faded ? '#FEF3C7' : '#E6F1FB', color: faded ? '#92400E' : '#185FA5' }}
            >
              {chip}
            </span>
          )}
          {open ? <ChevronUp size={18} className="text-gray-400" /> : <ChevronDown size={18} className="text-gray-400" />}
        </span>

        <span className="flex items-end justify-between gap-2">
          <span className="flex flex-col">
            <span className="text-4xl font-extrabold text-gray-900 dark:text-slate-100">%{percent}</span>
            {reached ? (
              <span className="text-xs" style={{ color: '#3B6D11' }}>{s.reached}</span>
            ) : (
              p && (
                <span className="text-xs text-gray-500 dark:text-slate-400">
                  {fillTpl(s.delta, { d: p.delta_7d > 0 ? `+${p.delta_7d}` : p.delta_7d })}
                </span>
              )
            )}
          </span>
          {p && <TrendLine values={p.trend} color={accent} />}
        </span>

        <span className="flex gap-[3px]">
          {levels.map((lvl) => {
            const i = CEFR_ORDER.indexOf(lvl);
            const fillPct = i <= currentIdx ? 100 : i === currentIdx + 1 ? percent : 0;
            return (
              <span key={lvl} className="flex-1 flex flex-col gap-1">
                <Bar pct={fillPct} color={accent} />
                <span
                  className={`text-[11px] ${lvl === goal.current_level ? 'font-extrabold text-gray-900 dark:text-slate-100' : 'text-gray-500 dark:text-slate-400'}`}
                >
                  {lvl === goal.target_level ? `${lvl.toUpperCase()} ${s.goal}` : lvl.toUpperCase()}
                </span>
              </span>
            );
          })}
        </span>
      </button>

      {open && (
        <div className="mt-3">
          {stale && (
            <p className="text-[13px] rounded-xl p-3 mb-3" style={{ backgroundColor: '#FFFBEB', color: '#78350F' }}>
              {s.staleNote}
            </p>
          )}
          {p && (
            <>
              <MetricRow
                label={s.vocab}
                pct={p.vocab.pct}
                detail={p.vocab.due > 0 ? fillTpl(s.due, { n: p.vocab.due }) : fillTpl(s.vocabDetail, { known: p.vocab.known, required: p.vocab.required })}
                color={accent}
              />
              <MetricRow
                label={s.accuracy}
                pct={p.accuracy.pct}
                detail={[
                  fillTpl(s.accDetail, { correct: p.accuracy.correct, total: p.accuracy.total }),
                  stale && p.accuracy.last_answer_days !== null
                    ? fillTpl(s.lastAnswer, { n: p.accuracy.last_answer_days })
                    : p.accuracy.more_needed > 0
                      ? fillTpl(s.more, { n: p.accuracy.more_needed })
                      : '',
                ]
                  .filter(Boolean)
                  .join(' · ')}
                color={accent}
              />
              <MetricRow
                label={s.consistency}
                pct={p.consistency.pct}
                detail={fillTpl(s.consDetail, { n: p.consistency.active_days, window: p.consistency.window })}
                color={accent}
              />
              <MetricRow
                label={s.program}
                pct={p.program ? p.program.pct : null}
                detail={p.program ? fillTpl(s.progDetail, { done: p.program.done, due: p.program.due }) : s.noProgram}
                color={accent}
              />
            </>
          )}
          {!reached && (
            <button type="button" onClick={goStep} className="w-full rounded-xl py-3 text-sm font-bold text-white mt-2" style={{ backgroundColor: '#1D4ED8' }}>
              {ctaLabel}
            </button>
          )}
          <button
            type="button"
            onClick={() => onRequestChangeTarget?.()}
            className="w-full text-xs font-semibold text-gray-400 dark:text-slate-500 hover:text-gray-600 dark:hover:text-slate-300 mt-3"
          >
            {s.changeTarget}
          </button>
        </div>
      )}
    </div>
  );
}
