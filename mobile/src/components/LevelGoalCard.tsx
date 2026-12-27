// src/components/LevelGoalCard.tsx
//
// "Hedefine Giden Yol" karti (27 Aralik 2026 yeniden tasarim): kapali halde
// yalnizca yuzde, egilim cizgisi ve seviye seridi; dokununca dort olcut ve
// sonraki adim acilir. Veri: GET/PATCH /me/level-goal. Web ikizi:
// web/src/components/study/LevelGoalCard.tsx.
import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import Svg, { Circle, Polyline } from 'react-native-svg';
import { ChevronDown, ChevronUp } from 'lucide-react-native';
import type { Locale } from '@/i18n/locales';
import type { LevelGoal } from '@/api/levelGoal';
import { useThemeColors } from '@/hooks/useThemeColors';
import { radius, spacing } from '@/constants/theme';
import { Card } from '@/components/ui/Card';
import { Bar } from '@/components/StudyProgramCard';
import { LEVEL_GOAL_STRINGS, fillTpl } from '@/components/levelGoalStrings';

type ThemeColors = ReturnType<typeof useThemeColors>;

const CEFR_ORDER = ['a1', 'a2', 'b1', 'b2', 'c1', 'c2'];
const CHART_W = 130;
const CHART_H = 46;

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
    <Svg width={CHART_W} height={CHART_H}>
      <Polyline
        points={points.map((p) => `${p.x},${p.y}`).join(' ')}
        fill="none"
        stroke={color}
        strokeWidth={2.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Circle cx={last.x} cy={last.y} r={3.5} fill={color} />
    </Svg>
  );
}

function MetricRow({ label, pct, detail, color, c }: { label: string; pct: number | null; detail: string; color: string; c: ThemeColors }) {
  return (
    <View style={[styles.metric, { borderTopColor: c.border }]}>
      <View style={styles.between}>
        <Text style={{ fontSize: 13, fontWeight: '600', color: c.text }}>{label}</Text>
        <Text style={{ fontSize: 13, fontWeight: '600', color: c.text }}>{pct === null ? '—' : `%${pct}`}</Text>
      </View>
      <Bar value={pct ?? 0} max={100} color={color} c={c} />
      <Text style={{ fontSize: 12, color: c.textMuted }}>{detail}</Text>
    </View>
  );
}

