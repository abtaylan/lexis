-- 162: Kelime Setlerim (24 Aralık 2026) — kullanıcının kendi kelime setleri + Çalışma Planları (set grupları).
-- Pekiştir > Kelime Setlerim. Set tek bir dil çiftine bağlıdır (13 dilin hepsi). Paylaşım kodu ile kopyalanabilir.
-- RLS açık, politika yok => yalnızca backend (service role) erişir.

CREATE TABLE IF NOT EXISTS public.study_plans (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id    uuid        NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name       varchar(80) NOT NULL,
  position   integer     NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS study_plans_user_idx ON public.study_plans (user_id, position);
ALTER TABLE public.study_plans ENABLE ROW LEVEL SECURITY;

CREATE TABLE IF NOT EXISTS public.word_sets (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     uuid        NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  plan_id     uuid        REFERENCES public.study_plans(id) ON DELETE SET NULL,
  name        varchar(80) NOT NULL,
  source_lang varchar(10) NOT NULL REFERENCES public.languages(code),  -- öğrenilen dil (kelimenin dili)
  target_lang varchar(10) NOT NULL REFERENCES public.languages(code),  -- anlamın dili
  position    integer     NOT NULL DEFAULT 0,
  share_code  varchar(12) UNIQUE,
  copied_from uuid,
  created_at  timestamptz NOT NULL DEFAULT now(),
  updated_at  timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS word_sets_user_idx ON public.word_sets (user_id, plan_id, position);
ALTER TABLE public.word_sets ENABLE ROW LEVEL SECURITY;

CREATE TABLE IF NOT EXISTS public.word_set_items (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  set_id     uuid         NOT NULL REFERENCES public.word_sets(id) ON DELETE CASCADE,
  user_id    uuid         NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  term       varchar(200) NOT NULL,
  meaning    text         NOT NULL,
  example    text,
  word_type  varchar(30),                 -- isteğe bağlı etiket: noun | verb | adjective | adverb | other
  position   integer      NOT NULL DEFAULT 0,
  created_at timestamptz  NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS word_set_items_set_idx ON public.word_set_items (set_id, position);
CREATE INDEX IF NOT EXISTS word_set_items_user_idx ON public.word_set_items (user_id);
ALTER TABLE public.word_set_items ENABLE ROW LEVEL SECURITY;

-- Kart başına ilerleme: box 0..5 (Leitner), doğru/yanlış sayacı
CREATE TABLE IF NOT EXISTS public.word_set_progress (
  user_id    uuid     NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  item_id    uuid     NOT NULL REFERENCES public.word_set_items(id) ON DELETE CASCADE,
  box        smallint NOT NULL DEFAULT 0,
  correct    integer  NOT NULL DEFAULT 0,
  wrong      integer  NOT NULL DEFAULT 0,
  last_seen  timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, item_id)
);
ALTER TABLE public.word_set_progress ENABLE ROW LEVEL SECURITY;
