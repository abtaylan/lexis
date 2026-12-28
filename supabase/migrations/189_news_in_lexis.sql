-- 189_news_in_lexis.sql
-- News in Lexis (28 Aralik 2026): 3 seviyeli, 13 dilli kisa haberler. lexiswords.com/news herkese acik.
-- content: dil kodu -> { title, levels: { "1"|"2"|"3": { text:[paragraf], words:[{w,d}], q } } }
-- Okuma ve yazma yalnizca backend (service role) uzerinden; RLS acik, politika yok.
CREATE TABLE IF NOT EXISTS public.news_articles (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug         text NOT NULL UNIQUE,
  publish_date date NOT NULL,
  category     text NOT NULL CHECK (category IN ('science','space','nature','technology','culture','world')),
  title_tr     text NOT NULL,
  sources      text,
  status       text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','published')),
  content      jsonb NOT NULL DEFAULT '{}'::jsonb,
  published_at timestamptz,
  created_at   timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_news_articles_pub ON public.news_articles(status, publish_date DESC);
ALTER TABLE public.news_articles ENABLE ROW LEVEL SECURITY;
