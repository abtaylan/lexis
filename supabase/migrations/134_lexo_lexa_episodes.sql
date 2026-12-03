-- 134_lexo_lexa_episodes.sql
-- 3 Aralik 2026 -- "Lexo & Lexa" cizgi film serisinin uygulama ici entegrasyonu:
-- bolum listesi + her bolumun kelimeleri + kullanicinin mini quiz tamamlamasi.
-- Gunluk uretim gorevi her yeni bolumu yayinlayinca cartoon_episodes'a satir
-- ekler (is_published=true, youtube_url dolu) ve kelimeleri cartoon_episode_words'e yazar.

CREATE TABLE IF NOT EXISTS public.cartoon_episodes (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  season        int  NOT NULL,
  episode       int  NOT NULL,
  title         text NOT NULL,
  summary       text,
  youtube_url   text,
  level         text NOT NULL DEFAULT 'B1',
  is_published  boolean NOT NULL DEFAULT false,
  published_at  timestamptz,
  created_at    timestamptz NOT NULL DEFAULT now(),
  UNIQUE (season, episode)
);

CREATE TABLE IF NOT EXISTS public.cartoon_episode_words (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  episode_id  uuid NOT NULL REFERENCES public.cartoon_episodes(id) ON DELETE CASCADE,
  position    int  NOT NULL DEFAULT 0,
  word        text NOT NULL,
  definition  text NOT NULL,
  word_type   text,
  UNIQUE (episode_id, word)
);
CREATE INDEX IF NOT EXISTS idx_cartoon_words_episode ON public.cartoon_episode_words(episode_id, position);

CREATE TABLE IF NOT EXISTS public.cartoon_quiz_completions (
  user_id      uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  episode_id   uuid NOT NULL REFERENCES public.cartoon_episodes(id) ON DELETE CASCADE,
  score        int  NOT NULL,
  total        int  NOT NULL,
  completed_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, episode_id)
);

ALTER TABLE public.cartoon_episodes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cartoon_episode_words ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cartoon_quiz_completions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS cartoon_episodes_read ON public.cartoon_episodes;
CREATE POLICY cartoon_episodes_read ON public.cartoon_episodes FOR SELECT TO authenticated USING (is_published);
DROP POLICY IF EXISTS cartoon_words_read ON public.cartoon_episode_words;
CREATE POLICY cartoon_words_read ON public.cartoon_episode_words FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.cartoon_episodes e WHERE e.id = episode_id AND e.is_published));
DROP POLICY IF EXISTS cartoon_quiz_own ON public.cartoon_quiz_completions;
CREATE POLICY cartoon_quiz_own ON public.cartoon_quiz_completions FOR SELECT TO authenticated USING (user_id = auth.uid());

-- XP kaynagi (Python tarafi: xp_service.py XPSourceType + XP_AMOUNTS ile BIRLIKTE)
ALTER TYPE public.xp_source_type ADD VALUE IF NOT EXISTS 'cartoon_quiz';

-- Rozet
INSERT INTO public.badges (code, name_tr, name_en, description_tr, description_en, icon_emoji, kind, category, requirement_tr, requirement_en)
VALUES ('lexo_lexa_fan', 'Lexo & Lexa Hayranı', 'Lexo & Lexa Fan',
        'Lexo & Lexa bölüm quizini tamamladın!', 'You completed a Lexo & Lexa episode quiz!', '🎬',
        'achievement', 'cartoon', 'Bir Lexo & Lexa bölüm quizini tamamla', 'Complete a Lexo & Lexa episode quiz')
ON CONFLICT (code) DO NOTHING;

-- Tohum: ilk uc bolum (S01E01 yayinda; E02/E03 yayinlaninca is_published=true + youtube_url girilecek)
INSERT INTO public.cartoon_episodes (season, episode, title, summary, youtube_url, level, is_published, published_at) VALUES
 (1,1,'The Treasure Nobody Wanted','Captain Rook digs up every island for treasure, Lexo keeps saying one word, and his little sister Lexa has the last laugh.','https://youtube.com/shorts/J2id8OeW-tc','B1',true,'2026-12-03 08:00+00'),
 (1,2,'The Ghost Ship Delivery','One parcel, one haunted ship, and a very surprising sender: can Lexo and his sister Lexa save the day?',NULL,'B1',false,NULL),
 (1,3,'Mutiny Over Lunch','Captain Rook''s soup is so bland that the whole crew rebels, until Lexo''s little sister Lexa sails in with a secret spice.',NULL,'B1',false,NULL)
ON CONFLICT (season, episode) DO NOTHING;

INSERT INTO public.cartoon_episode_words (episode_id, position, word, definition)
SELECT e.id, w.pos, w.word, w.def FROM public.cartoon_episodes e JOIN (VALUES
 (1,1,1,'rumor','a story nobody has proven'),
 (1,1,2,'suspicious','feeling something is wrong'),
 (1,1,3,'sneak','move quietly, unseen'),
 (1,1,4,'dig','to make a hole in the ground'),
 (1,1,5,'bargain','a great price for what you get'),
 (1,2,1,'haunted','visited by ghosts'),
 (1,2,2,'deliver','to bring something to someone'),
 (1,2,3,'whisper','to speak very softly'),
 (1,2,4,'shiver','to shake from cold or fear'),
 (1,2,5,'parcel','a package wrapped to send'),
 (1,3,1,'mutiny','a revolt against the captain'),
 (1,3,2,'complain','to say you are not happy'),
 (1,3,3,'demand','to ask for something strongly'),
 (1,3,4,'recipe','instructions for cooking a dish'),
 (1,3,5,'bland','with very little flavor')
) AS w(s,ep,pos,word,def) ON e.season = w.s AND e.episode = w.ep
ON CONFLICT (episode_id, word) DO NOTHING;
