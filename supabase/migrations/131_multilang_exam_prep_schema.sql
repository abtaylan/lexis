-- 131: Sınav Hazırlık Alanı çok dilli genişleme (30 Kasım 2026, Görev 4).
-- 1) exam_type enum'una 11 dilin ana sınavları eklenir (placement zaten 077'de eklenmişti).
-- 2) exam_tactics dil-bağımsız değildi (tamamen İngilizce sınavlara özeldi): learning_lang eklenir,
--    mevcut 94 satır 'en' işaretlenir.
-- 3) exam_catalog: her dil için sınav tanıtım bilgisi (uygulama içi liste + web sitesi + sosyal tanıtım için tek kaynak).
ALTER TYPE public.exam_type ADD VALUE IF NOT EXISTS 'goethe';
ALTER TYPE public.exam_type ADD VALUE IF NOT EXISTS 'testdaf';
ALTER TYPE public.exam_type ADD VALUE IF NOT EXISTS 'dele';
ALTER TYPE public.exam_type ADD VALUE IF NOT EXISTS 'siele';
ALTER TYPE public.exam_type ADD VALUE IF NOT EXISTS 'delf';
ALTER TYPE public.exam_type ADD VALUE IF NOT EXISTS 'tcf';
ALTER TYPE public.exam_type ADD VALUE IF NOT EXISTS 'cils';
ALTER TYPE public.exam_type ADD VALUE IF NOT EXISTS 'celi';
ALTER TYPE public.exam_type ADD VALUE IF NOT EXISTS 'caple';
ALTER TYPE public.exam_type ADD VALUE IF NOT EXISTS 'celpe_bras';
ALTER TYPE public.exam_type ADD VALUE IF NOT EXISTS 'torfl';
ALTER TYPE public.exam_type ADD VALUE IF NOT EXISTS 'arabic_prof';
ALTER TYPE public.exam_type ADD VALUE IF NOT EXISTS 'jlpt';
ALTER TYPE public.exam_type ADD VALUE IF NOT EXISTS 'topik';
ALTER TYPE public.exam_type ADD VALUE IF NOT EXISTS 'hsk';
ALTER TYPE public.exam_type ADD VALUE IF NOT EXISTS 'nt2';

ALTER TABLE public.exam_tactics ADD COLUMN IF NOT EXISTS learning_lang text NOT NULL DEFAULT 'en';
CREATE INDEX IF NOT EXISTS exam_tactics_lang_idx ON public.exam_tactics (learning_lang, sort_order);

CREATE TABLE IF NOT EXISTS public.exam_catalog (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  learning_lang text NOT NULL,
  exam_code text NOT NULL,               -- exam_type enum değeriyle aynı
  name text NOT NULL,                    -- kısa ad (örn. Goethe-Zertifikat)
  full_name text,                        -- resmi ad
  issuer text,                           -- düzenleyen kurum
  cefr_range text,                       -- örn. A1–C2
  summary_tr text NOT NULL,
  summary_en text NOT NULL,
  sections jsonb NOT NULL DEFAULT '[]'::jsonb,  -- [{name, name_tr, description_tr}]
  official_url text,
  sort_order int NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'published' CHECK (status IN ('draft','published')),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (learning_lang, exam_code)
);
ALTER TABLE public.exam_catalog ENABLE ROW LEVEL SECURITY;
CREATE POLICY "exam_catalog_select_published" ON public.exam_catalog FOR SELECT USING (status = 'published');
CREATE POLICY "exam_catalog_admin_all" ON public.exam_catalog FOR ALL USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'));
