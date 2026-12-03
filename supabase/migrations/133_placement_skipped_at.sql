-- 133_placement_skipped_at.sql
-- 3 Aralik 2026 -- kullanici istegi: seviye tespit sinavi ilk giriste artik
-- zorunlu degil. Kullanici 'Simdilik atla' secerse seviye A1 kabul edilir ve
-- 3 gun sure taninir; 3. gunun sonunda sinav tekrar zorunlu olur (bkz.
-- backend/app/api/routes/exams.py::get_placement_status / skip_placement).
ALTER TABLE public.user_learning_languages
  ADD COLUMN IF NOT EXISTS placement_skipped_at timestamptz;
