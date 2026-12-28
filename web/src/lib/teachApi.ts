// lib/teachApi.ts — Lexis Teach (27 Aralık 2026). Backend: backend/app/api/routes/teach.py (/teach).
import { api } from './api';

export type TeachType = 'word_set' | 'exam_set' | 'game' | 'lesson' | 'essay' | 'book';
export type TeachStatus = 'pending' | 'completed' | string;
export interface TeachOrg { id: string; name: string; role: string; active: boolean }
export interface TeachMe { organizations: TeachOrg[]; is_student: boolean }
export interface TeachClass { id: string; org_id: string; name: string; target_language: string; level: string | null; exam_type: string | null; archived: boolean; student_count?: number; teacher_username?: string | null }
export interface TeachStudent { user_id: string; joined_at: string; username: string | null; total_xp: number; last_seen_at: string | null }
export interface TeachInvite { code: string; path: string; expires_at: string | null; max_uses: number | null; uses: number }
export interface TeachClassDetail extends TeachClass { students: TeachStudent[]; invite: TeachInvite | null }
export interface TeachAssignment { id: string; class_id: string; type: TeachType; title: string; instructions: string | null; due_at: string | null; targeted: boolean; created_at: string }
export interface TeachAssignmentRow extends TeachAssignment { class_name: string; target_count: number; completed_count: number }
export interface TeachResultRow { user_id: string; username: string | null; status: TeachStatus; score: number | null; correct: number | null; total: number | null; duration_sec: number | null; attempts: number; finished_at: string | null; late: boolean }
export interface TeachMyAssignment extends TeachAssignment { class_name?: string; status: TeachStatus; score: number | null; attempts: number; finished_at: string | null; late: boolean; feedback?: string | null }
export interface TeachWordItem { term: string; meaning: string; example?: string | null }
export interface TeachPayload { items?: TeachWordItem[]; name?: string; path?: string }
export interface TeachJoinPreview { class_name: string; org_name: string | null; teacher_username: string | null; target_language: string; already_joined: boolean }
export interface TeachMyClass { id: string; name: string; org_name: string | null; teacher_username: string | null; target_language: string; level: string | null; exam_type: string | null }

export interface TeachLesson { id?: string; class_id?: string; class_name?: string; weekday: number; start_time: string; end_time: string; title: string; room?: string | null; note?: string | null }
export interface TeachStudyItem { day_of_week: number; time_slot: string; activity: string; duration_min: number }
export interface TeachStudyPlan { class_id: string; class_name?: string; exam_calendar_id: string | null; exam_name: string; exam_at: string; start_date: string; items: TeachStudyItem[]; focus?: { words: string[]; sections: { category: string; pct: number }[] } | null }
export interface TeachStudyPlanIn { exam_calendar_id: string | null; exam_name: string | null; exam_date: string | null; start_date: string; items: TeachStudyItem[] }

export interface TeachReport { class_name: string; students: { user_id: string; username: string | null; last_seen_at: string | null; assigned: number; completed: number; late: number; avg_score: number | null }[]; totals: { assignments: number; completion_rate: number; avg_score: number | null } }

export type AttendanceStatus = 'present' | 'absent' | 'late' | 'excused';
export interface TeachAttendanceRow { user_id: string; username: string | null; status: AttendanceStatus | null; absent_total: number; late_total: number }
export interface TeachAnnouncement { id: string; class_id: string; class_name?: string; title: string; body: string; created_at: string }

