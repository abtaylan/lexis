-- 164: Eşleştirme Çılgınlığı (26 Aralık 2026, C1) — 90 sn kelime-anlam eşleştirme + haftalık skor tablosu.
-- RLS açık, politika yok => yalnızca backend (service role) erişir.

ALTER TYPE public.xp_source_type ADD VALUE IF NOT EXISTS 'game_match';

CREATE TABLE IF NOT EXISTS public.match_runs (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     uuid        NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  lang        varchar(8)  NOT NULL,
  source      varchar(48) NOT NULL DEFAULT 'system',
  level       varchar(16) NOT NULL DEFAULT 'intermediate',
  deck_size   integer     NOT NULL,
  status      varchar(10) NOT NULL DEFAULT 'active',
  score       integer     NOT NULL DEFAULT 0,
  correct     integer     NOT NULL DEFAULT 0,
  wrong       integer     NOT NULL DEFAULT 0,
  xp          integer     NOT NULL DEFAULT 0,
  started_at  timestamptz NOT NULL DEFAULT now(),
  finished_at timestamptz
);
CREATE INDEX IF NOT EXISTS match_runs_week_idx ON public.match_runs (lang, started_at DESC, score DESC) WHERE status = 'finished';
CREATE INDEX IF NOT EXISTS match_runs_user_idx ON public.match_runs (user_id, started_at DESC);
ALTER TABLE public.match_runs ENABLE ROW LEVEL SECURITY;
