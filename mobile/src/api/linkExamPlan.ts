// Adında takvimdeki bir sınav geçen şablon ("2027-YDS/1 Programı") uygulanınca
// o sınav için plan da kaydedilir; böylece Sınav Takvimi'nde işaretli görünür.
import { examCalendarApi } from './examCalendar';
import type { ScheduleCreate } from './types';

export async function linkExamPlan(templateName: string, kind: 'ready' | 'custom', items: ScheduleCreate[]): Promise<void> {
  try {
    const name = templateName.toUpperCase();
    const exam = (await examCalendarApi.list())
      .filter((e) => name.includes(e.name.toUpperCase()))
      .sort((a, b) => b.name.length - a.name.length)[0];
    if (!exam) return;
    const d = new Date();
    await examCalendarApi.createPlan({
      exam_calendar_id: exam.id,
      start_date: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`,
      template_kind: kind,
      template_name: templateName,
      items: items.map((i) => ({
        day_of_week: i.day_of_week,
        time_slot: i.time_slot,
        activity: i.activity,
        duration_min: i.duration_min ?? 30,
        link_url: i.link_url || undefined,
      })),
    });
  } catch {
    // Sınav bağlanamazsa program yine uygulanmış olur.
  }
}
