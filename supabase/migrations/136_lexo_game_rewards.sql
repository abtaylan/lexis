-- 136_lexo_game_rewards.sql — Lexo & Lexa oyunları: XP, oyun kaydı, Günlük Macera + seri rozeti (4 Aralık 2026)
-- Python tarafı: xp_service.py XPSourceType + XP_AMOUNTS ile BİRLİKTE; api/routes/cartoon.py.
ALTER TYPE public.xp_source_type ADD VALUE IF NOT EXISTS 'cartoon_game';
ALTER TYPE public.xp_source_type ADD VALUE IF NOT EXISTS 'cartoon_daily';

CREATE TABLE IF NOT EXISTS public.cartoon_game_plays (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id    uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  game       text NOT NULL,
  score      int  NOT NULL,
  total      int  NOT NULL,
  xp         int  NOT NULL DEFAULT 0,
  played_on  date NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_cartoon_game_plays_user_day ON public.cartoon_game_plays(user_id, played_on);

CREATE TABLE IF NOT EXISTS public.cartoon_game_daily (
  user_id      uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  day          date NOT NULL,
  score        int  NOT NULL,
  total        int  NOT NULL,
  xp           int  NOT NULL DEFAULT 0,
  streak       int  NOT NULL DEFAULT 1,
  completed_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, day)
);

ALTER TABLE public.cartoon_game_plays ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cartoon_game_daily ENABLE ROW LEVEL SECURITY;

INSERT INTO public.badges (code, name_tr, name_en, description_tr, description_en, icon_emoji, kind, category, requirement_tr, requirement_en)
VALUES ('lexo_daily_7', 'Macera Serisi', 'Adventure Streak',
        'Lexo & Lexa Günlük Macera''yı 7 gün üst üste tamamladın!', 'You completed the Lexo & Lexa Daily Adventure 7 days in a row!', '🔥',
        'achievement', 'cartoon', 'Günlük Macera''yı 7 gün üst üste tamamla', 'Complete the Daily Adventure 7 days in a row')
ON CONFLICT (code) DO NOTHING;
