-- 147: Çocuk modu karakter giydirme: giyilen parçalar {lexo:{hat,glasses,neck,extra}, lexa:{...}}
ALTER TABLE public.kid_tour_progress ADD COLUMN IF NOT EXISTS outfit jsonb NOT NULL DEFAULT '{}'::jsonb;
