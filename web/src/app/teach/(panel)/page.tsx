'use client';

// Lexis Teach ana paneli.
import Link from 'next/link';
import { BarChart3, CalendarDays, Check, ClipboardList, Plus, Target } from 'lucide-react';
import { teachApi } from '@/lib/teachApi';
import { useAuth } from '@/store/auth';
import { useLocale } from '@/lib/i18n';
import { teachShell } from '@/lib/teachShellStrings';
import { ErrorNote, Kpi, Note, Panel, Progress, fmtDate, useLoad, useTeachT } from '@/components/teach/ui';

const loadAll = async () => {
  const [classes, assignments] = await Promise.all([teachApi.classes(), teachApi.assignments()]);
  const active = classes.filter((c) => !c.archived);
  const today = new Date().getDay() || 7; // ders programında 1 = Pazartesi … 7 = Pazar
  const tables = await Promise.all(active.slice(0, 20).map((c) =>
    teachApi.timetable(c.id).then((rows) => rows.map((r) => ({ ...r, class_name: c.name }))).catch(() => [])));
  const lessons = tables.flat().filter((l) => l.weekday === today).sort((a, b) => a.start_time.localeCompare(b.start_time));
  const now = Date.now();
  const upcoming = assignments.filter((a) => a.due_at && new Date(a.due_at).getTime() >= now)
    .sort((a, b) => new Date(a.due_at!).getTime() - new Date(b.due_at!).getTime());
  return { classes: active, assignments, lessons, upcoming };
};

const row = 'flex flex-wrap items-center justify-between gap-2 text-sm';
const strong = 'font-semibold text-slate-800 dark:text-slate-100';

export default function TeachHomePage() {
  const { t, locale } = useTeachT();
  const s = teachShell(useLocale().locale);
  const { user } = useAuth();
  const { data, error } = useLoad(loadAll, t.error);
  if (error) return <ErrorNote>{error}</ErrorNote>;
  if (!data) return <Note>{t.loading}</Note>;

  const { classes, assignments, lessons, upcoming } = data;
  const students = classes.reduce((n, c) => n + (c.student_count ?? 0), 0);
  const target = assignments.reduce((n, a) => n + a.target_count, 0);
  const done = assignments.reduce((n, a) => n + a.completed_count, 0);
  const steps = [
    { label: s.step1, ok: classes.length > 0, href: '/teach/classes' },
    { label: s.step2, ok: students > 0, href: classes[0] ? `/teach/classes/${classes[0].id}` : '/teach/classes' },
    { label: s.step3, ok: assignments.length > 0, href: '/teach/assignments/new' },
  ];
  const actions = [
    { label: t.newAssignment, href: '/teach/assignments/new', icon: ClipboardList, color: '#B45309', bg: '#FFEBC2' },
    { label: t.newClass, href: '/teach/classes', icon: Plus, color: '#0F766E', bg: '#D5F5E6' },
    { label: t.timetable, href: '/teach/timetable', icon: CalendarDays, color: '#0369A1', bg: '#D9F0FF' },
    { label: t.studyPlan, href: '/teach/study-plans', icon: Target, color: '#7C3AED', bg: '#EDE4FF' },
    { label: t.reports, href: '/teach/reports', icon: BarChart3, color: '#4D7C0F', bg: '#E7F5D0' },
  ];

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">{s.hello}, {user?.display_name || user?.username}</h1>
        <p className="text-sm text-slate-400">{new Date().toLocaleDateString(locale, { weekday: 'long', day: 'numeric', month: 'long' })}</p>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Kpi label={t.classList} value={classes.length} bg="#DCE6FF" color="#3B5BDB" />
        <Kpi label={t.studentCount} value={students} bg="#D5F5E6" color="#0F766E" />
        <Kpi label={t.activeTasks} value={upcoming.length + assignments.filter((a) => !a.due_at).length} bg="#FFEBC2" color="#B45309" />
        <Kpi label={t.completion} value={`%${target ? Math.round((done / target) * 100) : 0}`} bg="#EDE4FF" color="#7C3AED" />
      </div>

      {steps.some((x) => !x.ok) && (
        <Panel title={s.setup}>
          <ol className="grid gap-3 md:grid-cols-3">
            {steps.map((x, i) => (
              <li key={x.label}>
                <Link href={x.href} className="flex h-full items-center gap-3 rounded-xl border border-slate-200 p-3 hover:border-[#3B5BDB] dark:border-slate-700">
                  <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-bold ${x.ok ? 'bg-emerald-500 text-white' : 'bg-[#DCE6FF] text-[#3B5BDB]'}`}>{x.ok ? <Check className="h-4 w-4" /> : i + 1}</span>
                  <span className={`text-sm ${x.ok ? 'text-slate-400 line-through' : strong}`}>{x.label}</span>
                </Link>
              </li>
            ))}
          </ol>
        </Panel>
      )}

      <section>
        <h2 className="mb-2 text-sm font-bold text-slate-800 dark:text-slate-100">{s.quick}</h2>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
          {actions.map((a) => (
            <Link key={a.href} href={a.href} className="rounded-2xl p-4 transition-transform hover:-translate-y-0.5" style={{ background: a.bg }}>
              <a.icon className="mb-2 h-5 w-5" style={{ color: a.color }} />
              <span className="block text-sm font-bold text-slate-800">{a.label}</span>
            </Link>
          ))}
        </div>
      </section>

      <div className="grid gap-4 lg:grid-cols-2">
        <Panel title={s.todayLessons}>
          {lessons.length === 0 ? <Note>{s.noLessons}</Note> : (
            <ul className="space-y-2">
              {lessons.map((l, i) => (
                <li key={l.id ?? i} className={row}>
                  <span className={strong}>{l.title} <span className="font-normal text-slate-400">· {l.class_name}{l.room ? ` · ${l.room}` : ''}</span></span>
                  <span className="text-slate-400">{l.start_time}–{l.end_time}</span>
                </li>
              ))}
            </ul>
          )}
        </Panel>
        <Panel title={s.upcoming}>
          {upcoming.length === 0 ? <Note>{s.noUpcoming}</Note> : (
            <ul className="space-y-3">
              {upcoming.slice(0, 5).map((a) => (
                <li key={a.id}>
                  <Link href={`/teach/assignments/${a.id}`} className="block space-y-1">
                    <span className={row}>
                      <span className={strong}>{a.title} <span className="font-normal text-slate-400">· {a.class_name}</span></span>
                      <span className="text-slate-400">{fmtDate(a.due_at, locale)} · {a.completed_count}/{a.target_count}</span>
                    </span>
                    <Progress value={a.target_count ? (a.completed_count / a.target_count) * 100 : 0} />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>

      <Panel title={t.classList}>
        {classes.length === 0 ? <Note>{t.noClasses}</Note> : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {classes.slice(0, 9).map((c) => (
              <Link key={c.id} href={`/teach/classes/${c.id}`} className="rounded-xl border border-slate-200 p-3 hover:border-[#0F766E] dark:border-slate-700">
                <span className={`block text-sm ${strong}`}>{c.name}</span>
                <span className="text-xs text-slate-400">{c.student_count ?? 0} · {t.students}</span>
              </Link>
            ))}
          </div>
        )}
      </Panel>
    </div>
  );
}
