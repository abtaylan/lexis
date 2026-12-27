import { api } from './client';
import type { ExamCalendarItem, ExamPlan, ExamPlanCreate } from './types';

// 27 Aralık 2026 — ÖSYM sınav takvimi + sınava göre tarihli çalışma planı.
// Bkz. backend/app/api/routes/exam_calendar.py ve migration 174.
export const examCalendarApi = {
  list: async (): Promise<ExamCalendarItem[]> => {
    const res = await api.get('/exam-calendar');
    return res.data.exams;
  },
  plans: async (): Promise<ExamPlan[]> => {
    const res = await api.get('/exam-calendar/plans');
    return res.data.plans;
  },
  createPlan: async (data: ExamPlanCreate): Promise<ExamPlan> => {
    const res = await api.post<ExamPlan>('/exam-calendar/plans', data);
    return res.data;
  },
  deletePlan: async (id: string): Promise<void> => {
    await api.delete(`/exam-calendar/plans/${id}`);
  },
};