export function LevelGoalCard({
  goal,
  locale,
  onSetTarget,
  settingTarget,
}: {
  goal: LevelGoal;
  locale: Locale;
  onSetTarget: (targetLevel: string) => void;
  settingTarget?: boolean;
}) {
  const c = useThemeColors();
  const s = LEVEL_GOAL_STRINGS[locale] ?? LEVEL_GOAL_STRINGS.en;
  const currentIdx = goal.current_level ? CEFR_ORDER.indexOf(goal.current_level) : -1;
  const [picked, setPicked] = useState(goal.target_level ?? goal.suggested_target_level ?? '');
  const [showPicker, setShowPicker] = useState(false);
  const [open, setOpen] = useState(false);

  if (!goal.available) return null;

  if (goal.needs_target || showPicker) {
    const options = CEFR_ORDER.filter((_, i) => i > currentIdx);
    return (
      <Card style={{ marginTop: spacing.sm }}>
        <Text style={{ fontSize: 15, fontWeight: '700', color: c.text }}>{s.needsTitle}</Text>
        <Text style={{ fontSize: 12, color: c.textMuted, marginTop: 2 }}>{s.needsDesc}</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs, marginTop: spacing.sm }}>
          {options.map((lvl) => (
            <Pressable
              key={lvl}
              onPress={() => setPicked(lvl)}
              style={[
                styles.levelChip,
                { borderColor: picked === lvl ? c.primary : c.border, backgroundColor: picked === lvl ? c.primarySoft : 'transparent' },
              ]}
            >
              <Text style={{ fontSize: 13, fontWeight: '700', color: picked === lvl ? c.primary : c.text }}>{lvl.toUpperCase()}</Text>
            </Pressable>
          ))}
        </View>
        <Pressable
          disabled={!picked || settingTarget}
          onPress={() => {
            if (picked) {
              onSetTarget(picked);
              setShowPicker(false);
            }
          }}
          style={[styles.cta, { backgroundColor: c.primary, opacity: !picked || settingTarget ? 0.5 : 1 }]}
        >
          <Text style={styles.ctaText}>{settingTarget ? s.saving : s.setCta}</Text>
        </Pressable>
      </Card>
    );
  }

  const percent = goal.percent ?? 0;
  const reached = percent >= 100;
  const p = goal.progress;
  const stale = p?.status === 'stale';
  const faded = stale || p?.status === 'fading';
  const accent = reached ? c.success : faded ? c.warning : c.primary;
  const goalLevel = (goal.next_level ?? goal.target_level ?? '').toUpperCase();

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
    if (p && !stale && p.accuracy.more_needed === 0 && p.vocab.due > 0) router.push('/(app)/flashcards');
    else router.push({ pathname: '/(app)/game', params: { mode: 'multiple_choice' } });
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
    <Card style={{ marginTop: spacing.sm }}>
      <Pressable
        onPress={() => setOpen((v) => !v)}
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        accessibilityHint={open ? s.hide : s.show}
        style={{ gap: spacing.sm }}
      >
        <View style={styles.between}>
          <Text style={{ flex: 1, fontSize: 15, fontWeight: '700', color: c.text }}>{fillTpl(s.title, { level: goalLevel })}</Text>
          {!!chip && (
            <View style={[styles.statusChip, { backgroundColor: faded ? c.warningSoft : c.primarySoft }]}>
              <Text style={{ fontSize: 11, fontWeight: '700', color: faded ? c.warning : c.primary }}>{chip}</Text>
            </View>
          )}
          {open ? <ChevronUp size={20} color={c.textMuted} /> : <ChevronDown size={20} color={c.textMuted} />}
        </View>

        <View style={[styles.between, { alignItems: 'flex-end' }]}>
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 40, fontWeight: '800', color: c.text }}>%{percent}</Text>
            {reached ? (
              <Text style={{ fontSize: 12, color: c.success }}>{s.reached}</Text>
            ) : (
              !!p && (
                <Text style={{ fontSize: 12, color: p.delta_7d < 0 ? c.warning : c.textMuted }}>
                  {fillTpl(s.delta, { d: p.delta_7d > 0 ? `+${p.delta_7d}` : p.delta_7d })}
                </Text>
              )
            )}
          </View>
          {!!p && <TrendLine values={p.trend} color={accent} />}
        </View>

        <View>
          <View style={{ flexDirection: 'row', gap: 3 }}>
            {levels.map((lvl) => {
              const i = CEFR_ORDER.indexOf(lvl);
              const fillPct = i <= currentIdx ? 100 : i === currentIdx + 1 ? percent : 0;
              return (
                <View key={lvl} style={{ flex: 1, height: 6, borderRadius: 3, backgroundColor: c.border, overflow: 'hidden' }}>
                  <View style={{ width: `${fillPct}%`, height: '100%', backgroundColor: accent }} />
                </View>
              );
            })}
          </View>
          <View style={{ flexDirection: 'row', gap: 3, marginTop: 6 }}>
            {levels.map((lvl) => (
              <Text
                key={lvl}
                numberOfLines={1}
                style={{ flex: 1, fontSize: 11, color: lvl === goal.current_level ? c.text : c.textMuted, fontWeight: lvl === goal.current_level ? '800' : '400' }}
              >
                {lvl === goal.target_level ? `${lvl.toUpperCase()} ${s.goal}` : lvl.toUpperCase()}
              </Text>
            ))}
          </View>
        </View>
      </Pressable>

      {open && (
        <View style={{ marginTop: spacing.sm }}>
          {stale && (
            <View style={[styles.note, { backgroundColor: c.warningSoft }]}>
              <Text style={{ fontSize: 13, color: c.warning }}>{s.staleNote}</Text>
            </View>
          )}
          {!!p && (
            <>
              <MetricRow
                label={s.vocab}
                pct={p.vocab.pct}
                detail={p.vocab.due > 0 ? fillTpl(s.due, { n: p.vocab.due }) : fillTpl(s.vocabDetail, { known: p.vocab.known, required: p.vocab.required })}
                color={accent}
                c={c}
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
                c={c}
              />
              <MetricRow
                label={s.consistency}
                pct={p.consistency.pct}
                detail={fillTpl(s.consDetail, { n: p.consistency.active_days, window: p.consistency.window })}
                color={accent}
                c={c}
              />
              <MetricRow
                label={s.program}
                pct={p.program ? p.program.pct : null}
                detail={p.program ? fillTpl(s.progDetail, { done: p.program.done, due: p.program.due }) : s.noProgram}
                color={accent}
                c={c}
              />
            </>
          )}
          {!reached && (
            <Pressable onPress={goStep} style={[styles.cta, { backgroundColor: c.primary }]}>
              <Text style={styles.ctaText}>{ctaLabel}</Text>
            </Pressable>
          )}
          <Pressable onPress={() => setShowPicker(true)} style={{ marginTop: spacing.sm, paddingVertical: 4 }}>
            <Text style={{ fontSize: 12, fontWeight: '600', color: c.textMuted, textAlign: 'center' }}>{s.changeTarget}</Text>
          </Pressable>
        </View>
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  between: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: spacing.sm },
  statusChip: { borderRadius: radius.sm, paddingHorizontal: spacing.sm, paddingVertical: 3 },
  metric: { borderTopWidth: StyleSheet.hairlineWidth, paddingVertical: 10, gap: 6 },
  note: { borderRadius: radius.md, padding: spacing.sm, marginBottom: spacing.sm },
  levelChip: { borderWidth: 1, borderRadius: radius.sm, paddingHorizontal: spacing.md, paddingVertical: 8 },
  cta: { marginTop: spacing.sm, borderRadius: radius.md, paddingVertical: 12, alignItems: 'center' },
  ctaText: { color: '#fff', fontSize: 14, fontWeight: '700' },
});
