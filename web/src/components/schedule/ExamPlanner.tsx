'use client';

// web/src/components/schedule/ExamPlanner.tsx
// 27 Aralık 2026: Program sayfasındaki "Sınav Hatırlatıcıları" yerine geçer.
// ÖSYM sınav takvimindeki sınavlar için canlı geri sayım (gün/saat/dk/sn), birden fazla sınav
// seçme, hazır ya da kendi şablonunu seçip başlangıç tarihinden sınav gününe kadar tarihli
// çalışma planı oluşturma. Veri: /exam-calendar (bkz. backend exam_calendar.py, migration 174).

import { useCallback, useEffect, useMemo, useState } from 'react';
import { CalendarClock, Check, ChevronDown, ChevronUp, ExternalLink, Loader2, Sparkles, Star, Trash2, X } from 'lucide-react';
import { examCalendarApi, scheduleApi } from '@/lib/api';
import { useLocale } from '@/lib/i18n';
import { getErrorMessage } from '@/lib/errors';
import type { ExamCalendarItem, ExamPlan, ExamPlanItem, ScheduleTemplate } from '@/types';

export interface PlanTemplate {
  id: string;
  name: string;
  desc: string;
  accent: string;
  items: ExamPlanItem[];
}

const STR = {
  tr: {
    title: 'Sınav Takvimi',
    sub: 'Tüm sınavlar (ÖSYM, JLPT, HSK, TOPIK, DELE, CELI, CILS) için kalan süre. Girmek istediğin sınav(lar)ı seç, şablonuna göre program otomatik oluşsun.',
    verify: 'ÖSYM takvimini aç',
    approx: 'saat yaklaşık, sınav kılavuzunda kesinleşir',
    all: 'Tümü',
    next: 'Sıradaki sınav',
    d: 'gün', h: 'saat', m: 'dk', s: 'sn',
    apply: 'Başvuru', late: 'Geç başvuru', result: 'Sonuç',
    hasPlan: 'Planım var',
    selected: 'sınav seçildi',
    customTitle: 'Listede yok mu? Kendi sınav tarihini ekle',
    customSub: 'IELTS, TOEFL, Goethe, TestDaF, DELF, TCF… sürekli tarihli sınavlar için tarihi sen gir.',
    customName: 'Sınav adı',
    customDate: 'Sınav tarihi',
    customGo: 'Devam et',
    customBad: 'Sınav adı ve gelecekte bir tarih gir.',
    create: 'Program oluştur',
    showAll: 'Tüm sınavları göster',
    showLess: 'Daha az göster',
    empty: 'Yaklaşan sınav bulunamadı.',
    loadErr: 'Sınav takvimi yüklenemedi.',
    wizTitle: 'Çalışma programını oluştur',
    step1: '1. Şablon seç',
    step2: '2. Başlangıç tarihi',
    ready: 'Hazır',
    mine: 'Benim',
    noMine: 'Henüz kendi şablonun yok. Program sayfasında bir haftalık program hazırlayıp "Şablon olarak kaydet" dersen burada görünür.',
    perWeek: 'etkinlik / hafta',
    startLabel: 'Programa başladığın gün',
    summary: 'Program {start} tarihinden sınav gününe kadar ({days} gün) oluşturulacak.',
    makePlan: 'Programı oluştur',
    creating: 'Oluşturuluyor…',
    plansTitle: 'Sınav Planlarım',
    daysLeft: 'gün kaldı',
    examDay: 'Sınav günü',
    today: 'Bugün',
    openPlan: 'Tarihli programı aç',
    closePlan: 'Kapat',
    showFull: 'Tüm programı göster',
    del: 'Planı sil',
    delConfirm: 'Bu sınav planı silinsin mi?',
    noItems: 'Bu gün için etkinlik yok',
    planBy: 'Şablon',
    weekdays: ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'],
    locale: 'tr-TR',
    pickTpl: 'Önce bir şablon seç.',
  },
  en: {
    title: 'Exam Calendar',
    sub: 'Time left for all exams (ÖSYM, JLPT, HSK, TOPIK, DELE, CELI, CILS). Pick the exam(s) you will take and a study plan is built from your template.',
    verify: 'Open the ÖSYM calendar',
    approx: 'time is approximate, confirmed in the exam guide',
    all: 'All',
    next: 'Next exam',
    d: 'days', h: 'hrs', m: 'min', s: 'sec',
    apply: 'Application', late: 'Late application', result: 'Results',
    hasPlan: 'Has plan',
    selected: 'exam(s) selected',
    customTitle: "Not listed? Add your own exam date",
    customSub: 'For rolling exams like IELTS, TOEFL, Goethe, TestDaF, DELF, TCF enter your own date.',
    customName: 'Exam name',
    customDate: 'Exam date',
    customGo: 'Continue',
    customBad: 'Enter an exam name and a future date.',
    create: 'Create plan',
    showAll: 'Show all exams',
    showLess: 'Show less',
    empty: 'No upcoming exams found.',
    loadErr: 'Could not load the exam calendar.',
    wizTitle: 'Create your study plan',
    step1: '1. Choose a template',
    step2: '2. Start date',
    ready: 'Ready-made',
    mine: 'Mine',
    noMine: 'You have no templates yet. Build a weekly schedule and tap "Save as template" and it will show up here.',
    perWeek: 'activities / week',
    startLabel: 'The day you start',
    summary: 'The plan will run from {start} to exam day ({days} days).',
    makePlan: 'Create plan',
    creating: 'Creating…',
    plansTitle: 'My Exam Plans',
    daysLeft: 'days left',
    examDay: 'Exam day',
    today: 'Today',
    openPlan: 'Open dated plan',
    closePlan: 'Close',
    showFull: 'Show full plan',
    del: 'Delete plan',
    delConfirm: 'Delete this exam plan?',
    noItems: 'Nothing scheduled',
    planBy: 'Template',
    weekdays: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
    locale: 'en-GB',
    pickTpl: 'Pick a template first.',
  },
};

