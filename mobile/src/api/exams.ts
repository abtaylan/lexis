// src/api/exams.ts — Sınav Hazırlık Alanı API istemcisi. games.ts ile aynı desen.
import { api } from './client';
import type {
  AddWordFromQuestionResult,
  ExamAttemptResult,
  ExamFinishResult,
  ExamPracticeQuestionsResult,
  ExamQuestionSuggestionInput,
  ExamTacticItem,
  ExamQuestionSuggestionResult,
  QuestionReportInput,
  QuestionReportResult,
  ExamSession,
  ExamSessionMode,
  ExamType,
  ExamTypeInfo,
  NextQuestionResult,
  PlacementStatusResult,
  WeakTopicsResult,
} from './types';

export const examsApi = {
  catalog: async (): Promise<{ learning_lang: string; exams: { exam_type: ExamType; lang: string; question_count: number; your_language: boolean; playable: boolean }[] }> => (await api.get('/exams/exam-catalog')).data,
  listExamTypes: async (): Promise<ExamTypeInfo[]> => {
    const res = await api.get<ExamTypeInfo[]>('/exams/exam-types');
    return res.data;
  },
  // "Sınav Taktikleri" (23 Kasım 2026) -- liste ekranı için tüm taktikler.
  listTactics: async (): Promise<ExamTacticItem[]> => {
    const res = await api.get<ExamTacticItem[]>('/exams/tactics');
    return res.data;
  },
  createSession: async (
    exam_type: ExamType,
    session_mode: ExamSessionMode,
    total_questions?: number
  ): Promise<ExamSession> => {
    const res = await api.post<ExamSession>('/exams/sessions', { exam_type, session_mode, total_questions });
    return res.data;
  },
  nextQuestion: async (sessionId: string): Promise<NextQuestionResult> => {
    const res = await api.get<NextQuestionResult>(`/exams/sessions/${sessionId}/next-question`);
    return res.data;
  },
  submitAttempt: async (
    sessionId: string,
    data: { question_id: string; selected_option: string; time_taken_ms?: number }
  ): Promise<ExamAttemptResult> => {
    const res = await api.post<ExamAttemptResult>(`/exams/sessions/${sessionId}/attempt`, data);
    return res.data;
  },
  finishSession: async (sessionId: string): Promise<ExamFinishResult> => {
    const res = await api.post<ExamFinishResult>(`/exams/sessions/${sessionId}/finish`);
    return res.data;
  },
  addWordFromQuestion: async (questionId: string): Promise<AddWordFromQuestionResult> => {
    const res = await api.post<AddWordFromQuestionResult>(`/exams/questions/${questionId}/add-word`);
    return res.data;
  },
  // Sınav Hazırlık İstatistik & İçerik Motoru Faz 2 — kullanıcı soru önerisi.
  suggestQuestion: async (data: ExamQuestionSuggestionInput): Promise<ExamQuestionSuggestionResult> => {
    const res = await api.post<ExamQuestionSuggestionResult>('/exams/questions/suggest', data);
    return res.data;
  },
  // "Hata bildirimi" butonu — 16 Ekim 2026 (bkz. backend exams.py::report_question)
  reportQuestion: async (questionId: string, data: QuestionReportInput): Promise<QuestionReportResult> => {
    const res = await api.post<QuestionReportResult>(`/exams/questions/${questionId}/report`, data);
    return res.data;
  },
  // Madde #3b — yanlış cevaptan sonra aynı konudan ekstra pratik soru seti.
  practiceQuestionsByTopic: async (
    topicTag: string,
    opts?: { examType?: ExamType; excludeQuestionId?: string; limit?: number; translationLimit?: number }
  ): Promise<ExamPracticeQuestionsResult> => {
    const params: Record<string, string | number> = {};
    if (opts?.examType) params.exam_type = opts.examType;
    if (opts?.excludeQuestionId) params.exclude_question_id = opts.excludeQuestionId;
    if (opts?.limit) params.limit = opts.limit;
    // 23 Ekim 2026 -- test sorularına ek çeviri sorusu sayısı (bkz. backend translation_limit).
    if (opts?.translationLimit) params.translation_limit = opts.translationLimit;
    const res = await api.get<ExamPracticeQuestionsResult>(
      `/exams/topics/${encodeURIComponent(topicTag)}/practice-questions`,
      { params }
    );
    return res.data;
  },
  // Görev Haritası v2 (10 Eylül 2026) — exam-topic-practice ekranında
  // cevaplanan her soru için (bkz. web/src/lib/api.ts'teki aynı fonksiyon).
  // XP/session'a etkisi yok, sadece Görev Haritası'nın 'grammar_topic'
  // düğümlerini ölçülebilir kılar.
  logTopicPracticeAttempt: async (topicTag: string, questionId: string | null, isCorrect: boolean): Promise<void> => {
    try {
      await api.post(`/exams/topics/${encodeURIComponent(topicTag)}/practice-attempt`, {
        question_id: questionId,
        is_correct: isCorrect,
      });
    } catch {
      // sessizce yut -- sadece Görev Haritası ilerlemesi icin, kritik degil
    }
  },
  // 23 Ekim 2026 -- çeviri cümlesi pratiği (serbest metin) için hafif log --
  // XP verilmez, exam_sessions/exam_attempts'e DOKUNULMAZ (bkz. web/src/lib/api.ts
  // içindeki aynı fonksiyon).
  logTopicTranslationAttempt: async (
    topicTag: string,
    questionId: string,
    submittedText: string,
    isCorrect: boolean
  ): Promise<void> => {
    try {
      await api.post(`/exams/topics/${encodeURIComponent(topicTag)}/translation-attempt`, {
        question_id: questionId,
        submitted_text: submittedText,
        is_correct: isCorrect,
      });
    } catch {
      // sessizce yut -- kritik degil
    }
  },
  // Madde #3c — haftalık/günlük zayıf konu özeti (dashboard widget'ı için).
  weakTopics: async (days = 7, limit = 5): Promise<WeakTopicsResult> => {
    const res = await api.get<WeakTopicsResult>('/exams/stats/weak-topics', {
      params: { days, limit },
    });
    return res.data;
  },
  // 18 Eylül 2026 — kullanıcı isteği: "sisteme girer girmez hemen seviye
  // tespit sınavına yönlendirilsin". dashboard.tsx bunu her odak kazandığında
  // çağırıp needs_placement=true ise exam-prep?examType=placement'a yönlendirir.
  placementStatus: async (): Promise<PlacementStatusResult> => {
    const res = await api.get<PlacementStatusResult>('/exams/placement/status');
    return res.data;
  },
  // 3 Aralık 2026 — seviye tespit sınavını şimdilik atla (A1 kabul, 3 gün süre).
  skipPlacement: async (): Promise<PlacementStatusResult> => {
    const res = await api.post<PlacementStatusResult>('/exams/placement/skip');
    return res.data;
  },
};
