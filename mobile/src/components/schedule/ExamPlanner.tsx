// mobile/src/components/schedule/ExamPlanner.tsx
// 27 Aralık 2026 — web/src/components/schedule/ExamPlanner.tsx'in mobil karşılığı.
// ÖSYM takvimindeki sınavlar için canlı geri sayım, çoklu sınav seçimi, hazır ya da kendi şablonunla
// başlangıç tarihinden sınav gününe kadar tarihli çalışma planı. Eski "Sınav Hatırlatıcıları" kartının yerine geçer.
import React, { useEffect, useMemo, useState } from 'react';
import { Alert, Linking, Modal, Pressable, ScrollView, Text, View } from 'react-native';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { CalendarClock, Check, ChevronDown, ChevronUp, Sparkles, Star, Trash2, X } from 'lucide-react-native';
import { useLocale } from '@/i18n';
import { examCalendarApi } from '@/api/examCalendar';
import { scheduleApi } from '@/api/schedule';
import type { ExamCalendarItem, ExamPlan, ExamPlanItem, ScheduleTemplate } from '@/api/types';
import { useThemeColors } from '@/hooks/useThemeColors';
import { radius, spacing } from '@/constants/theme';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { TextField } from '@/components/ui/TextField';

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
    sub: 'Girmek istediğin sınav(lar)ı seç, şablonuna göre program otomatik oluşsun.',
    verify: 'ÖSYM takvimini aç ↗',
    approx: 'Saat yaklaşıktır, sınav kılavuzunda kesinleşir.',
    all: 'Tümü',
    next: 'Sıradaki sınav',
    d: 'gün', h: 'sa', m: 'dk', s: 'sn',
    apply: 'Başvuru', result: 'Sonuç',
    hasPlan: 'Planım var',
    selected: 'sınav seçildi',
    customTitle: 'Listede yok mu? Kendi sınav tarihini ekle',
    customSub: 'IELTS, TOEFL, Goethe, TestDaF, DELF, TCF… sürekli tarihli sınavlar için tarihi sen gir.',
    customName: 'Sınav adı',
    customDate: 'Sınav tarihi (YYYY-AA-GG)',
    customGo: 'Devam et',
    customBad: 'Sınav adı ve gelecekte bir tarih (YYYY-AA-GG) gir.',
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
    noMine: 'Henüz kendi şablonun yok. Bir haftalık program hazırlayıp "Şablon olarak kaydet" dersen burada görünür.',
    perWeek: 'etkinlik / hafta',
    startLabel: 'Programa başladığın gün (YYYY-AA-GG)',
    today: 'Bugün',
    tomorrow: 'Yarın',
    summary: 'Program {start} tarihinden sınav gününe kadar ({days} gün) oluşturulacak.',
    makePlan: 'Programı oluştur',
    plansTitle: 'Sınav Planlarım',
    daysLeft: 'gün kaldı',
    examDay: 'Sınav günü',
    todayTag: 'Bugün',
    openPlan: 'Tarihli programı aç',
    closePlan: 'Kapat',
    showFull: 'Tüm programı göster',
    delConfirm: 'Bu sınav planı silinsin mi?',
    cancel: 'Vazgeç',
    del: 'Sil',
    noItems: 'Bu gün için etkinlik yok',
    planBy: 'Şablon',
    weekdays: ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'],
    months: ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'],
    badDate: 'Tarihi YYYY-AA-GG biçiminde gir.',
    pickTpl: 'Önce bir şablon seç.',
    fail: 'Plan oluşturulamadı.',
  },
  en: {
    title: 'Exam Calendar',
    sub: 'Pick the exam(s) you will take and a study plan is built from your template.',
    verify: 'Open the ÖSYM calendar ↗',
    approx: 'Time is approximate, confirmed in the exam guide.',
    all: 'All',
    next: 'Next exam',
    d: 'd', h: 'h', m: 'm', s: 's',
    apply: 'Application', result: 'Results',
    hasPlan: 'Has plan',
    selected: 'exam(s) selected',
    customTitle: 'Not listed? Add your own exam date',
    customSub: 'For rolling exams like IELTS, TOEFL, Goethe, TestDaF, DELF, TCF enter your own date.',
    customName: 'Exam name',
    customDate: 'Exam date (YYYY-MM-DD)',
    customGo: 'Continue',
    customBad: 'Enter an exam name and a future date (YYYY-MM-DD).',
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
    startLabel: 'The day you start (YYYY-MM-DD)',
    today: 'Today',
    tomorrow: 'Tomorrow',
    summary: 'The plan will run from {start} to exam day ({days} days).',
    makePlan: 'Create plan',
    plansTitle: 'My Exam Plans',
    daysLeft: 'days left',
    examDay: 'Exam day',
    todayTag: 'Today',
    openPlan: 'Open dated plan',
    closePlan: 'Close',
    showFull: 'Show full plan',
    delConfirm: 'Delete this exam plan?',
    cancel: 'Cancel',
    del: 'Delete',
    noItems: 'Nothing scheduled',
    planBy: 'Template',
    weekdays: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
    months: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
    badDate: 'Enter the date as YYYY-MM-DD.',
    pickTpl: 'Pick a template first.',
    fail: 'Could not create the plan.',
  },
};

