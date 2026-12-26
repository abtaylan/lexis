-- 165: Kelime Arenası (26 Aralık 2026, B3) — 3 canlı eleme / ilk 50 puan. Oda durumu tek jsonb satırında.
-- RLS açık, politika yok => yalnızca backend (service role) erişir.

ALTER TYPE public.xp_source_type ADD VALUE IF NOT EXISTS 'game_arena';

CREATE TABLE IF NOT EXISTS public.arena_rooms (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code       varchar(8)  NOT NULL UNIQUE,
  host_id    uuid        NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  state      jsonb       NOT NULL,
  version    integer     NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS arena_rooms_host_idx ON public.arena_rooms (host_id, created_at DESC);
ALTER TABLE public.arena_rooms ENABLE ROW LEVEL SECURITY;
