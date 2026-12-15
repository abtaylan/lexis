-- 156_fishing_duel.sql
--
-- Olta Duellosu (balik tutma) -- 15 Aralik 2026, docs/OLTA_DUELLOSU_PROJE.md.
-- Kelimeyi ILK dogru bilen turdaki baligi tutar (mode='fishing'). Mevcut
-- duels/duel_rounds/duel_answers altyapisi yeniden kullanilir, sadece
-- "hiz belirleyici" turlar icin su alanlar eklenir:
--
--  * duel_rounds.winner_id / won_at -- baligi tutan oyuncu ve SUNUCU zamani.
--    Atomik karar: UPDATE ... WHERE winner_id IS NULL (duels.py::_claim_fish).
--  * duel_rounds.fish_kind / fish_points -- balik turu (small/medium/big/
--    golden) ve degeri (1/2/3/5). Tur URETILIRKEN belirlenir.
--  * duel_answers.fishing_wrong_count / fishing_lock_until -- yanlis cevapta
--    1,8 sn "olta dolandi" kilidi (sunucu saatiyle).
--  * duels.roadmap_stage / roadmap_node -- "Sisteme karsi" yol haritasindan
--    acilan mac (bolum/dugum); NULL ise normal oda.
--  * fishing_roadmap_progress -- yol haritasi ilerlemesi (kullanici basina
--    tamamlanan dugumler).
--
-- GUVENLIK: duel_rounds / duel_answers icin client policy'si YOK (bkz. 037)
-- ve BIR SEY DEGISMEDI -- yeni kolonlar da sadece backend (service-role)
-- tarafindan okunur/yazilir.

ALTER TYPE public.game_mode ADD VALUE IF NOT EXISTS 'fishing';

ALTER TABLE public.duel_rounds
  ADD COLUMN IF NOT EXISTS winner_id   uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS won_at      timestamptz,
  ADD COLUMN IF NOT EXISTS fish_kind   varchar(10),
  ADD COLUMN IF NOT EXISTS fish_points integer NOT NULL DEFAULT 0;

COMMENT ON COLUMN public.duel_rounds.winner_id IS
  'Sadece mode=fishing: bu turdaki baligi ilk dogru bilen oyuncu (NULL = henuz tutulmadi / balik kacti).';
COMMENT ON COLUMN public.duel_rounds.won_at IS
  'Sadece mode=fishing: baligin tutuldugu SUNUCU zamani (bot icin planlanan cevap zamani).';
COMMENT ON COLUMN public.duel_rounds.fish_kind IS
  'Sadece mode=fishing: small | medium | big | golden.';
COMMENT ON COLUMN public.duel_rounds.fish_points IS
  'Sadece mode=fishing: bu baligin puan degeri (small 1, medium 2, big 3, golden 5).';

ALTER TABLE public.duel_answers
  ADD COLUMN IF NOT EXISTS fishing_wrong_count integer NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS fishing_lock_until  timestamptz;

COMMENT ON COLUMN public.duel_answers.fishing_wrong_count IS
  'Sadece mode=fishing: bu kullanicinin bu turdaki yanlis deneme sayisi.';
COMMENT ON COLUMN public.duel_answers.fishing_lock_until IS
  'Sadece mode=fishing: son yanlis cevaptan sonra olta kilidinin bitis zamani.';

ALTER TABLE public.duels
  ADD COLUMN IF NOT EXISTS roadmap_stage integer,
  ADD COLUMN IF NOT EXISTS roadmap_node  integer;

COMMENT ON COLUMN public.duels.roadmap_stage IS
  'Olta Duellosu yol haritasi bolumu (1-5); NULL = yol haritasindan acilmayan normal oda.';
COMMENT ON COLUMN public.duels.roadmap_node IS
  'Olta Duellosu yol haritasi dugumu (1-based, bolum icinde).';

CREATE TABLE IF NOT EXISTS public.fishing_roadmap_progress (
    user_id      uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    stage        integer NOT NULL CHECK (stage >= 1),
    node         integer NOT NULL CHECK (node >= 1),
    best_score   integer NOT NULL DEFAULT 0,
    completed_at timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (user_id, stage, node)
);

ALTER TABLE public.fishing_roadmap_progress ENABLE ROW LEVEL SECURITY;

CREATE POLICY "fishing_roadmap_progress_select_own" ON public.fishing_roadmap_progress
  FOR SELECT USING (auth.uid() = user_id);
