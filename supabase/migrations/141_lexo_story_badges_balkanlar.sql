-- 141_lexo_story_badges_balkanlar.sql — Hikâye 4 "Balkanlar" (sezon 28–36) sezon tamamlama rozetleri (7 Aralık 2026).
-- 139_lexo_story_badges.sql kalıbı; sezon numaraları genel ve sürekli (bkz. cartoon.py::STORIES). Tekrar çalıştırılabilir (ON CONFLICT DO NOTHING).
INSERT INTO public.badges (code, name_tr, name_en, description_tr, description_en, icon_emoji, kind, category, requirement_tr, requirement_en)
SELECT 'lexo_season_' || n,
       'Hikâye ' || ((n - 1) / 9 + 1) || ' · Sezon ' || ((n - 1) % 9 + 1) || ' Tamamlandı',
       'Story ' || ((n - 1) / 9 + 1) || ' · Season ' || ((n - 1) % 9 + 1) || ' Complete',
       ((n - 1) % 9 + 1) || '. sezonun bütün bölüm quizlerini tamamladın!',
       'You completed every episode quiz of season ' || ((n - 1) % 9 + 1) || '!',
       '🌉', 'achievement', 'cartoon',
       'Hikâye ' || ((n - 1) / 9 + 1) || ', ' || ((n - 1) % 9 + 1) || '. sezondaki 10 bölümün quizini tamamla',
       'Complete the quiz of all 10 episodes in story ' || ((n - 1) / 9 + 1) || ', season ' || ((n - 1) % 9 + 1)
FROM generate_series(28, 36) AS n
ON CONFLICT (code) DO NOTHING;
