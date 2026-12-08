-- 145: Premium seviyeleri (bronz/gümüş/altın), kurum kodları, sosyal medya takip doğrulama.
-- is_premium/premium_until aynen kalır (reklam kapatma vb.). premium_tier NULL + is_premium=true => 'gold' (mağaza/legacy).

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS premium_tier   text CHECK (premium_tier IN ('bronze','silver','gold')),
  ADD COLUMN IF NOT EXISTS premium_source text CHECK (premium_source IN ('store','institution','referral','admin'));

CREATE TABLE IF NOT EXISTS public.institution_codes (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code          text NOT NULL UNIQUE,
  org_name      text NOT NULL,
  tier          text NOT NULL CHECK (tier IN ('bronze','silver','gold')),
  duration_days int  NOT NULL DEFAULT 365,
  max_uses      int  NOT NULL DEFAULT 100,
  used_count    int  NOT NULL DEFAULT 0,
  require_social boolean NOT NULL DEFAULT true,
  expires_at    timestamptz,
  active        boolean NOT NULL DEFAULT true,
  created_by    uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at    timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.code_redemptions (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code_id      uuid NOT NULL REFERENCES public.institution_codes(id) ON DELETE CASCADE,
  user_id      uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  status       text NOT NULL DEFAULT 'pending_social' CHECK (status IN ('pending_social','active','rejected')),
  redeemed_at  timestamptz NOT NULL DEFAULT now(),
  activated_at timestamptz,
  UNIQUE (user_id)
);

CREATE TABLE IF NOT EXISTS public.social_claims (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  platform    text NOT NULL CHECK (platform IN ('youtube','instagram')),
  handle      text,
  method      text NOT NULL DEFAULT 'screenshot' CHECK (method IN ('screenshot','oauth')),
  proof_path  text,
  status      text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','verified','rejected')),
  note        text,
  reviewed_by uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  reviewed_at timestamptz,
  created_at  timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, platform)
);

ALTER TABLE public.institution_codes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.code_redemptions  ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.social_claims     ENABLE ROW LEVEL SECURITY;
CREATE POLICY "redemptions_select_own" ON public.code_redemptions FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "social_claims_select_own" ON public.social_claims FOR SELECT USING (auth.uid() = user_id);

-- Ekran görüntüsü kanıtları (özel kova)
INSERT INTO storage.buckets (id, name, public) VALUES ('social-proofs','social-proofs', false) ON CONFLICT (id) DO NOTHING;

-- Ücretsiz kota sayacı (günlük/haftalık): özellik başına kullanım
CREATE TABLE IF NOT EXISTS public.feature_usage (
  user_id    uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  feature    text NOT NULL,
  period_key text NOT NULL,   -- günlük: 2026-12-08, haftalık: 2026-W50
  used       int  NOT NULL DEFAULT 0,
  PRIMARY KEY (user_id, feature, period_key)
);
ALTER TABLE public.feature_usage ENABLE ROW LEVEL SECURITY;