const CODE_LABEL: Record<string, string> = { yds: 'YDS', yokdil: 'YÖKDİL', 'e-yds': 'e-YDS', 'e-yokdil': 'e-YÖKDİL', 'e-tep': 'e-TEP', jlpt: 'JLPT', hsk: 'HSK', topik: 'TOPIK', dele: 'DELE', celi: 'CELI', cils: 'CILS' };
const CUSTOM_EXAMS = ['IELTS', 'TOEFL', 'Goethe-Zertifikat', 'TestDaF', 'DELF/DALF', 'TCF', 'SIELE', 'DELE', 'CILS', 'CELI', 'CAPLE', 'Celpe-Bras', 'TORFL', 'NT2', 'Arabic Proficiency', 'JLPT', 'TOPIK', 'HSK'];
const CODE_COLOR: Record<string, string> = { yds: '#185FA5', yokdil: '#534AB7', 'e-yds': '#0F6E56', 'e-yokdil': '#9A3412', 'e-tep': '#B7791F', jlpt: '#BE185D', hsk: '#B91C1C', topik: '#0369A1', dele: '#C2410C', celi: '#15803D', cils: '#6D28D9' };

function parts(ms: number) {
  const t = Math.max(0, ms);
  const days = Math.floor(t / 86400000);
  const hours = Math.floor((t % 86400000) / 3600000);
  const mins = Math.floor((t % 3600000) / 60000);
  const secs = Math.floor((t % 60000) / 1000);
  return { days, hours, mins, secs };
}

// Europe/Istanbul takvim günü (UTC+3) -> 'YYYY-MM-DD'
function istanbulDay(iso: string): string {
  return new Date(new Date(iso).getTime() + 3 * 3600000).toISOString().slice(0, 10);
}

