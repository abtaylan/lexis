-- 150: Karakterim — kullanıcının 3D karakter yapılandırması (14 Aralık 2026).
-- Tek satır/kullanıcı; config jsonb (bkz. backend/app/services/character_catalog.py). Erişim yalnızca service-role (RLS açık, politika yok).
CREATE TABLE IF NOT EXISTS public.user_characters (
  user_id    uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  config     jsonb NOT NULL DEFAULT '{}'::jsonb,
  updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.user_characters ENABLE ROW LEVEL SECURITY;
