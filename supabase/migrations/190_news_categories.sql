-- News in Lexis: daha fazla haber çeşidi (28 Aralık 2026).
ALTER TABLE public.news_articles DROP CONSTRAINT IF EXISTS news_articles_category_check;
ALTER TABLE public.news_articles ADD CONSTRAINT news_articles_category_check CHECK (category IN
  ('science','space','nature','animals','technology','health','sports','culture','history','society','world'));