function ymd(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function dayDiff(a: string, b: string): number {
  return Math.round((new Date(`${b}T00:00:00`).getTime() - new Date(`${a}T00:00:00`).getTime()) / 86400000);
}

function Tile({ v, label, dark }: { v: number; label: string; dark?: boolean }) {
  return (
    <div className={`min-w-[58px] rounded-xl px-2 py-2 text-center ${dark ? 'bg-white/10' : 'bg-slate-50 dark:bg-slate-800'}`}>
      <p className={`text-xl font-extrabold tabular-nums leading-none ${dark ? 'text-white' : 'text-gray-900 dark:text-slate-100'}`}>{String(v).padStart(2, '0')}</p>
      <p className={`mt-1 text-[10px] uppercase tracking-wide ${dark ? 'text-white/60' : 'text-gray-400 dark:text-slate-500'}`}>{label}</p>
    </div>
  );
}

function PlanWizard({ exams, templates, onClose, onDone }: {
  exams: ExamCalendarItem[];
  templates: PlanTemplate[];
  onClose: () => void;
  onDone: () => void;
}) {
  const { locale } = useLocale();
  const L = locale === 'tr' ? STR.tr : STR.en;
  const [tab, setTab] = useState<'ready' | 'mine'>('ready');
  const [mine, setMine] = useState<ScheduleTemplate[]>([]);
  const [loadingMine, setLoadingMine] = useState(true);
  const [picked, setPicked] = useState<{ kind: 'ready' | 'custom'; id: string } | null>(null);
  const [start, setStart] = useState(ymd(new Date()));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    scheduleApi.getTemplates().then(setMine).catch(() => setMine([])).finally(() => setLoadingMine(false));
  }, []);

  const firstExamDay = istanbulDay(exams[0].exam_at);
  const earliest = exams.reduce((a, e) => (e.exam_at < a ? e.exam_at : a), exams[0].exam_at);
  const maxStart = istanbulDay(earliest);

  const chosen = useMemo(() => {
    if (!picked) return null;
    if (picked.kind === 'ready') {
      const t = templates.find((x) => x.id === picked.id);
      return t ? { name: t.name, items: t.items } : null;
    }
    const t = mine.find((x) => x.id === picked.id);
    return t ? {
      name: t.name,
      items: t.items.map((i) => ({ day_of_week: i.day_of_week, time_slot: i.time_slot, activity: i.activity, duration_min: i.duration_min, link_url: i.link_url ?? undefined })),
    } : null;
  }, [picked, templates, mine]);

  const submit = async () => {
    if (!chosen || !picked) { setError(L.pickTpl); return; }
    setBusy(true); setError('');
    try {
      for (const e of exams) {
        const isCustom = e.id.startsWith('custom:');
        await examCalendarApi.createPlan({
          ...(isCustom
            ? { custom_exam_name: e.name, custom_exam_code: e.code, custom_exam_date: istanbulDay(e.exam_at) }
            : { exam_calendar_id: e.id }),
          start_date: start > istanbulDay(e.exam_at) ? istanbulDay(e.exam_at) : start,
          template_kind: picked.kind,
          template_name: chosen.name,
          items: chosen.items,
        });
      }
      onDone();
      onClose();
    } catch (err) {
      setError(getErrorMessage(err, L.loadErr));
    } finally { setBusy(false); }
  };

  const days = Math.max(0, dayDiff(start, firstExamDay));
  const startFmt = new Date(`${start}T00:00:00`).toLocaleDateString(L.locale);

  const card = (key: string, name: string, desc: string, count: number, accent: string, isPicked: boolean, onPick: () => void, mineBadge?: boolean) => (
    <button
      key={key}
      onClick={onPick}
      className={`w-full text-left rounded-2xl border p-3 transition-colors flex items-center gap-3 ${isPicked ? 'border-[#4C6FFF] bg-[#F1F4FF] dark:bg-[#4C6FFF]/10' : 'border-gray-100 dark:border-slate-800 hover:border-gray-200 dark:hover:border-slate-700'}`}
    >
      <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0" style={{ backgroundColor: `${accent}1a`, color: accent }}>
        {mineBadge ? <Star className="w-4 h-4" /> : <Sparkles className="w-4 h-4" />}
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-gray-900 dark:text-slate-100 truncate">{name}</p>
        {desc && <p className="text-xs text-gray-500 dark:text-slate-400 truncate">{desc}</p>}
        <p className="text-[11px] text-gray-400 dark:text-slate-500">{count} {L.perWeek}</p>
      </div>
      {isPicked && <Check className="w-4 h-4 text-[#4C6FFF] shrink-0" />}
    </button>
  );

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between px-6 pt-6 pb-4 border-b border-gray-100 dark:border-slate-800 sticky top-0 bg-white dark:bg-slate-900 z-10">
          <div>
            <h2 className="text-base font-semibold text-gray-900 dark:text-slate-100">{L.wizTitle}</h2>
            <p className="text-xs text-gray-400 dark:text-slate-500 mt-0.5">{exams.map((e) => e.name).join(' · ')}</p>
          </div>
          <button onClick={onClose} className="w-8 h-8 rounded-lg flex items-center justify-center text-gray-400 hover:bg-gray-100 dark:hover:bg-slate-800"><X className="w-4 h-4" /></button>
        </div>

        <div className="px-6 py-4 space-y-4">
          <div>
            <p className="text-xs font-semibold text-gray-500 dark:text-slate-400 mb-2">{L.step1}</p>
            <div className="flex gap-1 bg-gray-100 dark:bg-slate-800 rounded-full p-1 w-fit mb-3">
              {(['ready', 'mine'] as const).map((k) => (
                <button key={k} onClick={() => setTab(k)} className={`px-4 py-1.5 rounded-full text-xs font-medium transition-colors ${tab === k ? 'bg-white dark:bg-slate-700 text-gray-900 dark:text-slate-100 shadow-sm' : 'text-gray-500 dark:text-slate-400'}`}>
                  {k === 'ready' ? `${L.ready} (${templates.length})` : `${L.mine} (${mine.length})`}
                </button>
              ))}
            </div>
            <div className="space-y-2">
              {tab === 'ready' && templates.map((tpl) => card(tpl.id, tpl.name, tpl.desc, tpl.items.length, tpl.accent, picked?.kind === 'ready' && picked.id === tpl.id, () => setPicked({ kind: 'ready', id: tpl.id })))}
              {tab === 'mine' && (loadingMine ? (
                <div className="flex items-center gap-2 text-sm text-gray-400"><Loader2 className="w-4 h-4 animate-spin" /></div>
              ) : mine.length === 0 ? (
                <p className="text-xs text-gray-400 dark:text-slate-500 px-1 py-2">{L.noMine}</p>
              ) : mine.map((tpl) => card(tpl.id, tpl.name, '', tpl.items.length, '#B7791F', picked?.kind === 'custom' && picked.id === tpl.id, () => setPicked({ kind: 'custom', id: tpl.id }), true)))}
            </div>
          </div>

          <div>
            <p className="text-xs font-semibold text-gray-500 dark:text-slate-400 mb-2">{L.step2}</p>
            <label className="block text-[11px] text-gray-500 dark:text-slate-400 mb-1">{L.startLabel}</label>
            <input type="date" value={start} max={maxStart} onChange={(e) => setStart(e.target.value)} className="text-sm rounded-lg border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 focus:outline-none focus:ring-1 focus:ring-[#4C6FFF]" />
            <p className="text-xs text-gray-500 dark:text-slate-400 mt-2">{L.summary.replace('{start}', startFmt).replace('{days}', String(days))}</p>
          </div>

          {error && <p className="text-xs text-red-500">{error}</p>}
          <button onClick={submit} disabled={busy || !picked} className="w-full flex items-center justify-center gap-2 bg-[#3B5BDB] hover:bg-[#3350c4] disabled:opacity-50 text-white rounded-xl py-3 text-sm font-semibold transition-colors">
            {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
            {busy ? L.creating : L.makePlan}
          </button>
        </div>
      </div>
    </div>
  );
}

