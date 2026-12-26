-- 163: Kandır Beni (26 Aralık 2026) — sahte tanım oyunu (B1). Oda durumu tek jsonb satırında tutulur,
-- eşzamanlı yazım `version` alanıyla korunur. RLS açık, politika yok => yalnızca backend (service role) erişir.

ALTER TYPE public.xp_source_type ADD VALUE IF NOT EXISTS 'game_bluff';

CREATE TABLE IF NOT EXISTS public.bluff_rooms (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code       varchar(8)  NOT NULL UNIQUE,
  host_id    uuid        NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  state      jsonb       NOT NULL,
  version    integer     NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS bluff_rooms_host_idx ON public.bluff_rooms (host_id, created_at DESC);
ALTER TABLE public.bluff_rooms ENABLE ROW LEVEL SECURITY;

-- Oyuncuların yazdığı sahte tanımlar için şikâyet kaydı (mağaza kullanıcı içeriği kuralı).
CREATE TABLE IF NOT EXISTS public.bluff_reports (
  id               uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  reporter_id      uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  reported_user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  room_id          uuid REFERENCES public.bluff_rooms(id) ON DELETE SET NULL,
  content          varchar(200) NOT NULL,
  created_at       timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.bluff_reports ENABLE ROW LEVEL SECURITY;
