-- 128: nl<->de satırlarında sözcük türü uyuşmazlığı olan çapaları pasifleştir (silme yok).
-- Kök neden: en->de satırında pos='noun' iken Almanca karşılık fiil (veya tersi), ör. spring -> "springen".
-- Kural: noun ama Almanca karşılıkta der/die/das yok VEYA verb ama der/die/das ile başlıyor.
WITH bad AS (
  SELECT n.nl_meaning, lower(regexp_replace(n.nl_meaning,'^(de|het) ','')) AS nl_bare
  FROM nl_anchor_translation n
  JOIN general_word_pool g ON g.source_lang='en' AND g.target_lang='de' AND g.word=n.en_word
  WHERE (g.part_of_speech='noun' AND g.meaning !~ '^(der|die|das) ')
     OR (g.part_of_speech='verb' AND g.meaning ~ '^(der|die|das) ')
), u1 AS (
  UPDATE general_word_pool SET is_active=false
  WHERE source_lang='nl' AND target_lang='de' AND lower(word) IN (SELECT nl_bare FROM bad) RETURNING 1
)
UPDATE general_word_pool SET is_active=false
WHERE source_lang='de' AND target_lang='nl' AND meaning IN (SELECT nl_meaning FROM bad);