const CODE_LABEL: Record<string, string> = { yds: 'YDS', yokdil: 'YÖKDİL', 'e-yds': 'e-YDS', 'e-yokdil': 'e-YÖKDİL', 'e-tep': 'e-TEP', jlpt: 'JLPT', hsk: 'HSK', topik: 'TOPIK', dele: 'DELE', celi: 'CELI', cils: 'CILS' };
const CUSTOM_EXAMS = ['IELTS', 'TOEFL', 'Goethe-Zertifikat', 'TestDaF', 'DELF/DALF', 'TCF', 'SIELE', 'CAPLE', 'Celpe-Bras', 'TORFL', 'NT2', 'Arabic Proficiency', 'DELE', 'CILS', 'CELI', 'JLPT', 'TOPIK', 'HSK'];
const CODE_COLOR: Record<string, string> = { yds: '#185FA5', yokdil: '#534AB7', 'e-yds': '#0F6E56', 'e-yokdil': '#9A3412', 'e-tep': '#B7791F', jlpt: '#BE185D', hsk: '#B91C1C', topik: '#0369A1', dele: '#C2410C', celi: '#15803D', cils: '#6D28D9' };

function parts(ms: number) {
  const t = Math.max(0, ms);
  return {
    days: Math.floor(t / 86400000),
    hours: Math.floor((t % 86400000) / 3600000),
    mins: Math.floor((t % 3600000) / 60000),
    secs: Math.floor((t % 60000) / 1000),
  };
}

// Europe/Istanbul takvim günü (UTC+3) -> 'YYYY-MM-DD' (Intl/timeZone'a bağımlı olmadan)
function istanbulDay(iso: string): string {
  return new Date(new Date(iso).getTime() + 3 * 3600000).toISOString().slice(0, 10);
}

