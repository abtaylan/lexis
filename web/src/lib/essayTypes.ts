// essayTypes.ts — Yazma Atölyesi tipleri ve renkleri.
// BU DOSYA web ve mobilde BİREBİR AYNIDIR: web/src/lib/essayTypes.ts <-> mobile/src/lib/essayTypes.ts

export type EssayCategory = 'opening' | 'transition' | 'counter' | 'recommend' | 'conclusion';
export type EssayFormality = 'formal' | 'neutral' | 'business';

export const CATEGORIES: EssayCategory[] = ['opening', 'transition', 'counter', 'recommend', 'conclusion'];

export const CATEGORY_COLORS: Record<EssayCategory, { bg: string; ink: string; line: string }> = {
  opening: { bg: '#FFE8B8', ink: '#4A3300', line: '#E0A21B' },
  transition: { bg: '#CFE9FF', ink: '#0E3A66', line: '#4C9BE8' },
  counter: { bg: '#DCD3FF', ink: '#2A1A70', line: '#7B5CFA' },
  recommend: { bg: '#CDEFD9', ink: '#0F4A2A', line: '#3DAE6B' },
  conclusion: { bg: '#FFD6DD', ink: '#6B1325', line: '#E8647A' },
};

export const categoryColor = (c: string | undefined) => CATEGORY_COLORS[(c as EssayCategory)] ?? CATEGORY_COLORS.transition;

export const TRACK_CATEGORY: Record<string, EssayCategory> = { exam: 'opening', business: 'transition', academic: 'counter', daily: 'recommend' };

export interface EssayTrack { id: string; slug: string; name_tr: string; color: string; sort_order: number; lesson_count: number; completed_count: number; }
export interface EssayTracksResponse { available: boolean; tracks: EssayTrack[]; continue_lesson_slug: string | null; }
export interface EssayLessonSummary { id: string; slug: string; track_slug: string; title_tr: string; summary_tr: string; level: string; exam_relevance: string[]; sort_order: number; step: number; completed: boolean; }

export interface EssayExercise {
  type: 'choice' | 'order' | 'label' | 'fill' | 'rewrite';
  prompt_tr: string;
  sentence?: string | null;
  text?: string;
  options?: string[];
  items?: string[];
  answer?: number | number[] | string;
  answers?: string[];
  sample_answer?: string;
  explain_tr?: string;
}

export interface EssayModel { title_tr: string; prompt_en: string; comment_tr?: string; segments: { category: string; label_tr?: string; text: string; note_tr?: string }[]; }

export interface EssayLessonDetail extends EssayLessonSummary {
  steps: {
    rule?: { title_tr: string; body_md: string };
    sections?: { title_tr: string; body_md: string }[];
    vocab?: { term: string; meaning_tr: string; example: string }[];
    models?: EssayModel[];
    mistakes?: { wrong: string; correct: string; note_tr?: string }[];
    example?: { intro_tr?: string; segments: { category: string; label_tr?: string; text: string }[] };
    mistake?: { wrong: string; correct: string; note_tr?: string };
    exercises?: EssayExercise[];
  };
  writing_task: { prompt_en?: string; instructions_tr?: string; min_words?: number; template_slug?: string | null; checklist_tr?: string[]; extra_prompts_en?: string[] } | null;
  next_slug: string | null;
}

export interface EssayBlock { key: string; type: string; name_tr: string; color: string; categories: string[]; word_target: number; hint_tr: string; }
export interface EssayTemplate {
  id: string; slug: string; track_slug: string; title_tr: string; description_tr: string; blocks: EssayBlock[]; word_target: number;
  time_limit_minutes: number | null; exam: string | null; sample_prompt: string | null;
  model_essay: { segments: { block: string; category: string; text: string }[] } | null; sort_order: number;
}
export interface EssayPhrase { id: string; category: EssayCategory; text: string; meaning_tr: string; formality: EssayFormality; example: string; tip_tr: string | null; tracks: string[]; blocks: string[]; }
export interface EssayBlockContent { key: string; text: string; }
export interface EssayDraft { id: string; template_slug: string | null; title: string; blocks_content: EssayBlockContent[]; word_count: number; status: string; updated_at: string; }
