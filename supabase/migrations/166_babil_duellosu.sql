-- 166: Babil Düellosu (26 Aralık 2026, B2) — iki dil, aynı kavram. Oda durumu tek jsonb satırında.
-- winner_lang/loser_lang/finished_at haftalık dil ligi içindir. RLS açık, politika yok => yalnızca backend erişir.

ALTER TYPE public.xp_source_type ADD VALUE IF NOT EXISTS 'game_babel';

CREATE TABLE IF NOT EXISTS public.babel_rooms (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code        varchar(8)  NOT NULL UNIQUE,
  host_id     uuid        NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  state       jsonb       NOT NULL,
  version     integer     NOT NULL DEFAULT 0,
  winner_lang varchar(5),
  loser_lang  varchar(5),
  finished_at timestamptz,
  created_at  timestamptz NOT NULL DEFAULT now(),
  updated_at  timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS babel_rooms_host_idx ON public.babel_rooms (host_id, created_at DESC);
CREATE INDEX IF NOT EXISTS babel_rooms_finished_idx ON public.babel_rooms (finished_at) WHERE finished_at IS NOT NULL;
ALTER TABLE public.babel_rooms ENABLE ROW LEVEL SECURITY;
