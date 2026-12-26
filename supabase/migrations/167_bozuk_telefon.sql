-- 167: Bozuk Telefon (26 Aralık 2026, B4) — zincirleme çeviri. Oda durumu tek jsonb satırında.
-- RLS açık, politika yok => yalnızca backend erişir.

ALTER TYPE public.xp_source_type ADD VALUE IF NOT EXISTS 'game_phone';

CREATE TABLE IF NOT EXISTS public.phone_rooms (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code       varchar(8)  NOT NULL UNIQUE,
  host_id    uuid        NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  state      jsonb       NOT NULL,
  version    integer     NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS phone_rooms_host_idx ON public.phone_rooms (host_id, created_at DESC);
ALTER TABLE public.phone_rooms ENABLE ROW LEVEL SECURITY;
