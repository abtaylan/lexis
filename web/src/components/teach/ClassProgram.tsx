'use client';

// Öğrenci: sınıfın ders programı + çalışma programı (Ödevlerim ve Program sayfalarında). Sınıfı yoksa hiçbir şey göstermez.
import { useEffect, useState } from 'react';
import { teachApi, type TeachLesson, type TeachStudyPlan } from '@/lib/teachApi';
import { examCalendarApi } from '@/lib/api';
import { daysLeft, todayIso, weekdayName } from '@/lib/teachDates';
import { Panel, fmtDate, ghostBtn, useTeachT } from '@/components/teach/ui';

export function ClassProgram({ onAdded }: { onAdded?: () => void }) {
  const { t, locale } = useTeachT();
  const [data, setData] = useState<{ lessons: TeachLesson[]; plans: TeachStudyPlan[] } | null>(null);
  const [msg, setMsg] = useState<Record<string, string>>({});

  useEffect(() => {
    Promise.all([teachApi.myTimetable(), teachApi.myStudyPlans()])
      .then(([lessons, plans]) => setData({ lessons, plans }))
      .catch(() => setData(null));
  }, []);

  const addToMine = async (p: TeachStudyPlan) => {
    if (!window.confirm(t.replaceWarn)) return;
    try {
      await examCalendarApi.createPlan({
        ...(p.exam_calendar_id ? { exam_calendar_id: p.exam_calendar_id } : { custom_exam_name: p.exam_name, custom_exam_date: p.exam_at.slice(0, 10) }),
        start_date: p.start_date > todayIso() ? p.start_date : todayIso(),
        template_kind: 'custom',
        template_name: p.class_name ?? p.exam_name,
        items: p.items,
      });
      setMsg((m) => ({ ...m, [p.class_id]: t.added }));
      onAdded?.();
    } catch {
      setMsg((m) => ({ ...m, [p.class_id]: t.error }));
    }
  };

  if (!data || (data.lessons.length === 0 && data.plans.length === 0)) return null;
  return (
    <div className="space-y-4">
      {data.lessons.length > 0 && (
        <Panel title={t.timetable}>
          <ul className="space-y-1 text-sm text-slate-700 dark:text-slate-300">
            {data.lessons.map((l) => (
              <li key={l.id}><b>{weekdayName((l.weekday ?? 0) % 7, locale)}</b> · {l.start_time}–{l.end_time} · {l.title} · {l.class_name}{l.room ? ` · ${l.room}` : ''}</li>
            ))}
          </ul>
        </Panel>
      )}
      {data.plans.map((p) => (
        <Panel key={p.class_id} title={`${t.studyPlan} · ${p.class_name}`}>
          <p className="text-sm font-bold text-slate-800 dark:text-slate-100">{p.exam_name} · {fmtDate(p.exam_at, locale)} · {daysLeft(p.exam_at)} {t.daysLeft}</p>
          <ul className="my-2 space-y-1 text-sm text-slate-700 dark:text-slate-300">
            {[1, 2, 3, 4, 5, 6, 0].flatMap((d) => p.items.filter((i) => i.day_of_week === d)).map((i, n) => (
              <li key={n}><b>{weekdayName(i.day_of_week, locale)}</b> · {i.time_slot} · {i.activity} · {i.duration_min} {t.minutes}</li>
            ))}
          </ul>
          <button type="button" className={ghostBtn} onClick={() => addToMine(p)}>{t.addToMyPlan}</button>
          {msg[p.class_id] && <span className="ml-2 text-xs font-semibold text-slate-500">{msg[p.class_id]}</span>}
        </Panel>
      ))}
    </div>
  );
}