function PlanCard({ plan, now, onDelete }: { plan: ExamPlan; now: number; onDelete: () => void }) {
  const { locale } = useLocale();
  const L = locale === 'tr' ? STR.tr : STR.en;
  const [open, setOpen] = useState(false);
  const [full, setFull] = useState(false);

  const todayStr = ymd(new Date(now));
  const examDay = istanbulDay(plan.exam_at);
  const total = Math.max(1, dayDiff(plan.start_date, examDay));
  const done = Math.min(total, Math.max(0, dayDiff(plan.start_date, todayStr)));
  const pct = Math.round((done / total) * 100);
  const left = Math.max(0, dayDiff(todayStr, examDay));

  const dates = useMemo(() => {
    const out: { date: string; label: string; items: ExamPlanItem[]; isExam: boolean }[] = [];
    const n = dayDiff(plan.start_date, examDay);
    for (let i = 0; i <= n; i++) {
      const d = new Date(`${plan.start_date}T00:00:00`);
      d.setDate(d.getDate() + i);
      const key = ymd(d);
      const items = plan.items.filter((it) => it.day_of_week === d.getDay()).sort((a, b) => a.time_slot.localeCompare(b.time_slot));
      out.push({ date: key, label: `${d.toLocaleDateString(L.locale, { day: 'numeric', month: 'short' })} · ${L.weekdays[d.getDay()]}`, items: key === examDay ? [] : items, isExam: key === examDay });
    }
    return out;
  }, [plan, examDay, L]);

  const visible = full ? dates : dates.filter((x) => x.date >= todayStr).slice(0, 10);

  return (
    <div className="rounded-2xl border border-gray-100 dark:border-slate-800 p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-bold text-gray-900 dark:text-slate-100">{plan.exam_name}</p>
          <p className="text-xs text-gray-400 dark:text-slate-500 mt-0.5">{L.planBy}: {plan.template_name}</p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <span className="text-xs font-semibold text-[#9A3412] bg-[#FDEEEA] rounded-lg px-2 py-1">{left > 0 ? `${left} ${L.daysLeft}` : L.examDay}</span>
          <button onClick={() => { if (confirm(L.delConfirm)) onDelete(); }} title={L.del} className="w-8 h-8 rounded-lg flex items-center justify-center text-gray-300 dark:text-slate-600 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10"><Trash2 className="w-4 h-4" /></button>
        </div>
      </div>
      <div className="mt-3 h-2 w-full rounded-full bg-gray-100 dark:bg-slate-800 overflow-hidden"><div className="h-full rounded-full bg-[#4C6FFF]" style={{ width: `${pct}%` }} /></div>
      <button onClick={() => setOpen((o) => !o)} className="mt-3 flex items-center gap-1 text-xs font-medium text-[#3B5BDB]">
        {open ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}{open ? L.closePlan : L.openPlan}
      </button>
      {open && (
        <div className="mt-3 space-y-2">
          {visible.map((day) => (
            <div key={day.date} className={`rounded-xl px-3 py-2 ${day.date === todayStr ? 'bg-[#F1F4FF] dark:bg-[#4C6FFF]/10 border border-[#4C6FFF]/30' : day.isExam ? 'bg-[#FDEEEA] dark:bg-[#9A3412]/10' : 'bg-slate-50 dark:bg-slate-800'}`}>
              <p className="text-xs font-semibold text-gray-700 dark:text-slate-300">
                {day.label}{day.date === todayStr ? ` · ${L.today}` : ''}{day.isExam ? ` · ${L.examDay}` : ''}
              </p>
              {!day.isExam && (day.items.length === 0 ? (
                <p className="text-[11px] text-gray-400 dark:text-slate-500">{L.noItems}</p>
              ) : (
                <ul className="mt-1 space-y-0.5">
                  {day.items.map((it, i) => (
                    <li key={i} className="text-xs text-gray-600 dark:text-slate-400 flex items-center gap-2">
                      <span className="tabular-nums text-gray-400 dark:text-slate-500">{it.time_slot}</span>
                      {it.link_url ? <a href={it.link_url} target="_blank" rel="noopener noreferrer" className="hover:text-[#3B5BDB] underline decoration-dotted">{it.activity}</a> : <span>{it.activity}</span>}
                      <span className="text-gray-300 dark:text-slate-600">· {it.duration_min} dk</span>
                    </li>
                  ))}
                </ul>
              ))}
            </div>
          ))}
          {!full && dates.length > visible.length && (
            <button onClick={() => setFull(true)} className="text-xs font-medium text-[#3B5BDB]">{L.showFull}</button>
          )}
        </div>
      )}
    </div>
  );
}

