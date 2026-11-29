-- 127: Felemenkçe (nl) 13. dil + general_word_pool (A1-C1 = beginner/intermediate/advanced) nl<->12 dil.
-- Önkoşul: 126 + nl_anchor_translation tablosunun 1347 satırla dolu olması.
-- Pivot satırlarında (nl<->tr/de/fr/es/it/ar/ru/ja/pt/ko/zh) mevcut en->X meaning'leri YALNIZCA kısa/temiz
-- olanlar kullanılır (<=30 karakter, <=3 kelime, parantez/nokta/iki nokta yok, ilk alternatif) — bozuk
-- (uzun tanım/yanlış anlam) satırlar bilinçli olarak dışarıda bırakıldı.
INSERT INTO languages (code, name_native, name_en, flag_emoji, is_active)
VALUES ('nl', 'Nederlands', 'Dutch', '🇳🇱', true)
ON CONFLICT (code) DO NOTHING;

CREATE TEMP TABLE _nl_base ON COMMIT DROP AS
SELECT n.en_word, n.nl_meaning,
       regexp_replace(n.nl_meaning, '^(de|het) ', '') AS nl_bare,
       g.difficulty_level, g.part_of_speech, g.example,
       CASE g.difficulty_level WHEN 'beginner' THEN 1 WHEN 'intermediate' THEN 2 ELSE 3 END AS lvl_ord
FROM nl_anchor_translation n
JOIN general_word_pool g ON g.source_lang='en' AND g.target_lang='de' AND g.word=n.en_word;

INSERT INTO general_word_pool (source_lang, target_lang, word, meaning, example, difficulty_level, part_of_speech)
SELECT 'en','nl', en_word, nl_meaning, example, difficulty_level, part_of_speech FROM _nl_base;

INSERT INTO general_word_pool (source_lang, target_lang, word, meaning, difficulty_level, part_of_speech)
SELECT DISTINCT ON (lower(nl_bare)) 'nl','en', nl_bare, en_word, difficulty_level, part_of_speech
FROM _nl_base ORDER BY lower(nl_bare), lvl_ord, en_word;

CREATE TEMP TABLE _x_clean ON COMMIT DROP AS
SELECT lang, en_word, x_clean FROM (
  SELECT g.target_lang AS lang, g.word AS en_word,
         trim(split_part(regexp_replace(regexp_replace(g.meaning, '\s*\[[^]]*\]\s*', ' ', 'g'), '\s*[;,，、/／]\s*', '|', 'g'), '|', 1)) AS x_clean
  FROM general_word_pool g
  WHERE g.source_lang='en' AND g.target_lang IN ('tr','de','fr','es','it','ar','ru','ja','pt','ko','zh')
    AND g.word IN (SELECT en_word FROM nl_anchor_translation)
    AND g.meaning !~ '[(){}…:.（）]'
) t
WHERE x_clean <> '' AND length(x_clean) <= 30
  AND coalesce(array_length(string_to_array(x_clean, ' '), 1), 1) <= 3;

INSERT INTO general_word_pool (source_lang, target_lang, word, meaning, difficulty_level, part_of_speech)
SELECT DISTINCT ON (x.lang, lower(b.nl_bare)) 'nl', x.lang, b.nl_bare, x.x_clean, b.difficulty_level, b.part_of_speech
FROM _nl_base b JOIN _x_clean x ON x.en_word=b.en_word
ORDER BY x.lang, lower(b.nl_bare), b.lvl_ord, b.en_word;

INSERT INTO general_word_pool (source_lang, target_lang, word, meaning, difficulty_level, part_of_speech)
SELECT DISTINCT ON (x.lang, lower(w.word)) x.lang, 'nl', w.word, b.nl_meaning, b.difficulty_level, b.part_of_speech
FROM _nl_base b JOIN _x_clean x ON x.en_word=b.en_word
CROSS JOIN LATERAL (SELECT CASE WHEN x.lang='de' THEN regexp_replace(x.x_clean,'^(der|die|das) ','') ELSE x.x_clean END AS word) w
WHERE w.word <> ''
ORDER BY x.lang, lower(w.word), b.lvl_ord, b.en_word;
