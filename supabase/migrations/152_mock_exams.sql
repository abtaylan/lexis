-- 152: YDS / YÖKDİL deneme ve canlı sınavlar (15 Aralık 2026).
-- mock_questions: deneme/canlı sınav soru bankası (pratik havuzundan AYRI; 5 şıklı, ÖSYM formatı).
--   pool='practice' => mock_no ile 80'lik denemelere dizilir; pool='live' => live_exam_id'ye bağlı rezerv soru, sınav bitene kadar kimseye gösterilmez.
-- mock_sessions / mock_answers: bir sınav girişi ve cevapları (sunucu zamanlayıcı, tek giriş).
-- live_exams / live_exam_polls / live_exam_votes: yılda 4 canlı sınav, tarih anketi.
-- RLS açık, politika yok => yalnızca backend (service role) erişir.

CREATE TABLE IF NOT EXISTS public.mock_questions (
  id             uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  exam_type      text NOT NULL CHECK (exam_type IN ('yds','yokdil')),
  lang           varchar(5) NOT NULL DEFAULT 'en',
  field          text CHECK (field IN ('fen','saglik','sosyal')),       -- yalnız YÖKDİL
  category       text NOT NULL,                                          -- blueprint kodu (vocab, grammar, cloze, reading ...)
  pool           text NOT NULL DEFAULT 'practice' CHECK (pool IN ('practice','live')),
  mock_no        integer,                                                -- practice: 1..25
  live_exam_id   uuid,                                                   -- live: bağlı canlı sınav
  position       integer,                                                -- sınav içi sıra 1..80
  group_key      text,                                                   -- ortak metinli sorular (cloze/okuma)
  passage        text,
  question_text  text NOT NULL,
  options        jsonb NOT NULL,                                         -- [{"id":"a","text":"..."} x5]
  correct_option varchar(1) NOT NULL,
  explanation    text,
  topic_tag      text,
  status         text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','verified','rejected')),
  ai_verdict     text,
  created_at     timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS mock_q_lookup ON public.mock_questions (exam_type, lang, field, pool, mock_no, position);
CREATE INDEX IF NOT EXISTS mock_q_live ON public.mock_questions (live_exam_id, position);
CREATE INDEX IF NOT EXISTS mock_q_cat ON public.mock_questions (exam_type, lang, field, category, status);
ALTER TABLE public.mock_questions ENABLE ROW LEVEL SECURITY;

CREATE TABLE IF NOT EXISTS public.live_exams (
  id             uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  exam_type      text NOT NULL CHECK (exam_type IN ('yds','yokdil')),
  lang           varchar(5) NOT NULL DEFAULT 'en',
  field          text CHECK (field IN ('fen','saglik','sosyal')),
  title          text NOT NULL,
  year           integer NOT NULL,
  season         integer NOT NULL CHECK (season BETWEEN 1 AND 4),        -- yılda 4 sınav
  status         text NOT NULL DEFAULT 'polling' CHECK (status IN ('polling','scheduled','live','finished','cancelled')),
  starts_at      timestamptz,                                            -- anket sonucu belirlenir
  duration_min   integer NOT NULL DEFAULT 180,
  join_window_min integer NOT NULL DEFAULT 15,                           -- başlangıçtan sonra en geç 15 dk içinde bağlan
  poll_closes_at timestamptz,
  created_at     timestamptz NOT NULL DEFAULT now(),
  UNIQUE (exam_type, lang, field, year, season)
);
ALTER TABLE public.live_exams ENABLE ROW LEVEL SECURITY;

CREATE TABLE IF NOT EXISTS public.live_exam_options (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  live_exam_id uuid NOT NULL REFERENCES public.live_exams(id) ON DELETE CASCADE,
  starts_at    timestamptz NOT NULL
);
CREATE TABLE IF NOT EXISTS public.live_exam_votes (
  option_id    uuid NOT NULL REFERENCES public.live_exam_options(id) ON DELETE CASCADE,
  live_exam_id uuid NOT NULL REFERENCES public.live_exams(id) ON DELETE CASCADE,
  user_id      uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at   timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (live_exam_id, user_id)                                    -- sınav başına tek oy
);
ALTER TABLE public.live_exam_options ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.live_exam_votes ENABLE ROW LEVEL SECURITY;

CREATE TABLE IF NOT EXISTS public.mock_sessions (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id       uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  exam_type     text NOT NULL,
  lang          varchar(5) NOT NULL DEFAULT 'en',
  field         text,
  kind          text NOT NULL CHECK (kind IN ('short','full','live')),
  mock_no       integer,
  live_exam_id  uuid REFERENCES public.live_exams(id),
  question_ids  uuid[] NOT NULL,                                         -- sıralı soru kimlikleri
  started_at    timestamptz NOT NULL DEFAULT now(),
  ends_at       timestamptz NOT NULL,
  finished_at   timestamptz,
  status        text NOT NULL DEFAULT 'active' CHECK (status IN ('active','finished')),
  correct       integer,
  total         integer,
  score         numeric(5,1),                                            -- 100 üzerinden
  elapsed_sec   integer,
  by_category   jsonb
);
CREATE INDEX IF NOT EXISTS mock_sess_user ON public.mock_sessions (user_id, started_at DESC);
CREATE UNIQUE INDEX IF NOT EXISTS mock_sess_live_once ON public.mock_sessions (user_id, live_exam_id) WHERE live_exam_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS mock_sess_rank ON public.mock_sessions (exam_type, lang, field, kind, mock_no, live_exam_id, status, score DESC);
ALTER TABLE public.mock_sessions ENABLE ROW LEVEL SECURITY;

CREATE TABLE IF NOT EXISTS public.mock_answers (
  session_id  uuid NOT NULL REFERENCES public.mock_sessions(id) ON DELETE CASCADE,
  question_id uuid NOT NULL REFERENCES public.mock_questions(id) ON DELETE CASCADE,
  selected    varchar(1),
  is_correct  boolean,
  PRIMARY KEY (session_id, question_id)
);
ALTER TABLE public.mock_answers ENABLE ROW LEVEL SECURITY;
