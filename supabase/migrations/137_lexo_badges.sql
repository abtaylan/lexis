-- 137_lexo_badges.sql — Lexo & Lexa rozetleri (4 Aralık 2026): oyun rozetleri + sezon tamamlama rozetleri.
-- Kategori 'cartoon' (Rozetler sayfasında "Lexo & Lexa" bölümü). Diğer dil kolonları boş: arayüz name_en'e düşer.
INSERT INTO public.badges (code, name_tr, name_en, description_tr, description_en, icon_emoji, kind, category, requirement_tr, requirement_en) VALUES
 ('lexo_first_game', 'İlk Oyun', 'First Game', 'Lexo & Lexa oyunlarından birini oynadın!', 'You played a Lexo & Lexa game!', '🎮', 'achievement', 'cartoon', 'Bir Lexo & Lexa oyunu oyna', 'Play a Lexo & Lexa game'),
 ('lexo_games_10', 'Oyun Meraklısı', 'Game Fan', '10 Lexo & Lexa oyunu oynadın!', 'You played 10 Lexo & Lexa games!', '🕹️', 'achievement', 'cartoon', '10 oyun oyna', 'Play 10 games'),
 ('lexo_games_50', 'Oyun Ustası', 'Game Master', '50 Lexo & Lexa oyunu oynadın!', 'You played 50 Lexo & Lexa games!', '🏆', 'achievement', 'cartoon', '50 oyun oyna', 'Play 50 games'),
 ('lexo_all_games', 'Her Oyundan Biraz', 'One of Each', 'Lexo & Lexa''nın bütün oyunlarını denedin!', 'You tried every Lexo & Lexa game!', '🌟', 'achievement', 'cartoon', 'Bütün farklı oyunları en az bir kez oyna', 'Play every different game at least once')
ON CONFLICT (code) DO NOTHING;

INSERT INTO public.badges (code, name_tr, name_en, description_tr, description_en, icon_emoji, kind, category, requirement_tr, requirement_en)
SELECT 'lexo_season_' || n, 'Sezon ' || n || ' Tamamlandı', 'Season ' || n || ' Complete',
       n || '. sezonun bütün bölüm quizlerini tamamladın!', 'You completed every episode quiz of season ' || n || '!',
       '🎖️', 'achievement', 'cartoon', n || '. sezondaki 10 bölümün quizini tamamla', 'Complete the quiz of all 10 episodes in season ' || n
FROM generate_series(1, 9) AS n
ON CONFLICT (code) DO NOTHING;
