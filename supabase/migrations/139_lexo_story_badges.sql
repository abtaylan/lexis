-- 139_lexo_story_badges.sql — Hikâye 2 (sezon 10–18) ve Hikâye 3 (sezon 19–27) sezon tamamlama rozetleri (5 Aralık 2026).
-- Sezon numaraları genel ve sürekli; Macera Yol Haritası hikâye bazında gruplar (bkz. cartoon.py::STORIES).
-- Hikâye 1 (1–9) rozetleri 137_lexo_badges.sql'de zaten var.
INSERT INTO public.badges (code, name_tr, name_en, description_tr, description_en, icon_emoji, kind, category, requirement_tr, requirement_en)
SELECT 'lexo_season_' || n,
       'Hikâye ' || ((n - 1) / 9 + 1) || ' · Sezon ' || ((n - 1) % 9 + 1) || ' Tamamlandı',
       'Story ' || ((n - 1) / 9 + 1) || ' · Season ' || ((n - 1) % 9 + 1) || ' Complete',
       ((n - 1) % 9 + 1) || '. sezonun bütün bölüm quizlerini tamamladın!',
       'You completed every episode quiz of season ' || ((n - 1) % 9 + 1) || '!',
       CASE WHEN (n - 1) / 9 = 1 THEN '🕌' ELSE '🏰' END, 'achievement', 'cartoon',
       'Hikâye ' || ((n - 1) / 9 + 1) || ', ' || ((n - 1) % 9 + 1) || '. sezondaki 10 bölümün quizini tamamla',
       'Complete the quiz of all 10 episodes in story ' || ((n - 1) / 9 + 1) || ', season ' || ((n - 1) % 9 + 1)
FROM generate_series(10, 27) AS n
ON CONFLICT (code) DO NOTHING;