export interface TeachRubric { id: string; title: string; criteria: { name: string; points: number }[] }
export interface TeachLessonPlanIn { class_id: string; title: string; lesson_date: string | null; duration_min: number | null; goals: string | null; flow: string | null; homework: string | null }
export interface TeachLessonPlan extends TeachLessonPlanIn { id: string }
export interface TeachQuestion { id: string; class_id: string; body: string; answer: string | null; answered_at: string | null; created_at: string; username?: string | null }
export interface TeachBankQuestion { id: string; question: string; options: string[]; answer_index: number; tag: string | null }
export interface TeachExitTicket { id: string; question: string; closed: boolean; created_at: string; student_count: number; answers: { username: string | null; answer: string }[] }
export interface TeachMyExitTicket { id: string; class_id: string; class_name: string; question: string; answer: string | null }
export interface TeachOrgOverview {
  org_id: string; name: string; active: boolean; expires_at: string | null; created_at: string | null; classes: number; students: number; assignments: number; completion_rate: number | null;
  teachers: { username: string | null; classes: number; students: number; assignments: number; completion_rate: number | null }[];
}
export interface TeachMyQuiz { id: string; class_name: string; index: number; total: number; question: string; options: string[]; revealed: boolean; answer_index: number | null; my_choice: number | null }
export interface TeachMyFile { id: string; class_id: string; class_name: string; name: string; size: number; created_at: string }
export interface TeachQuizState { id: string; index: number; total: number; revealed: boolean; finished: boolean; question: string; options: string[]; answer_index: number | null; answered: number; student_count: number; counts: number[] | null; leaders: { username: string | null; score: number }[] }
export interface TeachNotifyPrefs { on_question: boolean; on_submission: boolean; tell_assignment: boolean; tell_announcement: boolean }
export interface TeachReportCard {
  class_id: string; class_name: string; username: string | null; assigned: number; completed: number; late: number; avg_score: number | null; note: string;
  attendance: Record<'present' | 'absent' | 'late' | 'excused', number>;
  items: { id: string; title: string; due_at: string | null; done: boolean; late: boolean; score: number | null }[];
}
export interface TeachGroups { groups: { id: string; name: string }[]; students: { user_id: string; username: string | null; group_id: string | null }[] }

export interface TeachCell { state: 'done' | 'pending' | 'missing'; score: number | null }
export interface TeachAnalytics {
  students: { user_id: string; username: string | null; missing: number; absent: number; avg_score: number | null }[];
  assignments: { id: string; title: string }[];
  cells: Record<string, Record<string, TeachCell>>;
  totals: { completion_rate: number | null; avg_score: number | null; attendance_rate: number | null };
  weekly: { week_start: string; completed: number }[];
  distribution: number[];
  groups: { name: string; size: number; completion_rate: number | null; avg_score: number | null }[];
  hard_words: { term: string; meaning: string; wrong: number; attempted: number }[];
}

export interface TeachGradingRow { assignment_id: string; user_id: string; title: string; class_name: string; username: string | null; finished_at: string | null; late: boolean; score: number | null; teacher_score: number | null; feedback: string | null; graded: boolean }
export interface TeachTemplate { id: string; title: string; type: TeachType; instructions: string | null; payload: { set_id?: string; path?: string; name?: string } }

export const BADGE_KEYS = ['star', 'effort', 'punctual', 'progress', 'champion', 'helper'] as const;
export type BadgeKey = (typeof BADGE_KEYS)[number];
export interface TeachGoal { title: string; target: number; due: string | null; done: number }
export interface TeachBadge { id: string; user_id: string; username: string | null; badge: BadgeKey; note: string | null; created_at: string }
export interface TeachLeagueRow { user_id: string; username: string | null; rank: number; points: number; completed: number }
export interface TeachMotivation { class_name: string; league_visible: boolean; goal: TeachGoal | null; league: TeachLeagueRow[]; badges: TeachBadge[] }
export interface TeachMyMotivation { class_id: string; class_name: string; goal: TeachGoal | null; league: { rank: number; username: string | null; points: number; me: boolean }[] | null; badges: TeachBadge[] }