function ymd(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function dayDiff(a: string, b: string): number {
  return Math.round((new Date(`${b}T00:00:00`).getTime() - new Date(`${a}T00:00:00`).getTime()) / 86400000);
}

function fmt(day: string, L: typeof STR.tr, withYear = true): string {
  const [y, m, d] = day.split('-').map(Number);
  return `${d} ${L.months[m - 1]}${withYear ? ` ${y}` : ''}`;
}

function Tile({ v, label }: { v: number; label: string }) {
  return (
    <View style={{ minWidth: 54, borderRadius: radius.md, paddingVertical: 8, paddingHorizontal: 6, backgroundColor: 'rgba(255,255,255,0.12)', alignItems: 'center' }}>
      <Text style={{ color: '#fff', fontSize: 20, fontWeight: '800' }}>{String(v).padStart(2, '0')}</Text>
      <Text style={{ color: 'rgba(255,255,255,0.65)', fontSize: 10, marginTop: 2 }}>{label}</Text>
    </View>
  );
}

function PlanWizard({ visible, exams, templates, onClose, onDone }: {
  visible: boolean;
  exams: ExamCalendarItem[];
  templates: PlanTemplate[];
  onClose: () => void;
  onDone: () => void;
}) {
  const { locale } = useLocale();
  const L = locale === 'tr' ? STR.tr : STR.en;
  const c = useThemeColors();
  const [tab, setTab] = useState<'ready' | 'mine'>('ready');
  const [mine, setMine] = useState<ScheduleTemplate[]>([]);
  const [loadingMine, setLoadingMine] = useState(true);
  const [picked, setPicked] = useState<{ kind: 'ready' | 'custom'; id: string } | null>(null);
  const [start, setStart] = useState(ymd(new Date()));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!visible) return;
    setLoadingMine(true);
    scheduleApi.getTemplates().then(setMine).catch(() => setMine([])).finally(() => setLoadingMine(false));
  }, [visible]);

  if (exams.length === 0) return null;
  const firstDay = istanbulDay(exams[0].exam_at);
  const earliestDay = exams.map((e) => istanbulDay(e.exam_at)).sort()[0];

  const chosen = (() => {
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
  })();

  const validStart = /^\d{4}-\d{2}-\d{2}$/.test(start) && !Number.isNaN(new Date(`${start}T00:00:00`).getTime());
  const days = validStart ? Math.max(0, dayDiff(start, firstDay)) : 0;

  const submit = async () => {
    if (!chosen || !picked) { setError(L.pickTpl); return; }
    if (!validStart) { setError(L.badDate); return; }
    setBusy(true); setError('');
    try {
      for (const e of exams) {
        const day = istanbulDay(e.exam_at);
        const isCustom = e.id.startsWith('custom:');
        await examCalendarApi.createPlan({
          ...(isCustom
            ? { custom_exam_name: e.name, custom_exam_code: e.code, custom_exam_date: day }
            : { exam_calendar_id: e.id }),
          start_date: start > day ? day : start,
          template_kind: picked.kind,
          template_name: chosen.name,
          items: chosen.items,
        });
      }
      onDone();
      onClose();
    } catch {
      setError(L.fail);
    } finally { setBusy(false); }
  };

  const tomorrow = (() => { const d = new Date(); d.setDate(d.getDate() + 1); return ymd(d); })();

  const row = (key: string, name: string, desc: string, count: number, accent: string, isPicked: boolean, onPress: () => void, isMine?: boolean) => (
    <Pressable key={key} onPress={onPress} style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm, borderWidth: isPicked ? 2 : 1, borderColor: isPicked ? c.primary : c.border, borderRadius: radius.md, padding: spacing.sm, marginBottom: spacing.xs }}>
      <View style={{ width: 36, height: 36, borderRadius: radius.md, backgroundColor: `${accent}22`, alignItems: 'center', justifyContent: 'center' }}>
        {isMine ? <Star color={accent} size={16} /> : <Sparkles color={accent} size={16} />}
      </View>
      <View style={{ flex: 1 }}>
        <Text style={{ color: c.text, fontWeight: '700', fontSize: 13 }}>{name}</Text>
        {!!desc && <Text style={{ color: c.textMuted, fontSize: 11 }}>{desc}</Text>}
        <Text style={{ color: c.textMuted, fontSize: 10, opacity: 0.85 }}>{count} {L.perWeek}</Text>
      </View>
      {isPicked && <Check color={c.primary} size={18} />}
    </Pressable>
  );

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'flex-end' }}>
        <ScrollView style={{ maxHeight: '92%', backgroundColor: c.surface, borderTopLeftRadius: radius.xl, borderTopRightRadius: radius.xl, padding: spacing.lg }} contentContainerStyle={{ paddingBottom: spacing.xxl }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <View style={{ flex: 1 }}>
              <Text style={{ color: c.text, fontSize: 16, fontWeight: '800' }}>{L.wizTitle}</Text>
              <Text style={{ color: c.textMuted, fontSize: 11, marginTop: 2 }}>{exams.map((e) => e.name).join(' · ')}</Text>
            </View>
            <Pressable onPress={onClose} hitSlop={10}><X color={c.textMuted} size={20} /></Pressable>
          </View>

          <Text style={{ color: c.textSecondary, fontSize: 12, fontWeight: '700', marginTop: spacing.md, marginBottom: spacing.xs }}>{L.step1}</Text>
          <View style={{ flexDirection: 'row', gap: spacing.xs, marginBottom: spacing.sm }}>
            {(['ready', 'mine'] as const).map((k) => (
              <Pressable key={k} onPress={() => setTab(k)} style={{ paddingHorizontal: 14, paddingVertical: 6, borderRadius: 999, backgroundColor: tab === k ? c.primary : c.border }}>
                <Text style={{ color: tab === k ? '#fff' : c.textSecondary, fontSize: 12, fontWeight: '700' }}>
                  {k === 'ready' ? `${L.ready} (${templates.length})` : `${L.mine} (${mine.length})`}
                </Text>
              </Pressable>
            ))}
          </View>
          {tab === 'ready' && templates.map((tpl) => row(tpl.id, tpl.name, tpl.desc, tpl.items.length, tpl.accent, picked?.kind === 'ready' && picked.id === tpl.id, () => setPicked({ kind: 'ready', id: tpl.id })))}
          {tab === 'mine' && (loadingMine ? (
            <Text style={{ color: c.textMuted, fontSize: 12 }}>…</Text>
          ) : mine.length === 0 ? (
            <Text style={{ color: c.textMuted, fontSize: 12 }}>{L.noMine}</Text>
          ) : mine.map((tpl) => row(tpl.id, tpl.name, '', tpl.items.length, '#B7791F', picked?.kind === 'custom' && picked.id === tpl.id, () => setPicked({ kind: 'custom', id: tpl.id }), true)))}

          <Text style={{ color: c.textSecondary, fontSize: 12, fontWeight: '700', marginTop: spacing.md, marginBottom: spacing.xs }}>{L.step2}</Text>
          <View style={{ flexDirection: 'row', gap: spacing.xs, marginBottom: spacing.xs }}>
            {[{ label: L.today, v: ymd(new Date()) }, { label: L.tomorrow, v: tomorrow }].map((q) => (
              <Pressable key={q.label} onPress={() => setStart(q.v)} style={{ paddingHorizontal: 12, paddingVertical: 6, borderRadius: 999, borderWidth: 1, borderColor: start === q.v ? c.primary : c.border }}>
                <Text style={{ color: start === q.v ? c.primary : c.textSecondary, fontSize: 12, fontWeight: '600' }}>{q.label}</Text>
              </Pressable>
            ))}
          </View>
          <TextField placeholder={L.startLabel} value={start} onChangeText={setStart} keyboardType="numbers-and-punctuation" />
          {validStart && start <= earliestDay && (
            <Text style={{ color: c.textMuted, fontSize: 11, marginTop: 4 }}>
              {L.summary.replace('{start}', fmt(start, L)).replace('{days}', String(days))}
            </Text>
          )}

          {!!error && <Text style={{ color: c.danger, fontSize: 12, marginTop: spacing.sm }}>{error}</Text>}
          <View style={{ marginTop: spacing.md }}>
            <Button title={L.makePlan} onPress={submit} loading={busy} disabled={!picked} />
          </View>
        </ScrollView>
      </View>
    </Modal>
  );
}

