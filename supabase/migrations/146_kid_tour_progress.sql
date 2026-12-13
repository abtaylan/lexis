-- 146: Çocuk modu Dünya Turu ilerlemesi (cihazdan DB'ye) + güncel CEFR/MEB seviyesi + liderlik tablosu.
-- Tek satır/kullanıcı: konu anahtarları dile özgü olduğu için tüm diller tek kayıtta tutulur.
CREATE TABLE IF NOT EXISTS public.kid_tour_progress (
  user_id     uuid PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
  done        text[]  NOT NULL DEFAULT '{}',
  chests      text[]  NOT NULL DEFAULT '{}',
  stars       jsonb   NOT NULL DEFAULT '{}'::jsonb,
  xp          int     NOT NULL DEFAULT 0,
  star_total  int     NOT NULL DEFAULT 0,
  cefr_level  text,
  meb_level   text,
  updated_at  timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS kid_tour_progress_rank_idx ON public.kid_tour_progress (xp DESC, star_total DESC);
ALTER TABLE public.kid_tour_progress ENABLE ROW LEVEL SECURITY;