export const teachApi = {
  linkStatus: async (classId: string) => (await api.get<{ linked: boolean; created_at: string | null; last_used_at: string | null }>(`/teach/classes/${classId}/integration-key`)).data,
  createLinkKey: async (classId: string) => (await api.post<{ key: string }>(`/teach/classes/${classId}/integration-key`)).data.key,
  deleteLinkKey: async (classId: string) => { await api.delete(`/teach/classes/${classId}/integration-key`); },
  myMotivation: async () => (await api.get<{ items: TeachMyMotivation[] }>('/teach/my/motivation')).data.items,
  motivation: async (classId: string) => (await api.get<TeachMotivation>(`/teach/motivation/${classId}`)).data,
  saveMotivation: async (classId: string, b: { league_visible?: boolean; goal?: { title: string; target: number; due: string | null } | null }) => { await api.put(`/teach/motivation/${classId}`, b); },
  awardBadge: async (b: { class_id: string; user_id: string; badge: BadgeKey; note: string | null }) => (await api.post<TeachBadge>('/teach/badges', b)).data,
  removeBadge: async (id: string) => { await api.delete(`/teach/badges/${id}`); },
  grading: async () => (await api.get<{ items: TeachGradingRow[] }>('/teach/grading')).data.items,
  grade: async (assignmentId: string, userId: string, score: number | null, feedback: string | null) => { await api.put(`/teach/assignments/${assignmentId}/submissions/${userId}/grade`, { score, feedback }); },
  templates: async () => (await api.get<{ items: TeachTemplate[] }>('/teach/templates')).data.items,
  saveTemplate: async (assignmentId: string) => { await api.post('/teach/templates', { assignment_id: assignmentId }); },
  removeTemplate: async (id: string) => { await api.delete(`/teach/templates/${id}`); },
  analytics: async (classId: string) => (await api.get<TeachAnalytics>(`/teach/reports/analytics/${classId}`)).data,
  groups: async (classId: string) => (await api.get<TeachGroups>('/teach/groups', { params: { class_id: classId } })).data,
  createGroup: async (classId: string, name: string) => { await api.post('/teach/groups', { class_id: classId, name }); },
  removeGroup: async (id: string) => { await api.delete(`/teach/groups/${id}`); },
  setStudentGroup: async (classId: string, userId: string, groupId: string | null) => { await api.put(`/teach/groups/${classId}/members`, { user_id: userId, group_id: groupId }); },
  reportCard: async (classId: string, userId: string) => (await api.get<TeachReportCard>(`/teach/reports/card/${classId}/${userId}`)).data,
  saveReportNote: async (classId: string, userId: string, note: string) => { await api.put(`/teach/reports/card/${classId}/${userId}/note`, { note }); },
  myReportCards: async () => (await api.get<{ items: TeachReportCard[] }>('/teach/my/report-cards')).data.items,
  attendance: async (classId: string, day: string) => (await api.get<{ items: TeachAttendanceRow[] }>(`/teach/attendance/${classId}`, { params: { day } })).data.items,
  saveAttendance: async (classId: string, day: string, items: { user_id: string; status: AttendanceStatus }[]) => { await api.put(`/teach/attendance/${classId}`, { day, items }); },
  announcements: async (classId: string) => (await api.get<{ items: TeachAnnouncement[] }>('/teach/announcements', { params: { class_id: classId } })).data.items,
  createAnnouncement: async (b: { class_id: string; title: string; body: string }) => (await api.post<TeachAnnouncement>('/teach/announcements', b)).data,
  removeAnnouncement: async (id: string) => { await api.delete(`/teach/announcements/${id}`); },
  myAnnouncements: async () => (await api.get<{ items: TeachAnnouncement[] }>('/teach/my/announcements')).data.items,
  classReport: async (classId: string, days: number) => (await api.get<TeachReport>(`/teach/reports/class/${classId}`, { params: { days } })).data,
  timetable: async (classId: string) => (await api.get<{ items: TeachLesson[] }>('/teach/timetable', { params: { class_id: classId } })).data.items,
  saveTimetable: async (classId: string, entries: TeachLesson[]) => (await api.put<{ items: TeachLesson[] }>(`/teach/timetable/${classId}`, { entries })).data.items,
  myTimetable: async () => (await api.get<{ items: TeachLesson[] }>('/teach/my/timetable')).data.items,
  studyPlan: async (classId: string) => (await api.get<{ plan: TeachStudyPlan | null }>(`/teach/study-plans/${classId}`)).data.plan,
  saveStudyPlan: async (classId: string, b: TeachStudyPlanIn) => (await api.put<{ plan: TeachStudyPlan }>(`/teach/study-plans/${classId}`, b)).data.plan,
  deleteStudyPlan: async (classId: string) => { await api.delete(`/teach/study-plans/${classId}`); },
  myStudyPlans: async () => (await api.get<{ items: TeachStudyPlan[] }>('/teach/my/study-plans')).data.items,
  me: async () => (await api.get<TeachMe>('/teach/me')).data,
  classes: async () => (await api.get<{ items: TeachClass[] }>('/teach/classes')).data.items,
  getClass: async (id: string) => (await api.get<TeachClassDetail>(`/teach/classes/${id}`)).data,
  createClass: async (b: { org_id: string; name: string; target_language: string; level: string | null; exam_type: string | null }) => (await api.post<TeachClass>('/teach/classes', b)).data,
  updateClass: async (id: string, b: { name?: string; archived?: boolean }) => (await api.patch<TeachClass>(`/teach/classes/${id}`, b)).data,
  createInvite: async (id: string) => (await api.post<TeachInvite>(`/teach/classes/${id}/invite`, { expires_in_days: 30 })).data,
  removeStudent: async (classId: string, userId: string) => { await api.delete(`/teach/classes/${classId}/students/${userId}`); },
  assignments: async (classId?: string) => (await api.get<{ items: TeachAssignmentRow[] }>('/teach/assignments', { params: classId ? { class_id: classId } : {} })).data.items,
  createAssignment: async (b: { class_id: string; type: TeachType; title: string; instructions: string | null; payload: Record<string, unknown>; due_at: string | null; user_ids: string[] | null }) => (await api.post<TeachAssignment>('/teach/assignments', b)).data,
  results: async (id: string) => (await api.get<{ assignment: TeachAssignment; items: TeachResultRow[] }>(`/teach/assignments/${id}/results`)).data,
  removeAssignment: async (id: string) => { await api.delete(`/teach/assignments/${id}`); },
  joinPreview: async (code: string) => (await api.get<TeachJoinPreview>(`/teach/join/${encodeURIComponent(code)}`)).data,
  join: async (code: string, guardian = false) => (await api.post<{ class_id: string }>('/teach/join', { code, accept_share: true, guardian_consent: guardian })).data,
  rubrics: async () => (await api.get<{ items: TeachRubric[] }>('/teach/rubrics')).data.items,
  createRubric: async (b: { title: string; criteria: TeachRubric['criteria'] }) => { await api.post('/teach/rubrics', b); },
  removeRubric: async (id: string) => { await api.delete(`/teach/rubrics/${id}`); },
  lessonPlans: async (classId: string) => (await api.get<{ items: TeachLessonPlan[] }>('/teach/lesson-plans', { params: { class_id: classId } })).data.items,
  createLessonPlan: async (b: TeachLessonPlanIn) => { await api.post('/teach/lesson-plans', b); },
  removeLessonPlan: async (id: string) => { await api.delete(`/teach/lesson-plans/${id}`); },
  questions: async (classId: string) => (await api.get<{ items: TeachQuestion[] }>('/teach/questions', { params: { class_id: classId } })).data.items,
  answerQuestion: async (id: string, answer: string) => { await api.put(`/teach/questions/${id}`, { answer }); },
  removeQuestion: async (id: string) => { await api.delete(`/teach/questions/${id}`); },
  myQuestions: async () => (await api.get<{ items: TeachQuestion[] }>('/teach/my/questions')).data.items,
  askQuestion: async (classId: string, body: string) => { await api.post('/teach/my/questions', { class_id: classId, body }); },
  bank: async () => (await api.get<{ items: TeachBankQuestion[] }>('/teach/bank')).data.items,
  createBankQuestion: async (b: Omit<TeachBankQuestion, 'id'>) => { await api.post('/teach/bank', b); },
  removeBankQuestion: async (id: string) => { await api.delete(`/teach/bank/${id}`); },
  exitTickets: async (classId: string) => (await api.get<{ items: TeachExitTicket[] }>('/teach/exit-tickets', { params: { class_id: classId } })).data.items,
  createExitTicket: async (classId: string, question: string) => { await api.post('/teach/exit-tickets', { class_id: classId, question }); },
  closeExitTicket: async (id: string) => { await api.put(`/teach/exit-tickets/${id}/close`); },
  removeExitTicket: async (id: string) => { await api.delete(`/teach/exit-tickets/${id}`); },
  myExitTickets: async () => (await api.get<{ items: TeachMyExitTicket[] }>('/teach/my/exit-tickets')).data.items,
  answerExitTicket: async (id: string, answer: string) => { await api.post(`/teach/my/exit-tickets/${id}`, { answer }); },
  orgOverview: async () => (await api.get<{ items: TeachOrgOverview[] }>('/teach/org/overview')).data.items,
  myQuiz: async () => (await api.get<{ item: TeachMyQuiz | null }>('/teach/my/quiz')).data.item,
  answerQuiz: async (id: string, index: number, choice: number) => { await api.post(`/teach/my/quiz/${id}`, { index, choice }); },
  myFiles: async () => (await api.get<{ items: TeachMyFile[] }>('/teach/my/files')).data.items,
  fileUrl: async (id: string) => (await api.get<{ url: string }>(`/teach/files/${id}/url`)).data.url,
  quiz: async (classId: string) => (await api.get<{ item: TeachQuizState | null }>('/teach/quiz', { params: { class_id: classId } })).data.item,
  startQuiz: async (classId: string, ids: string[]) => { await api.post('/teach/quiz', { class_id: classId, question_ids: ids }); },
  advanceQuiz: async (id: string, index: number, revealed: boolean) => { await api.post(`/teach/quiz/${id}/advance`, { index, revealed }); },
  endQuiz: async (id: string) => { await api.post(`/teach/quiz/${id}/end`); },
  files: async (classId: string) => (await api.get<{ items: Omit<TeachMyFile, 'class_name'>[] }>('/teach/files', { params: { class_id: classId } })).data.items,
  uploadFile: async (classId: string, file: File) => {
    const form = new FormData();
    form.append('class_id', classId);
    form.append('file', file);
    await api.post('/teach/files', form, { headers: { 'Content-Type': 'multipart/form-data' } });
  },
  removeFile: async (id: string) => { await api.delete(`/teach/files/${id}`); },
  notifyPrefs: async () => (await api.get<TeachNotifyPrefs>('/teach/notify-prefs')).data,
  saveNotifyPrefs: async (p: TeachNotifyPrefs) => { await api.put('/teach/notify-prefs', p); },
  myClasses: async () => (await api.get<{ items: TeachMyClass[] }>('/teach/my/classes')).data.items,
  leaveClass: async (id: string) => { await api.delete(`/teach/my/classes/${id}`); },
  myAssignments: async () => (await api.get<{ items: TeachMyAssignment[] }>('/teach/my/assignments')).data.items,
  myAssignment: async (id: string) => (await api.get<TeachMyAssignment & { payload: TeachPayload }>(`/teach/my/assignments/${id}`)).data,
  submit: async (id: string, b: { correct: number; total: number; duration_sec: number; detail?: { wrong: string[] } }) => (await api.post<TeachMyAssignment>(`/teach/my/assignments/${id}/submit`, b)).data,
};

/** Girişten sonra: öğretmen rolündeki kullanıcı Lexis Teach'e, diğerleri verilen sayfaya gider. */
export async function teacherHome(fallback: string): Promise<string> {
  if (fallback !== '/dashboard') return fallback;
  const me = await teachApi.me().catch(() => null);
  return me?.organizations.some((o) => o.active && o.role === 'teacher') ? '/teach' : fallback;
}
