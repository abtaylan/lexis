-- B8 "Lav Kaçışı" (26 Aralık 2026): oda tablosu + XP türü
ALTER TYPE public.xp_source_type ADD VALUE IF NOT EXISTS 'game_lava';
CREATE TABLE IF NOT EXISTS public.lava_rooms (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code       varchar(8)  NOT NULL UNIQUE,
  host_id    uuid        NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  state      jsonb       NOT NULL,
  version    integer     NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS lava_rooms_host_idx ON public.lava_rooms (host_id, created_at DESC);
ALTER TABLE public.lava_rooms ENABLE ROW LEVEL SECURITY;
