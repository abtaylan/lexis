-- 126: Felemenkçe (nl) için kanonik İngilizce çapa kelime -> Felemenkçe karşılık tablosu.
-- general_word_pool'daki en->* satırlarının ~1347 kanonik çapa kelimesinin her biri için
-- model tarafından üretilmiş Felemenkçe karşılık (isimlerde de/het artikeli, fiiller mastar).
-- nl<->diğer 12 dil satırları (127) bu tablodan türetilir. VERİ canlı DB'de (29 Kasım 2026,
-- Supabase MCP ile girildi); bu dosya sadece şemayı tutar.
CREATE TABLE IF NOT EXISTS public.nl_anchor_translation (
    en_word text PRIMARY KEY,
    nl_meaning text NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.nl_anchor_translation ENABLE ROW LEVEL SECURITY;
COMMENT ON TABLE public.nl_anchor_translation IS 'Felemenkçe (nl) çapa çevirileri: en_word -> nl_meaning. nl kelime havuzu satırlarının tek kaynağı. Sadece service-role erişimi (RLS policy yok, bilinçli).';
