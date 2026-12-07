-- 142_speaking_game_modes.sql
--
-- "Telaffuz" oyun modlari -- Aralik 2026, kullanici istegi: Duolingo
-- benzeri "dinle, soyle, anlik geri bildirim al". Detay ve asama plani:
-- docs/telaffuz-plani.md.
--
--   speaking     -> kelime seslendirilir, kullanici tekrar eder
--   speak_recall -> anlam gosterilir, kullanici hedef dildeki kelimeyi soyler
--
-- Ikisi de games.py'de typing/listening ile AYNI next-word/attempt akisini
-- kullanir; ses kaydi sunucuya gonderilmez (cihaz ici konusma tanima,
-- is_correct istemcide hesaplanir). XP "ilk denemede dogru" kuralina tabidir
-- (bkz. LEXIS_XP_YENI_KURALLAR.md).
--
-- game_mode enum'u PUBLIC (006_xp_and_games.sql); degerler 123_lingo_game_mode.sql
-- ile ayni desende eklenir. xp_source_type, app/services/xp_service.py::XPSourceType
-- ile BIRLIKTE guncellenmelidir (yoksa award_xp() hata verir).
ALTER TYPE public.game_mode ADD VALUE IF NOT EXISTS 'speaking';
ALTER TYPE public.game_mode ADD VALUE IF NOT EXISTS 'speak_recall';

ALTER TYPE public.xp_source_type ADD VALUE IF NOT EXISTS 'game_speaking';
ALTER TYPE public.xp_source_type ADD VALUE IF NOT EXISTS 'game_speak_recall';
