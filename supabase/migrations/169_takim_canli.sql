-- 169: Takım Canlı (26 Aralık 2026, B6) — takımlı canlı zincir. Oda durumu tek jsonb satırında.
-- RLS açık, politika yok => yalnızca backend erişir.

ALTER TYPE public.xp_source_type ADD VALUE IF NOT EXISTS 'game_teamlive';

CREATE TABLE IF NOT EXISTS public.teamlive_rooms (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code       varchar(8)  NOT NULL UNIQUE,
  host_id    uuid        NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  state      jsonb       NOT NULL,
  version    integer     NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS teamlive_rooms_host_idx ON public.teamlive_rooms (host_id, created_at DESC);
ALTER TABLE public.teamlive_rooms ENABLE ROW LEVEL SECURITY;
