'use client';

// Öğrenci: sınıfın ders programı + çalışma programı (Ödevlerim ve Program sayfalarında). Sınıfı yoksa hiçbir şey göstermez.
import { useEffect, useState } from 'react';
import { teachApi, type TeachLesson, type TeachStudyPlan } from '@/lib/teachApi';
import { examCalendarApi } from '@/lib/api';
import { useLocale } from '@/lib/i18n';
import { teachLinkT } from '@/lib/teachLinkStrings';
import { daysLeft, todayIso, weekdayName } from '@/lib/teachDates';
import { Panel, fmtDate, ghostBtn, useTeachT } from '@/components/teach/ui';

const SECTION_NAMES: Record<'tr' | 'en', Record<string, string>> = {
  tr: { vocab: 'Kelime', grammar: 'Dil bilgisi', vocab_grammar: 'Kelime ve dil bilgisi', cloze: 'Cloze test', sentence_completion: 'Cümle tamamlama', translation_en_tr: 'Çeviri (Yabancı→TR)', translation_tr_en: 'Çeviri (TR→Yabancı)', reading: 'Okuduğunu anlama', dialogue: 'Diyalog tamamlama', close_meaning: 'Yakın anlamlı cümle', paragraph_completion: 'Paragraf tamamlama', irrelevant_sentence: 'Anlam bütünlüğünü bozan cümle' },
  en: { vocab: 'Vocabulary', grammar: 'Grammar', vocab_grammar: 'Vocabulary & grammar', cloze: 'Cloze test', sentence_completion: 'Sentence completion', translation_en_tr: 'Translation (to Turkish)', translation_tr_en: 'Translation (from Turkish)', reading: 'Reading', dialogue: 'Dialogue completion', close_meaning: 'Closest meaning', paragraph_completion: 'Paragraph completion', irrelevant_sentence: 'Irrelevant sentence' },
};

export function ClassProgram({ onAdded }: { onAdded?: () => void }) {
  const { t, locale } = useTeachT();
  const [data, setData] = useState<{ lessons: TeachLesson[]; plans: TeachStudyPlan[] } | null>(null);
  const [msg, setMsg] = useState<Record<string, string>>({});
  const uiLocale = useLocale().locale;
  const x = teachLinkT(uiLocale);
  const sectionNames = SECTION_NAMES[uiLocale === 'tr' ? 'tr' : 'en'];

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
          {p.focus && (
            <div className="mb-3 rounded-xl bg-amber-50 p-3 text-sm text-slate-700 dark:bg-amber-950/30 dark:text-slate-300">
              <p className="font-bold">{x.focusTitle}</p>
              {p.focus.words.length > 0 && <p><b>{x.focusWords}:</b> {p.focus.words.join(', ')}</p>}
              {p.focus.sections.length > 0 && <p><b>{x.focusSections}:</b> {p.focus.sections.map((s) => `${sectionNames[s.category] ?? s.category} (%${s.pct})`).join(', ')}</p>}
            </div>
          )}
          <button type="button" className={ghostBtn} onClick={() => addToMine(p)}>{t.addToMyPlan}</button>
          {msg[p.class_id] && <span className="ml-2 text-xs font-semibold text-slate-500">{msg[p.class_id]}</span>}
        </Panel>
      ))}
    </div>
  );
}
