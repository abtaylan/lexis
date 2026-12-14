-- 149_lexo_story_badges_ozbekistan_bozkir.sql — Hikâye 5 "Özbekistan" (sezon 37–45, eksikse) ve Hikâye 6 "Bozkır" (sezon 46–54) sezon tamamlama rozetleri (14 Aralık 2026).
-- 141_lexo_story_badges_balkanlar.sql kalıbı; sezon numaraları genel ve sürekli (bkz. cartoon.py::STORIES). Tekrar çalıştırılabilir (ON CONFLICT DO NOTHING).
INSERT INTO public.badges (code, name_tr, name_en, description_tr, description_en, icon_emoji, kind, category, requirement_tr, requirement_en)
SELECT 'lexo_season_' || n,
       'Hikâye ' || ((n - 1) / 9 + 1) || ' · Sezon ' || ((n - 1) % 9 + 1) || ' Tamamlandı',
       'Story ' || ((n - 1) / 9 + 1) || ' · Season ' || ((n - 1) % 9 + 1) || ' Complete',
       ((n - 1) % 9 + 1) || '. sezonun bütün bölüm quizlerini tamamladın!',
       'You completed every episode quiz of season ' || ((n - 1) % 9 + 1) || '!',
       CASE WHEN n >= 46 THEN '🐎' ELSE '🕌' END, 'achievement', 'cartoon',
       'Hikâye ' || ((n - 1) / 9 + 1) || ', ' || ((n - 1) % 9 + 1) || '. sezondaki 10 bölümün quizini tamamla',
       'Complete the quiz of all 10 episodes in story ' || ((n - 1) / 9 + 1) || ', season ' || ((n - 1) % 9 + 1)
FROM generate_series(37, 54) AS n
ON CONFLICT (code) DO NOTHING;
