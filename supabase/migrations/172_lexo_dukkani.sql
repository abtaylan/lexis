-- E2 "Lexo'nun Dükkânı" (26 Aralık 2026): kullanıcının kalıcı dükkânı (öğrenilen dil başına)
CREATE TABLE IF NOT EXISTS public.shop_states (
  user_id    uuid        NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  learn      varchar(8)  NOT NULL,
  state      jsonb       NOT NULL,
  version    integer     NOT NULL DEFAULT 0,
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, learn)
);
ALTER TABLE public.shop_states ENABLE ROW LEVEL SECURITY;
