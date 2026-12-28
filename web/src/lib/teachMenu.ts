// lib/teachMenu.ts — Lexis Teach ana menü / alt menü tanımı (27 Aralık 2026, onaylı prototip).
// href'i olmayan alt menüler /teach/soon/<key> sayfasında "yakında gelecek" gösterir.
import type { TeachKey } from './teachStrings';

export interface TeachSub { key: TeachKey; href?: string; external?: boolean }
export interface TeachSection { key: TeachKey; color: string; subs: TeachSub[]; managersOnly?: boolean }

export const TEACH_MENU: TeachSection[] = [
  { key: 'today', color: '#3B5BDB', subs: [{ key: 'overview', href: '/teach' }] },
  { key: 'classes', color: '#0F766E', subs: [{ key: 'classList', href: '/teach/classes' }, { key: 'students', href: '/teach/students' }, { key: 'groups', href: '/teach/groups' }, { key: 'attendance', href: '/teach/attendance' }, { key: 'invites', href: '/teach/invites' }] },
  { key: 'assignments', color: '#B45309', subs: [{ key: 'newAssignment', href: '/teach/assignments/new' }, { key: 'allAssignments', href: '/teach/assignments' }, { key: 'grading', href: '/teach/grading' }, { key: 'templates', href: '/teach/templates' }, { key: 'rubrics', href: '/teach/rubrics' }] },
  { key: 'library', color: '#7C3AED', subs: [{ key: 'wordSets', href: '/word-lab/sets', external: true }, { key: 'questionBank', href: '/teach/question-bank' }, { key: 'files', href: '/teach/files' }, { key: 'lessonPlans', href: '/teach/lesson-plans' }] },
  { key: 'live', color: '#BE185D', subs: [{ key: 'liveQuiz', href: '/teach/live-quiz' }, { key: 'exitTicket', href: '/teach/exit-ticket' }, { key: 'board', href: '/teach/board' }] },
  { key: 'calendar', color: '#0369A1', subs: [{ key: 'timetable', href: '/teach/timetable' }, { key: 'examDates', href: '/teach/exams' }, { key: 'studyPlan', href: '/teach/study-plans' }] },
  { key: 'analytics', color: '#4D7C0F', subs: [{ key: 'classStats', href: '/teach/class-stats' }, { key: 'heatmap', href: '/teach/heatmap' }, { key: 'hardWords', href: '/teach/hard-words' }, { key: 'reportCard', href: '/teach/report-card' }, { key: 'reports', href: '/teach/reports' }] },
  { key: 'messages', color: '#C2410C', subs: [{ key: 'announcements', href: '/teach/announcements' }, { key: 'questions', href: '/teach/questions' }, { key: 'parents', href: '/teach/parents' }] },
  { key: 'motivation', color: '#A21CAF', subs: [{ key: 'classLeague', href: '/teach/class-league' }, { key: 'badges', href: '/teach/badges' }, { key: 'classGoal', href: '/teach/class-goal' }] },
  { key: 'org', color: '#334155', managersOnly: true, subs: [{ key: 'teachers', href: '/teach/team' }, { key: 'orgStats', href: '/teach/org-stats' }, { key: 'agreement', href: '/teach/agreement' }] },
  { key: 'settings', color: '#475569', subs: [{ key: 'profile', href: '/profile', external: true }, { key: 'notifications', href: '/teach/notifications' }] },
];

export const subHref = (s: TeachSub) => s.href ?? `/teach/soon/${s.key}`;

export function activeTeach(pathname: string): { section: TeachSection; sub: TeachSub } {
  let best: { section: TeachSection; sub: TeachSub; len: number } | null = null;
  for (const section of TEACH_MENU) {
    for (const sub of section.subs) {
      const href = subHref(sub);
      const hit = pathname === href || (href !== '/teach' && pathname.startsWith(`${href}/`));
      if (hit && (!best || href.length > best.len)) best = { section, sub, len: href.length };
    }
  }
  return best ?? { section: TEACH_MENU[0], sub: TEACH_MENU[0].subs[0] };
}

export const TEACH_SOFT = ['#DCE6FF', '#D5F5E6', '#FFEBC2', '#EDE4FF', '#FFE0EC', '#D9F0FF'];