export function ExamPlanner({ templates }: { templates: PlanTemplate[] }) {
  const { locale } = useLocale();
  const L = locale === 'tr' ? STR.tr : STR.en;
  const [exams, setExams] = useState<ExamCalendarItem[]>([]);
  const [plans, setPlans] = useState<ExamPlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState<string>('all');
  const [selected, setSelected] = useState<string[]>([]);
  const [showAll, setShowAll] = useState(false);
  const [wizard, setWizard] = useState(false);
  const [customOpen, setCustomOpen] = useState(false);
  const [customName, setCustomName] = useState('');
  const [customDate, setCustomDate] = useState('');
  const [customErr, setCustomErr] = useState('');
  const [customExam, setCustomExam] = useState<ExamCalendarItem | null>(null);
  const [now, setNow] = useState(0);

  const load = useCallback(async () => {
    try {
      const [e, p] = await Promise.all([examCalendarApi.list(), examCalendarApi.plans()]);
      setExams(e); setPlans(p); setError('');
    } catch (err) {
      setError(getErrorMessage(err, L.loadErr));
    } finally { setLoading(false); }
  }, [L.loadErr]);

  // eslint-disable-next-line react-hooks/set-state-in-effect -- mount'ta veri çekme deseni (sayfadaki diğer bileşenlerle aynı)
  useEffect(() => { load(); }, [load]);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- canlı geri sayım saati
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  const planned = useMemo(() => new Set(plans.map((p) => p.exam_calendar_id)), [plans]);
  const codes = useMemo(() => Array.from(new Set(exams.map((e) => e.code))), [exams]);
  const filtered = useMemo(() => exams.filter((e) => filter === 'all' || e.code === filter), [exams, filter]);
  const shown = showAll ? filtered : filtered.slice(0, 6);
  const pickedLast = selected.length ? exams.find((e) => e.id === selected[selected.length - 1]) : undefined;
  const next = pickedLast
    ?? (filter !== 'all' ? exams.find((e) => e.code === filter) : undefined)
    ?? exams.find((e) => e.code === 'yds')
    ?? exams.find((e) => e.code === 'e-yds')
    ?? exams[0];
  const selectedExams = exams.filter((e) => selected.includes(e.id));

  const toggle = (id: string) => setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));

  const nextParts = next && now ? parts(new Date(next.exam_at).getTime() - now) : null;

  return (
    <div className="space-y-4">
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-gray-100 dark:border-slate-800 shadow-sm p-5">
        <div className="flex items-start justify-between flex-wrap gap-3 mb-4">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-[#FDEEEA] flex items-center justify-center"><CalendarClock className="w-5 h-5 text-[#9A3412]" /></div>
            <div>
              <h2 className="text-sm font-semibold text-gray-900 dark:text-slate-100">{L.title}</h2>
              <p className="text-xs text-gray-400 dark:text-slate-500 max-w-xl">{L.sub}</p>
            </div>
          </div>
          <a href="https://www.osym.gov.tr/TR,8797/takvim.html" target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-xs text-gray-400 dark:text-slate-500 hover:text-[#185FA5] underline decoration-dotted">
            {L.verify}<ExternalLink className="w-3 h-3" />
          </a>
        </div>

        {loading ? (
          <div className="flex items-center gap-2 text-xs text-gray-400"><Loader2 className="w-4 h-4 animate-spin" /></div>
        ) : error ? (
          <p className="text-xs text-red-500">{error}</p>
        ) : exams.length === 0 ? (
          <p className="text-xs text-gray-400 dark:text-slate-500">{L.empty}</p>
        ) : (
          <>
            {next && (
              <div className="rounded-2xl bg-gradient-to-br from-[#0B1330] to-[#1E2A6B] p-4 mb-4 flex items-center justify-between flex-wrap gap-4">
                <div>
                  <p className="text-[11px] uppercase tracking-wide text-white/60">{L.next}</p>
                  <p className="text-lg font-bold text-white">{next.name}</p>
                  <p className="text-xs text-white/70">{new Date(next.exam_at).toLocaleDateString(L.locale, { day: 'numeric', month: 'long', year: 'numeric', weekday: 'long', timeZone: 'Europe/Istanbul' })}</p>
                </div>
                {nextParts && (
                  <div className="flex gap-2">
                    <Tile dark v={nextParts.days} label={L.d} />
                    <Tile dark v={nextParts.hours} label={L.h} />
                    <Tile dark v={nextParts.mins} label={L.m} />
                    <Tile dark v={nextParts.secs} label={L.s} />
                  </div>
                )}
              </div>
            )}

            <div className="flex flex-wrap gap-1.5 mb-3">
              {['all', ...codes].map((c) => (
                <button key={c} onClick={() => setFilter(c)} className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${filter === c ? 'bg-[#3B5BDB] text-white' : 'bg-slate-100 dark:bg-slate-800 text-gray-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'}`}>
                  {c === 'all' ? L.all : CODE_LABEL[c] ?? c}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-2">
              {shown.map((e) => {
                const p = now ? parts(new Date(e.exam_at).getTime() - now) : null;
                const isSel = selected.includes(e.id);
                const color = CODE_COLOR[e.code] ?? '#185FA5';
                return (
                  <button
                    key={e.id}
                    onClick={() => toggle(e.id)}
                    className={`text-left rounded-xl border p-3 transition-colors ${isSel ? 'border-[#4C6FFF] bg-[#F1F4FF] dark:bg-[#4C6FFF]/10' : 'border-gray-100 dark:border-slate-800 hover:border-gray-200 dark:hover:border-slate-700'}`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-bold rounded-md px-1.5 py-0.5" style={{ backgroundColor: `${color}1a`, color }}>{CODE_LABEL[e.code] ?? e.code}</span>
                          <p className="text-sm font-semibold text-gray-900 dark:text-slate-100 truncate">{e.name}</p>
                        </div>
                        <p className="text-xs text-gray-500 dark:text-slate-400 mt-1">
                          {new Date(e.exam_at).toLocaleDateString(L.locale, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Istanbul' })}
                          {e.language ? ` · ${e.language}` : ''}
                        </p>
                        {(e.apply_start || e.result_date) && (
                          <p className="text-[11px] text-gray-400 dark:text-slate-500 mt-0.5">
                            {e.apply_start && e.apply_end ? `${L.apply}: ${new Date(`${e.apply_start}T00:00:00`).toLocaleDateString(L.locale, { day: 'numeric', month: 'short' })} – ${new Date(`${e.apply_end}T00:00:00`).toLocaleDateString(L.locale, { day: 'numeric', month: 'short' })}` : ''}
                            {e.apply_start && e.result_date ? ' · ' : ''}
                            {e.result_date ? `${L.result}: ${new Date(`${e.result_date}T00:00:00`).toLocaleDateString(L.locale, { day: 'numeric', month: 'short' })}` : ''}
                          </p>
                        )}
                      </div>
                      <div className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 ${isSel ? 'bg-[#4C6FFF] border-[#4C6FFF]' : 'border-gray-300 dark:border-slate-600'}`}>
                        {isSel && <Check className="w-3.5 h-3.5 text-white" />}
                      </div>
                    </div>
                    <div className="mt-2 flex items-center justify-between gap-2">
                      <p className="text-xs font-semibold tabular-nums text-[#9A3412]">
                        {p ? `${p.days} ${L.d} ${p.hours} ${L.h} ${p.mins} ${L.m} ${String(p.secs).padStart(2, '0')} ${L.s}` : '…'}
                      </p>
                      {planned.has(e.id) && <span className="text-[10px] font-medium text-[#0F6E56] bg-[#E1F5EE] rounded-md px-1.5 py-0.5">{L.hasPlan}</span>}
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-between mt-3 flex-wrap gap-2">
              {filtered.length > 6 ? (
                <button onClick={() => setShowAll((s) => !s)} className="text-xs font-medium text-[#3B5BDB]">{showAll ? L.showLess : `${L.showAll} (${filtered.length})`}</button>
              ) : <span />}
              <p className="text-[11px] text-gray-400 dark:text-slate-500">* {L.approx}</p>
            </div>

            {selected.length > 0 && (
              <div className="sticky bottom-3 mt-3 flex items-center justify-between gap-3 rounded-2xl bg-[#0B1330] text-white px-4 py-3 shadow-lg">
                <p className="text-sm font-medium">{selected.length} {L.selected}</p>
                <button onClick={() => setWizard(true)} className="flex items-center gap-1.5 bg-[#4C6FFF] hover:bg-[#3B5BDB] rounded-xl px-4 py-2 text-sm font-semibold transition-colors">
                  <Sparkles className="w-4 h-4" />{L.create}
                </button>
              </div>
            )}
          </>
        )}
      </div>

      {plans.length > 0 && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-gray-100 dark:border-slate-800 shadow-sm p-5">
          <h2 className="text-sm font-semibold text-gray-900 dark:text-slate-100 mb-3">{L.plansTitle}</h2>
          <div className="space-y-3">
            {plans.map((p) => (
              <PlanCard key={p.id} plan={p} now={now || Date.now()} onDelete={async () => { await examCalendarApi.deletePlan(p.id).catch(() => {}); load(); }} />
            ))}
          </div>
        </div>
      )}

      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-gray-100 dark:border-slate-800 shadow-sm p-5">
        <button onClick={() => setCustomOpen((o) => !o)} className="w-full flex items-center justify-between text-left">
          <span>
            <span className="block text-sm font-semibold text-gray-900 dark:text-slate-100">{L.customTitle}</span>
            <span className="block text-xs text-gray-500 dark:text-slate-400 mt-0.5">{L.customSub}</span>
          </span>
          {customOpen ? <ChevronUp className="w-4 h-4 text-gray-400" /> : <ChevronDown className="w-4 h-4 text-gray-400" />}
        </button>
        {customOpen && (
          <div className="mt-3 grid grid-cols-1 sm:grid-cols-[1fr_auto_auto] gap-2 items-end">
            <label className="text-xs text-gray-500 dark:text-slate-400">{L.customName}
              <input list="custom-exam-names" value={customName} onChange={(e) => setCustomName(e.target.value)} className="mt-1 w-full rounded-xl border border-gray-200 dark:border-slate-700 bg-transparent px-3 py-2 text-sm text-gray-900 dark:text-slate-100" />
              <datalist id="custom-exam-names">{CUSTOM_EXAMS.map((n) => <option key={n} value={n} />)}</datalist>
            </label>
            <label className="text-xs text-gray-500 dark:text-slate-400">{L.customDate}
              <input type="date" value={customDate} onChange={(e) => setCustomDate(e.target.value)} className="mt-1 w-full rounded-xl border border-gray-200 dark:border-slate-700 bg-transparent px-3 py-2 text-sm text-gray-900 dark:text-slate-100" />
            </label>
            <button
              onClick={() => {
                const name = customName.trim();
                if (!name || !customDate || customDate < ymd(new Date())) { setCustomErr(L.customBad); return; }
                setCustomErr('');
                setCustomExam({
                  id: `custom:${name}:${customDate}`, code: name.toLowerCase().replace(/[^a-z0-9]+/g, '-'), name, language: null,
                  exam_at: `${customDate}T09:00:00+03:00`, time_approx: true, apply_start: null, apply_end: null,
                  late_apply: null, result_date: null, source_name: '', source_url: '', verified: false,
                });
              }}
              className="bg-[#4C6FFF] hover:bg-[#3B5BDB] text-white rounded-xl px-4 py-2 text-sm font-semibold"
            >{L.customGo}</button>
            {customErr && <p className="text-xs text-red-500 sm:col-span-3">{customErr}</p>}
          </div>
        )}
      </div>

      {customExam && (
        <PlanWizard exams={[customExam]} templates={templates} onClose={() => setCustomExam(null)} onDone={() => { setCustomExam(null); setCustomName(''); setCustomDate(''); load(); }} />
      )}

      {wizard && selectedExams.length > 0 && (
        <PlanWizard exams={selectedExams} templates={templates} onClose={() => setWizard(false)} onDone={() => { setSelected([]); load(); }} />
      )}
    </div>
  );
}
