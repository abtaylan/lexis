-- 143_lexis_clip.sql
-- 8 Aralik 2026 -- "Lexis Clip" (muzikle dil ogrenme): AI uretimi sarkilar + oyun kayitlari + gunluk can.
-- Tasarim: content/muzikle-ogrenme/PROJE.md. Sarki sozleri (lyrics) kendi uretimimizdir,
-- ucuncu taraf sozu YOKTUR. Yazma islemleri backend (service role) uzerinden yapilir.

CREATE TABLE IF NOT EXISTS public.clip_songs (
  id             uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug           text NOT NULL UNIQUE,            -- ornek: en-a1-001-morning
  lang           text NOT NULL,                   -- en, es, de ...
  level          text NOT NULL,                   -- A1..C2 (sarkinin dil seviyesi)
  title          text NOT NULL,
  duration_sec   numeric(6,1),
  audio_url      text NOT NULL,
  lyrics         jsonb NOT NULL,                  -- lyrics.json (lines, words, blanks, glossary)
  license_status text NOT NULL DEFAULT 'prototype_noncommercial'
                 CHECK (license_status IN ('prototype_noncommercial','commercial_ok')),
  is_published   boolean NOT NULL DEFAULT false,
  published_at   timestamptz,
  created_at     timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_clip_songs_lang_level ON public.clip_songs(lang, level) WHERE is_published;

CREATE TABLE IF NOT EXISTS public.clip_plays (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  song_id     uuid NOT NULL REFERENCES public.clip_songs(id) ON DELETE CASCADE,
  model       int  NOT NULL CHECK (model BETWEEN 1 AND 6),
  difficulty  text NOT NULL DEFAULT 'basic'       -- oyun zorlugu: basic|normal|advance|extreme|pro (sarki seviyesinden bagimsiz)
              CHECK (difficulty IN ('basic','normal','advance','extreme','pro')),
  good        int  NOT NULL DEFAULT 0,
  total       int  NOT NULL DEFAULT 0,
  flawless    boolean NOT NULL DEFAULT false,    -- art arda hatasiz = carpan kotasi doldu
  multiplier  int  NOT NULL DEFAULT 1,
  xp_awarded  int  NOT NULL DEFAULT 0,
  played_on   date NOT NULL,
  created_at  timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_clip_plays_user ON public.clip_plays(user_id, played_on DESC);
CREATE INDEX IF NOT EXISTS idx_clip_plays_dedupe ON public.clip_plays(user_id, song_id, model, difficulty, played_on);

-- Gunluk can: satir yoksa o gun 5 can var; used = bugun harcanan.
CREATE TABLE IF NOT EXISTS public.clip_lives (
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  day     date NOT NULL,
  used    int  NOT NULL DEFAULT 0,
  PRIMARY KEY (user_id, day)
);

-- Can bitince devam: ayni gun+sarki icin 1. = reklam, sonrakiler artan XP bedeli
CREATE TABLE IF NOT EXISTS public.clip_continues (
  id        bigserial PRIMARY KEY,
  user_id   uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  song_id   uuid NOT NULL REFERENCES public.clip_songs(id) ON DELETE CASCADE,
  day       date NOT NULL,
  n         int  NOT NULL CHECK (n >= 1),
  method    text NOT NULL CHECK (method IN ('ad','xp')),
  xp_spent  int  NOT NULL DEFAULT 0 CHECK (xp_spent >= 0),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_clip_continues_user ON public.clip_continues(user_id, song_id, day);

ALTER TABLE public.clip_songs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.clip_continues ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.clip_plays ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.clip_lives ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS clip_songs_read ON public.clip_songs;
CREATE POLICY clip_songs_read ON public.clip_songs FOR SELECT TO authenticated USING (is_published);
DROP POLICY IF EXISTS clip_plays_own ON public.clip_plays;
CREATE POLICY clip_plays_own ON public.clip_plays FOR SELECT TO authenticated USING (user_id = auth.uid());
DROP POLICY IF EXISTS clip_lives_own ON public.clip_lives;
CREATE POLICY clip_lives_own ON public.clip_lives FOR SELECT TO authenticated USING (user_id = auth.uid());

DROP POLICY IF EXISTS clip_continues_own ON public.clip_continues;
CREATE POLICY clip_continues_own ON public.clip_continues FOR SELECT TO authenticated USING (user_id = auth.uid());

-- XP kaynagi (Python tarafi: xp_service.py XPSourceType + XP_AMOUNTS ile BIRLIKTE)
ALTER TYPE public.xp_source_type ADD VALUE IF NOT EXISTS 'clip_play';

-- Ses dosyalari (herkese acik okuma; yukleme sadece service role)
INSERT INTO storage.buckets (id, name, public, file_size_limit)
VALUES ('clip-audio', 'clip-audio', true, 20971520)
ON CONFLICT (id) DO UPDATE SET file_size_limit = excluded.file_size_limit;
