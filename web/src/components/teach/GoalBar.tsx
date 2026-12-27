'use client';

import type { TeachGoal } from '@/lib/teachApi';
import { useLocale } from '@/lib/i18n';
import { teachMotivationT } from '@/lib/teachMotivationStrings';
import { Progress, fmtDate, useTeachT } from '@/components/teach/ui';

export function GoalBar({ goal }: { goal: TeachGoal }) {
  const { locale } = useTeachT();
  const m = teachMotivationT(useLocale().locale);
  return (
    <div className="space-y-1">
      <div className="flex flex-wrap justify-between gap-2 text-sm font-bold text-slate-700 dark:text-slate-200">
        <span>🎯 {goal.title}</span>
        <span>{goal.done}/{goal.target}</span>
      </div>
      <Progress value={(goal.done / goal.target) * 100} color="#A21CAF" />
      <p className="text-xs text-slate-400">
        {goal.done >= goal.target ? m.reached : m.goalProgress}{goal.due ? ` · ${m.goalDue}: ${fmtDate(goal.due, locale)}` : ''}
      </p>
    </div>
  );
}
