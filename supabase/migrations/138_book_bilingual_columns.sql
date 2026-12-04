-- 138_book_bilingual_columns.sql — Dijital Kitap: çift dilli (EN/TR) anlatım ve altyazı (4 Aralık 2026)
-- Hikâye 2 "Kutsal Yolculuk" (series='kutsal-yolculuk') için Türkçe katman. Hikâye 1 satırlarında bu kolonlar NULL kalır.
-- EN anlatım : mevcut audio_path / timeline / paragraphs / words / quiz / title.
-- TR anlatım : audio_path_tr / timeline_tr / paragraphs_tr / words_tr / quiz_tr / title_tr.
-- Altyazı    : cümle bazlı eşleşme (paragraphs[p][s] <-> paragraphs_tr[p][s]); ayrı kolon gerekmez.
--              EN anlatımda TR altyazı  = paragraphs_tr[p][s], zaman = timeline (EN ses).
--              TR anlatımda EN altyazı  = paragraphs[p][s],    zaman = timeline_tr (TR ses).
ALTER TABLE public.cartoon_books
  ADD COLUMN IF NOT EXISTS title_tr text;

ALTER TABLE public.cartoon_book_chapters
  ADD COLUMN IF NOT EXISTS title_tr text,
  ADD COLUMN IF NOT EXISTS paragraphs_tr jsonb,
  ADD COLUMN IF NOT EXISTS words_tr jsonb,
  ADD COLUMN IF NOT EXISTS quiz_tr jsonb,
  ADD COLUMN IF NOT EXISTS audio_path_tr text,
  ADD COLUMN IF NOT EXISTS audio_duration_ms_tr integer,
  ADD COLUMN IF NOT EXISTS timeline_tr jsonb;
