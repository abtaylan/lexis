-- 148: Odak Odasi (ortak calisma odasi) -- 14 Aralik 2026. Backend: api/routes/focus.py
-- Kararlar: bot yok (yalnizca gercek kullanici), ucretsiz, cocuk modunda takma ad + sohbet yok + raporla.
-- Gizlilik: focus_presence herkese okunur (Realtime icin) ama user_id ICERMEZ; yalnizca takma ad, durum, koltuk, kiyafet.
-- focus_sessions/focus_reports RLS acik, politika YOK => yalnizca backend (service role) erisir.

ALTER TYPE public.xp_source_type ADD VALUE IF NOT EXISTS 'focus_session';

CREATE TABLE IF NOT EXISTS public.focus_rooms (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name       text NOT NULL,
  theme      text NOT NULL DEFAULT 'study',
  capacity   int  NOT NULL DEFAULT 12 CHECK (capacity BETWEEN 2 AND 40),
  is_active  boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.focus_rooms ENABLE ROW LEVEL SECURITY;

CREATE TABLE IF NOT EXISTS public.focus_sessions (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  room_id         uuid NOT NULL REFERENCES public.focus_rooms(id) ON DELETE CASCADE,
  planned_min     int  NOT NULL CHECK (planned_min BETWEEN 5 AND 120),
  started_at      timestamptz NOT NULL DEFAULT now(),
  last_heartbeat  timestamptz NOT NULL DEFAULT now(),
  heartbeat_count int  NOT NULL DEFAULT 0,
  ended_at        timestamptz,
  status          text NOT NULL DEFAULT 'active' CHECK (status IN ('active','completed','abandoned')),
  xp_awarded      int  NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS focus_sessions_user_idx   ON public.focus_sessions (user_id, started_at DESC);
CREATE INDEX IF NOT EXISTS focus_sessions_active_idx ON public.focus_sessions (room_id) WHERE status = 'active';
-- Bir kullanicinin ayni anda tek aktif oturumu olabilir.
CREATE UNIQUE INDEX IF NOT EXISTS focus_sessions_one_active ON public.focus_sessions (user_id) WHERE status = 'active';
ALTER TABLE public.focus_sessions ENABLE ROW LEVEL SECURITY;

-- Odadakilerin herkese acik gorunumu. user_id YOK.
CREATE TABLE IF NOT EXISTS public.focus_presence (
  public_id  uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  room_id    uuid NOT NULL REFERENCES public.focus_rooms(id) ON DELETE CASCADE,
  session_id uuid NOT NULL UNIQUE REFERENCES public.focus_sessions(id) ON DELETE CASCADE,
  seat       int  NOT NULL CHECK (seat >= 0),
  nickname   text NOT NULL,
  state      text NOT NULL DEFAULT 'focus' CHECK (state IN ('focus','break')),
  outfit     jsonb NOT NULL DEFAULT '{}'::jsonb,
  joined_at  timestamptz NOT NULL DEFAULT now(),
  UNIQUE (room_id, seat)
);
CREATE INDEX IF NOT EXISTS focus_presence_room_idx ON public.focus_presence (room_id);
ALTER TABLE public.focus_presence ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS focus_presence_read ON public.focus_presence;
CREATE POLICY focus_presence_read ON public.focus_presence FOR SELECT TO anon, authenticated USING (true);

CREATE TABLE IF NOT EXISTS public.focus_reports (
  id               uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  reporter_id      uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  reported_user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  room_id          uuid REFERENCES public.focus_rooms(id) ON DELETE SET NULL,
  reason           text,
  created_at       timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.focus_reports ENABLE ROW LEVEL SECURITY;

-- Engelleme: engelleyen, engellenenle ayni odaya dusmez.
CREATE TABLE IF NOT EXISTS public.focus_blocks (
  user_id         uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  blocked_user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  created_at      timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, blocked_user_id)
);
ALTER TABLE public.focus_blocks ENABLE ROW LEVEL SECURITY;

-- Realtime: yalnizca focus_presence (user_id icermez). "Uyan ve yeniden cek" deseni (bkz. 067_duel_realtime.sql).
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables
    WHERE pubname = 'supabase_realtime' AND schemaname = 'public' AND tablename = 'focus_presence'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.focus_presence;
  END IF;
END $$;
