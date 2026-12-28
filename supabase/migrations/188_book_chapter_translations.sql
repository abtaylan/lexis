-- 188_book_chapter_translations.sql — Dijital Kitap: EN ve TR disindaki dillerin metin/ses katmani (28 Aralik 2026).
-- TR mevcut *_tr sutunlarinda kalir (eski mobil surumler ve ses hatti oradan okur).
CREATE TABLE IF NOT EXISTS public.cartoon_book_chapter_translations (
  chapter_id uuid NOT NULL REFERENCES public.cartoon_book_chapters(id) ON DELETE CASCADE,
  lang text NOT NULL CHECK (lang IN ('de','fr','es','it','pt','nl','ru','ar','ja','ko','zh')),
  title text NOT NULL,
  paragraphs jsonb NOT NULL,
  words jsonb NOT NULL DEFAULT '[]'::jsonb,
  quiz jsonb NOT NULL DEFAULT '[]'::jsonb,
  timeline jsonb,
  audio_path text,
  audio_duration_ms integer,
  is_published boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (chapter_id, lang)
);
ALTER TABLE public.cartoon_book_chapter_translations ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS book_translations_read ON public.cartoon_book_chapter_translations;
CREATE POLICY book_translations_read ON public.cartoon_book_chapter_translations
  FOR SELECT USING (
    is_published AND EXISTS (
      SELECT 1 FROM public.cartoon_book_chapters c
      WHERE c.id = chapter_id AND c.is_published
    )
  );
GRANT SELECT ON public.cartoon_book_chapter_translations TO anon, authenticated;
REVOKE INSERT, UPDATE, DELETE, TRUNCATE ON public.cartoon_book_chapter_translations FROM anon, authenticated;