function PlanCard({ plan, now, onDelete }: { plan: ExamPlan; now: number; onDelete: () => void }) {
  const { locale } = useLocale();
  const L = locale === 'tr' ? STR.tr : STR.en;
  const c = useThemeColors();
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
      out.push({ date: key, label: `${fmt(key, L, false)} · ${L.weekdays[d.getDay()]}`, items: key === examDay ? [] : items, isExam: key === examDay });
    }
    return out;
  }, [plan, examDay, L]);

  const visible = full ? dates : dates.filter((x) => x.date >= todayStr).slice(0, 10);

  return (
    <View style={{ borderWidth: 1, borderColor: c.border, borderRadius: radius.md, padding: spacing.sm, marginBottom: spacing.sm }}>
      <View style={{ flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: spacing.sm }}>
        <View style={{ flex: 1 }}>
          <Text style={{ color: c.text, fontWeight: '800', fontSize: 14 }}>{plan.exam_name}</Text>
          <Text style={{ color: c.textMuted, fontSize: 11, marginTop: 2 }}>{L.planBy}: {plan.template_name}</Text>
        </View>
        <View style={{ alignItems: 'flex-end', gap: 6 }}>
          <View style={{ backgroundColor: c.dangerSoft, borderRadius: radius.sm, paddingHorizontal: 8, paddingVertical: 3 }}>
            <Text style={{ color: c.danger, fontSize: 11, fontWeight: '700' }}>{left > 0 ? `${left} ${L.daysLeft}` : L.examDay}</Text>
          </View>
          <Pressable
            hitSlop={8}
            onPress={() => Alert.alert(L.delConfirm, '', [{ text: L.cancel, style: 'cancel' }, { text: L.del, style: 'destructive', onPress: onDelete }])}
          >
            <Trash2 color={c.textMuted} size={15} />
          </Pressable>
        </View>
      </View>
      <View style={{ height: 6, borderRadius: 3, backgroundColor: c.border, marginTop: spacing.sm, overflow: 'hidden' }}>
        <View style={{ height: 6, width: `${pct}%`, backgroundColor: c.primary }} />
      </View>
      <Pressable onPress={() => setOpen((o) => !o)} style={{ flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: spacing.sm }}>
        {open ? <ChevronUp color={c.primary} size={14} /> : <ChevronDown color={c.primary} size={14} />}
        <Text style={{ color: c.primary, fontSize: 12, fontWeight: '700' }}>{open ? L.closePlan : L.openPlan}</Text>
      </Pressable>
      {open && (
        <View style={{ marginTop: spacing.sm, gap: spacing.xs }}>
          {visible.map((day) => (
            <View key={day.date} style={{ borderRadius: radius.md, padding: spacing.sm, backgroundColor: day.date === todayStr ? c.primarySoft : day.isExam ? c.dangerSoft : c.border + '55' }}>
              <Text style={{ color: c.text, fontSize: 12, fontWeight: '700' }}>
                {day.label}{day.date === todayStr ? ` · ${L.todayTag}` : ''}{day.isExam ? ` · ${L.examDay}` : ''}
              </Text>
              {!day.isExam && (day.items.length === 0 ? (
                <Text style={{ color: c.textMuted, fontSize: 11 }}>{L.noItems}</Text>
              ) : day.items.map((it, i) => (
                <Text key={i} style={{ color: c.textSecondary, fontSize: 12, marginTop: 2 }}>
                  {it.time_slot}  {it.activity} · {it.duration_min} dk
                </Text>
              )))}
            </View>
          ))}
          {!full && dates.length > visible.length && (
            <Pressable onPress={() => setFull(true)}><Text style={{ color: c.primary, fontSize: 12, fontWeight: '700' }}>{L.showFull}</Text></Pressable>
          )}
        </View>
      )}
    </View>
  );
}

