-- 151: Harf Çemberi (15 Aralık 2026) — A'dan Z'ye harf çemberi kelime oyunu (Pasapalabra tarzı).
-- 1) exam_word_cards: sınav kelime kartları (YDS/YÖKDİL/IELTS/TOEFL ve diğer dillerin sınavları). Kelimeler öğrenilen dilde,
--    anlamlar meanings jsonb içinde ana dile göre ({"tr": "...", "en": "..."}).
-- 2) harf_runs: bir oyun turu (süre, harf listesi, imleç). Cevaplar yalnızca sunucuda; istemciye çözülmeden gönderilmez.
-- RLS açık, politika yok => yalnızca backend (service role) erişir.

ALTER TYPE public.xp_source_type ADD VALUE IF NOT EXISTS 'game_harf_cemberi';

CREATE TABLE IF NOT EXISTS public.exam_word_cards (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  lang       varchar(5)  NOT NULL,                 -- kelimenin dili (öğrenilen dil)
  word       text        NOT NULL,
  pos        varchar(20) NOT NULL,                 -- noun | verb | adjective | adverb | other
  cefr       varchar(2),
  exams      text[]      NOT NULL DEFAULT '{}',    -- ör. {yds,yokdil,ielts,toefl}
  definition text,                                 -- öğrenilen dilde kısa tanım
  meanings   jsonb       NOT NULL DEFAULT '{}'::jsonb,  -- ana dil -> anlam
  example    text,
  is_active  boolean     NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS exam_word_cards_uniq ON public.exam_word_cards (lang, lower(word), pos);
CREATE INDEX IF NOT EXISTS exam_word_cards_lookup ON public.exam_word_cards (lang, is_active, pos);
CREATE INDEX IF NOT EXISTS exam_word_cards_exams ON public.exam_word_cards USING gin (exams);
ALTER TABLE public.exam_word_cards ENABLE ROW LEVEL SECURITY;

CREATE TABLE IF NOT EXISTS public.harf_runs (
  id             uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id        uuid        NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  learning_lang  varchar(5)  NOT NULL,
  native_lang    varchar(5)  NOT NULL,
  source         text        NOT NULL CHECK (source IN ('exam','pool','own')),
  exam           text,                              -- source='exam' ise sınav kodu (yds/yokdil/ielts/toefl/...) veya NULL (hepsi)
  total_seconds  integer     NOT NULL,
  started_at     timestamptz NOT NULL DEFAULT now(),
  ends_at        timestamptz NOT NULL,
  finished_at    timestamptz,
  status         text        NOT NULL DEFAULT 'active' CHECK (status IN ('active','finished')),
  items          jsonb       NOT NULL DEFAULT '[]'::jsonb,  -- [{letter,src,id,word,meaning,definition,pos,status}]
  cursor         integer     NOT NULL DEFAULT 0,
  correct        integer     NOT NULL DEFAULT 0,
  wrong          integer     NOT NULL DEFAULT 0,
  passed         integer     NOT NULL DEFAULT 0,
  xp             integer     NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS harf_runs_user_idx ON public.harf_runs (user_id, started_at DESC);
ALTER TABLE public.harf_runs ENABLE ROW LEVEL SECURITY;
