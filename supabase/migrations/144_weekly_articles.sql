-- 144_weekly_articles.sql
-- Haftalik Makale (8 Aralik 2026): her Pazartesi yayinlanan, kullanicinin seviyesine (A1-C2) gore satir sayisi
-- artan makale. Satir sayilari: A1 8, A2 12, B1 16, B2 22, C1 30, C2 40.
-- Is akisi: draft_tr (Turkce onay taslagi) -> approved_tr (Behcet onayi) -> published (diger dillere cevrildi, yayinda).
-- content: ogrenilen dil kodu -> { title, levels:{A1:[satirlar],...}, keywords:[{word, meanings:{tr:..,en:..}}],
--          quiz:[{q, options:[..], answer:int, why:{tr:..}}], closing }
-- Yazma SADECE service role / admin API; kullanici okuma yayinlanmis makalelerle sinirli (API supabase_admin kullanir).
CREATE TABLE IF NOT EXISTS public.weekly_articles (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug         text NOT NULL UNIQUE,                 -- orn. 2026-50
  week_no      int  NOT NULL,
  publish_date date NOT NULL UNIQUE,                 -- Pazartesi
  topic        text NOT NULL,                        -- konu etiketi (Gazze & Filistin, Afrika, ...)
  title_tr     text NOT NULL,
  status       text NOT NULL DEFAULT 'draft_tr' CHECK (status IN ('draft_tr','approved_tr','published')),
  sources      text,                                 -- "UNICEF, BM Haber, OCHA"
  draft_tr     jsonb,                                -- Turkce onay taslagi (satir satir Turkce karsiliklar dahil)
  content      jsonb NOT NULL DEFAULT '{}'::jsonb,   -- yukaridaki sema
  published_at timestamptz,
  created_at   timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_weekly_articles_pub ON public.weekly_articles(status, publish_date DESC);

CREATE TABLE IF NOT EXISTS public.weekly_article_reads (
  user_id      uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  article_id   uuid NOT NULL REFERENCES public.weekly_articles(id) ON DELETE CASCADE,
  level        text NOT NULL,
  quiz_score   int,
  completed_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, article_id)
);

ALTER TABLE public.weekly_articles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.weekly_article_reads ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS weekly_article_reads_own ON public.weekly_article_reads;
CREATE POLICY weekly_article_reads_own ON public.weekly_article_reads FOR SELECT TO authenticated USING (user_id = auth.uid());

-- XP kaynagi (Python tarafi: xp_service.py XPSourceType + XP_AMOUNTS ile BIRLIKTE)
ALTER TYPE public.xp_source_type ADD VALUE IF NOT EXISTS 'article_read';
