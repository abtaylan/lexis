-- ============================================================
-- LEXIS — Olta Düellosu için bot rakipler (4 adet)
-- Migration: 157_fishing_bots.sql
-- ============================================================
-- Canlı veritabanında 046'daki bot hesapları yoktu (is_bot=true sayısı 0);
-- Olta yol haritası botla maç açtığı için "rakip bot bulunamadı" (503)
-- veriyordu. Kolay/orta/zor/usta birer bot eklenir (046 ile AYNI yöntem:
-- auth.users INSERT -> handle_new_user() profili açar -> UPDATE ile doldur).
-- Giriş yapamazlar. Idempotent: aynı kullanıcı adı varsa atlanır.
-- ============================================================
DO $$
DECLARE
  bot_id uuid;
  r record;
BEGIN
  FOR r IN
    SELECT * FROM (VALUES
      ('olta_bot_kolay', 'Elif K.',  'bronze', 'kolay'),
      ('olta_bot_orta',  'Zeynep Y.', 'silver', 'orta'),
      ('olta_bot_zor',   'Kaan D.',  'gold',   'zor'),
      ('olta_bot_usta',  'Leyla A.', 'master', 'usta')
    ) AS t(username, display_name, tier_slug, difficulty)
  LOOP
    IF EXISTS (SELECT 1 FROM public.profiles WHERE username = r.username) THEN
      CONTINUE;
    END IF;
    bot_id := gen_random_uuid();

    INSERT INTO auth.users (
      instance_id, id, aud, role, email, encrypted_password,
      email_confirmed_at, created_at, updated_at,
      raw_app_meta_data, raw_user_meta_data, is_sso_user, is_anonymous
    ) VALUES (
      '00000000-0000-0000-0000-000000000000', bot_id, 'authenticated', 'authenticated',
      r.username || '@bots.lexis.internal', 'BOT_ACCOUNT_NO_LOGIN',
      now(), now(), now(),
      '{"provider":"bot","providers":["bot"]}'::jsonb, '{}'::jsonb, false, false
    );

    UPDATE public.profiles SET
      username = r.username,
      display_name = r.display_name,
      role = 'user',
      native_lang = 'tr',
      learning_lang = 'en',
      current_league_tier = r.tier_slug,
      is_active = true,
      is_bot = true,
      bot_difficulty = r.difficulty
    WHERE id = bot_id;
  END LOOP;
END $$;