export function ExamPlanner({ templates }: { templates: PlanTemplate[] }) {
  const { locale } = useLocale();
  const L = locale === 'tr' ? STR.tr : STR.en;
  const c = useThemeColors();
  const qc = useQueryClient();
  const [filter, setFilter] = useState('all');
  const [selected, setSelected] = useState<string[]>([]);
  const [showAll, setShowAll] = useState(false);
  const [wizard, setWizard] = useState(false);
  const [customOpen, setCustomOpen] = useState(false);
  const [customName, setCustomName] = useState('');
  const [customDate, setCustomDate] = useState('');
  const [customErr, setCustomErr] = useState('');
  const [customExam, setCustomExam] = useState<ExamCalendarItem | null>(null);
  const [now, setNow] = useState(Date.now());

  const { data: exams = [], isLoading, isError } = useQuery({ queryKey: ['exam-calendar'], queryFn: examCalendarApi.list });
  const { data: plans = [] } = useQuery({ queryKey: ['exam-plans'], queryFn: examCalendarApi.plans });

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  const deleteMutation = useMutation({
    mutationFn: (id: string) => examCalendarApi.deletePlan(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['exam-plans'] }),
  });

  const planned = useMemo(() => new Set(plans.map((p) => p.exam_calendar_id)), [plans]);
  const codes = useMemo(() => Array.from(new Set(exams.map((e) => e.code))), [exams]);
  const filtered = exams.filter((e) => filter === 'all' || e.code === filter);
  const shown = showAll ? filtered : filtered.slice(0, 6);
  const pickedLast = selected.length ? exams.find((e) => e.id === selected[selected.length - 1]) : undefined;
  const next = pickedLast
    ?? (filter !== 'all' ? exams.find((e) => e.code === filter) : undefined)
    ?? exams.find((e) => e.code === 'yds')
    ?? exams.find((e) => e.code === 'e-yds')
    ?? exams[0];
  const nextParts = next ? parts(new Date(next.exam_at).getTime() - now) : null;
  const selectedExams = exams.filter((e) => selected.includes(e.id));
  const toggle = (id: string) => setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));

  return (
    <View style={{ marginBottom: spacing.lg }}>
      <Card style={{ marginBottom: spacing.md }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginBottom: spacing.sm }}>
          <View style={{ width: 34, height: 34, borderRadius: radius.md, backgroundColor: c.dangerSoft, alignItems: 'center', justifyContent: 'center' }}>
            <CalendarClock color={c.danger} size={18} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ color: c.text, fontSize: 14, fontWeight: '800' }}>{L.title}</Text>
            <Text style={{ color: c.textMuted, fontSize: 11 }}>{L.sub}</Text>
          </View>
        </View>
        <Pressable onPress={() => Linking.openURL('https://www.osym.gov.tr/TR,8797/takvim.html')}>
          <Text style={{ color: c.textMuted, fontSize: 11, textDecorationLine: 'underline', marginBottom: spacing.sm }}>{L.verify}</Text>
        </Pressable>

        {isLoading ? (
          <Text style={{ color: c.textMuted, fontSize: 12 }}>…</Text>
        ) : isError ? (
          <Text style={{ color: c.danger, fontSize: 12 }}>{L.loadErr}</Text>
        ) : exams.length === 0 ? (
          <Text style={{ color: c.textMuted, fontSize: 12 }}>{L.empty}</Text>
        ) : (
          <>
            {next && nextParts && (
              <View style={{ backgroundColor: '#0B1330', borderRadius: radius.lg, padding: spacing.md, marginBottom: spacing.md }}>
                <Text style={{ color: 'rgba(255,255,255,0.6)', fontSize: 10, letterSpacing: 0.6, textTransform: 'uppercase' }}>{L.next}</Text>
                <Text style={{ color: '#fff', fontSize: 16, fontWeight: '800', marginTop: 2 }}>{next.name}</Text>
                <Text style={{ color: 'rgba(255,255,255,0.7)', fontSize: 11, marginBottom: spacing.sm }}>{fmt(istanbulDay(next.exam_at), L)}</Text>
                <View style={{ flexDirection: 'row', gap: 8 }}>
                  <Tile v={nextParts.days} label={L.d} />
                  <Tile v={nextParts.hours} label={L.h} />
                  <Tile v={nextParts.mins} label={L.m} />
                  <Tile v={nextParts.secs} label={L.s} />
                </View>
              </View>
            )}

            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: spacing.sm }}>
              <View style={{ flexDirection: 'row', gap: 6 }}>
                {['all', ...codes].map((k) => (
                  <Pressable key={k} onPress={() => setFilter(k)} style={{ paddingHorizontal: 12, paddingVertical: 6, borderRadius: 999, backgroundColor: filter === k ? c.primary : c.border }}>
                    <Text style={{ color: filter === k ? '#fff' : c.textSecondary, fontSize: 12, fontWeight: '700' }}>{k === 'all' ? L.all : CODE_LABEL[k] ?? k}</Text>
                  </Pressable>
                ))}
              </View>
            </ScrollView>

            <View style={{ gap: spacing.xs }}>
              {shown.map((e) => {
                const p = parts(new Date(e.exam_at).getTime() - now);
                const isSel = selected.includes(e.id);
                const color = CODE_COLOR[e.code] ?? '#185FA5';
                return (
                  <Pressable key={e.id} onPress={() => toggle(e.id)} style={{ borderWidth: isSel ? 2 : 1, borderColor: isSel ? c.primary : c.border, borderRadius: radius.md, padding: spacing.sm }}>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: spacing.sm }}>
                      <View style={{ flex: 1 }}>
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                          <View style={{ backgroundColor: `${color}22`, borderRadius: 6, paddingHorizontal: 6, paddingVertical: 2 }}>
                            <Text style={{ color, fontSize: 10, fontWeight: '800' }}>{CODE_LABEL[e.code] ?? e.code}</Text>
                          </View>
                          <Text style={{ color: c.text, fontSize: 13, fontWeight: '700', flexShrink: 1 }}>{e.name}</Text>
                        </View>
                        <Text style={{ color: c.textMuted, fontSize: 11, marginTop: 3 }}>
                          {fmt(istanbulDay(e.exam_at), L)}{e.language ? ` · ${e.language}` : ''}
                        </Text>
                        {(e.apply_start && e.apply_end) || e.result_date ? (
                          <Text style={{ color: c.textMuted, fontSize: 10, marginTop: 1 }}>
                            {e.apply_start && e.apply_end ? `${L.apply}: ${fmt(e.apply_start, L, false)} – ${fmt(e.apply_end, L, false)}` : ''}
                            {e.apply_start && e.apply_end && e.result_date ? ' · ' : ''}
                            {e.result_date ? `${L.result}: ${fmt(e.result_date, L, false)}` : ''}
                          </Text>
                        ) : null}
                      </View>
                      <View style={{ width: 22, height: 22, borderRadius: 6, borderWidth: 1, borderColor: isSel ? c.primary : c.border, backgroundColor: isSel ? c.primary : 'transparent', alignItems: 'center', justifyContent: 'center' }}>
                        {isSel && <Check color="#fff" size={14} />}
                      </View>
                    </View>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 6 }}>
                      <Text style={{ color: c.danger, fontSize: 12, fontWeight: '700' }}>
                        {`${p.days} ${L.d} ${p.hours} ${L.h} ${p.mins} ${L.m} ${String(p.secs).padStart(2, '0')} ${L.s}`}
                      </Text>
                      {planned.has(e.id) && (
                        <View style={{ backgroundColor: c.successSoft, borderRadius: 6, paddingHorizontal: 6, paddingVertical: 2 }}>
                          <Text style={{ color: c.success, fontSize: 10, fontWeight: '700' }}>{L.hasPlan}</Text>
                        </View>
                      )}
                    </View>
                  </Pressable>
                );
              })}
            </View>

            {filtered.length > 6 && (
              <Pressable onPress={() => setShowAll((s) => !s)} style={{ marginTop: spacing.sm }}>
                <Text style={{ color: c.primary, fontSize: 12, fontWeight: '700' }}>{showAll ? L.showLess : `${L.showAll} (${filtered.length})`}</Text>
              </Pressable>
            )}
            <Text style={{ color: c.textMuted, fontSize: 10, marginTop: spacing.sm }}>* {L.approx}</Text>

            {selected.length > 0 && (
              <View style={{ marginTop: spacing.md, backgroundColor: '#0B1330', borderRadius: radius.lg, padding: spacing.sm, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm }}>
                <Text style={{ color: '#fff', fontWeight: '700', fontSize: 13, marginLeft: 6 }}>{selected.length} {L.selected}</Text>
                <Pressable onPress={() => setWizard(true)} style={{ flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: '#4C6FFF', borderRadius: radius.md, paddingHorizontal: 14, paddingVertical: 9 }}>
                  <Sparkles color="#fff" size={14} />
                  <Text style={{ color: '#fff', fontWeight: '800', fontSize: 13 }}>{L.create}</Text>
                </Pressable>
              </View>
            )}
          </>
        )}
      </Card>

      <Card style={{ marginBottom: spacing.md }}>
        <Pressable onPress={() => setCustomOpen((o) => !o)} style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm }}>
          <View style={{ flex: 1 }}>
            <Text style={{ color: c.text, fontSize: 13, fontWeight: '800' }}>{L.customTitle}</Text>
            <Text style={{ color: c.textMuted, fontSize: 11, marginTop: 2 }}>{L.customSub}</Text>
          </View>
          {customOpen ? <ChevronUp color={c.textMuted} size={16} /> : <ChevronDown color={c.textMuted} size={16} />}
        </Pressable>
        {customOpen && (
          <View style={{ marginTop: spacing.sm, gap: spacing.xs }}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <View style={{ flexDirection: 'row', gap: 6 }}>
                {CUSTOM_EXAMS.map((n) => (
                  <Pressable key={n} onPress={() => setCustomName(n)} style={{ paddingHorizontal: 12, paddingVertical: 6, borderRadius: 999, backgroundColor: customName === n ? c.primary : c.border }}>
                    <Text style={{ color: customName === n ? '#fff' : c.textSecondary, fontSize: 12, fontWeight: '700' }}>{n}</Text>
                  </Pressable>
                ))}
              </View>
            </ScrollView>
            <TextField placeholder={L.customName} value={customName} onChangeText={setCustomName} />
            <TextField placeholder={L.customDate} value={customDate} onChangeText={setCustomDate} keyboardType="numbers-and-punctuation" />
            {!!customErr && <Text style={{ color: c.danger, fontSize: 12 }}>{customErr}</Text>}
            <Button
              title={L.customGo}
              onPress={() => {
                const name = customName.trim();
                if (!name || !/^\d{4}-\d{2}-\d{2}$/.test(customDate) || customDate < ymd(new Date())) { setCustomErr(L.customBad); return; }
                setCustomErr('');
                setCustomExam({
                  id: `custom:${name}:${customDate}`, code: name.toLowerCase().replace(/[^a-z0-9]+/g, '-'), name, language: null,
                  exam_at: `${customDate}T09:00:00+03:00`, time_approx: true, apply_start: null, apply_end: null,
                  late_apply: null, result_date: null, source_name: '', source_url: '', verified: false,
                });
              }}
            />
          </View>
        )}
      </Card>

      {plans.length > 0 && (
        <Card>
          <Text style={{ color: c.text, fontSize: 14, fontWeight: '800', marginBottom: spacing.sm }}>{L.plansTitle}</Text>
          {plans.map((p) => (
            <PlanCard key={p.id} plan={p} now={now} onDelete={() => deleteMutation.mutate(p.id)} />
          ))}
        </Card>
      )}

      <PlanWizard
        visible={!!customExam}
        exams={customExam ? [customExam] : []}
        templates={templates}
        onClose={() => setCustomExam(null)}
        onDone={() => { setCustomExam(null); setCustomName(''); setCustomDate(''); qc.invalidateQueries({ queryKey: ['exam-plans'] }); qc.invalidateQueries({ queryKey: ['exam-reminders'] }); }}
      />

      <PlanWizard
        visible={wizard && selectedExams.length > 0}
        exams={selectedExams}
        templates={templates}
        onClose={() => setWizard(false)}
        onDone={() => { setSelected([]); qc.invalidateQueries({ queryKey: ['exam-plans'] }); qc.invalidateQueries({ queryKey: ['exam-reminders'] }); }}
      />
    </View>
  );
}
