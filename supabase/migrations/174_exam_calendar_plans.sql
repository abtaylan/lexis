-- Migration: ÖSYM sınav takvimi + kullanıcının sınava göre tarihli çalışma planları
-- (27 Aralık 2026 kullanıcı isteği: Program sayfasında ÖSYM takvimindeki sınavlar için
-- kalan gün/saat gösterilsin, kişi sınav(lar)ı seçsin, seçtiği şablona göre başlangıç
-- gününden sınav gününe kadar tarihli çalışma programı otomatik oluşsun.)
--
-- Kaynak: ÖSYM 2027 Yılı Sınav Takvimi (28 Ekim 2026 tarihinde yayımlandı),
-- https://www.osym.gov.tr/TR,8797/takvim.html — tarihler ÖSYM duyurusundan alındı.
-- time_approx = true: sınav SAATİ ÖSYM kılavuzunda kesinleşir, geri sayım yaklaşık saate göre.

CREATE TABLE IF NOT EXISTS public.exam_calendar (
    id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    code          text NOT NULL,                  -- yds | yokdil | e-yds | e-yokdil | e-tep
    name          text NOT NULL UNIQUE,           -- ör. 2027-YDS/1
    language      text,                           -- ör. İngilizce
    exam_at       timestamptz NOT NULL,           -- Europe/Istanbul
    time_approx   boolean NOT NULL DEFAULT true,
    apply_start   date,
    apply_end     date,
    late_apply    date,
    result_date   date,
    source_name   text NOT NULL DEFAULT 'ÖSYM 2027 Sınav Takvimi',
    source_url    text NOT NULL DEFAULT 'https://www.osym.gov.tr/TR,8797/takvim.html',
    verified      boolean NOT NULL DEFAULT true,
    fetched_at    timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS exam_calendar_exam_at_idx ON public.exam_calendar(exam_at);

ALTER TABLE public.exam_calendar ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "exam_calendar_select_all" ON public.exam_calendar;
CREATE POLICY "exam_calendar_select_all" ON public.exam_calendar FOR SELECT USING (true);

-- Merkezi sınavlar (YDS/YÖKDİL) 10:15, e-sınavlar yaklaşık saat (oturum saatleri ÖSYM kılavuzunda)
INSERT INTO public.exam_calendar (code, name, language, exam_at, time_approx, apply_start, apply_end, late_apply, result_date) VALUES
 ('yokdil','2027-YÖKDİL/1','İngilizce','2027-02-28 10:15+03',true,'2027-01-12','2027-01-20','2027-01-28','2027-03-26'),
 ('yds','2027-YDS/1','İngilizce','2027-03-28 10:15+03',true,'2027-02-03','2027-02-11','2027-02-18','2027-04-21'),
 ('yokdil','2027-YÖKDİL/2','İngilizce','2027-07-25 10:15+03',true,'2027-06-08','2027-06-16','2027-06-23','2027-08-13'),
 ('yds','2027-YDS/2','İngilizce','2027-11-21 10:15+03',true,'2027-10-05','2027-10-13','2027-10-20','2027-12-10')
ON CONFLICT (name) DO NOTHING;

INSERT INTO public.exam_calendar (code, name, language, exam_at, time_approx) VALUES
 ('e-yds','e-YDS 2027/1','İngilizce','2027-01-16 10:00+03',true),
 ('e-yds','e-YDS 2027/2','İngilizce','2027-02-06 10:00+03',true),
 ('e-yds','e-YDS 2027/3','İspanyolca / İtalyanca','2027-04-17 10:00+03',true),
 ('e-yds','e-YDS 2027/4','İngilizce','2027-04-24 10:00+03',true),
 ('e-yds','e-YDS 2027/5','Farsça / Yunanca / Bulgarca','2027-05-02 10:00+03',true),
 ('e-yds','e-YDS 2027/6','İngilizce','2027-06-26 10:00+03',true),
 ('e-yds','e-YDS 2027/7','Arapça / Rusça','2027-07-03 10:00+03',true),
 ('e-yds','e-YDS 2027/8','Almanca / Fransızca','2027-07-04 10:00+03',true),
 ('e-yds','e-YDS 2027/9','İngilizce','2027-08-21 10:00+03',true),
 ('e-yds','e-YDS 2027/10','İngilizce','2027-09-25 10:00+03',true),
 ('e-yds','e-YDS 2027/11','Farsça / İngilizce','2027-10-16 10:00+03',true),
 ('e-yds','e-YDS 2027/12','İngilizce','2027-12-18 10:00+03',true),
 ('e-tep','e-TEP 2027 (Ocak)','İngilizce','2027-01-30 10:00+03',true),
 ('e-tep','e-TEP 2027 (Nisan)','İngilizce','2027-04-03 10:00+03',true),
 ('e-tep','e-TEP 2027 (Temmuz)','İngilizce','2027-07-17 10:00+03',true),
 ('e-tep','e-TEP 2027 (Kasım)','İngilizce','2027-11-13 10:00+03',true)
ON CONFLICT (name) DO NOTHING;

INSERT INTO public.exam_calendar (code, name, language, exam_at, time_approx, apply_start, apply_end, result_date) VALUES
 ('e-yokdil','e-YÖKDİL 2027/1 İngilizce-Sosyal Bilimler','İngilizce','2027-05-29 13:45+03',true,NULL,NULL,'2027-05-29'),
 ('e-yokdil','e-YÖKDİL 2027/2 İngilizce-Sağlık Bilimleri','İngilizce','2027-05-30 13:45+03',true,NULL,NULL,'2027-05-30'),
 ('e-yokdil','e-YÖKDİL 2027/3 İngilizce-Fen Bilimleri','İngilizce','2027-06-05 13:45+03',true,'2027-05-04','2027-05-27','2027-06-05')
ON CONFLICT (name) DO NOTHING;

-- Kullanıcının seçtiği sınav + şablona göre oluşan tarihli plan.
-- items: haftalık şablonun anlık görüntüsü [{day_of_week,time_slot,activity,duration_min,link_url}];
-- tarihli günler istemci tarafında start_date..exam_date arasına açılır.
CREATE TABLE IF NOT EXISTS public.user_exam_plans (
    id               uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id          uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    exam_calendar_id uuid REFERENCES public.exam_calendar(id) ON DELETE SET NULL,
    exam_name        text NOT NULL,
    exam_at          timestamptz NOT NULL,
    start_date       date NOT NULL,
    template_kind    text NOT NULL CHECK (template_kind IN ('ready','custom')),
    template_name    text NOT NULL,
    items            jsonb NOT NULL DEFAULT '[]'::jsonb,
    created_at       timestamptz NOT NULL DEFAULT now(),
    UNIQUE (user_id, exam_calendar_id)
);

CREATE INDEX IF NOT EXISTS user_exam_plans_user_idx ON public.user_exam_plans(user_id);

ALTER TABLE public.user_exam_plans ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "user_exam_plans_select_own" ON public.user_exam_plans;
CREATE POLICY "user_exam_plans_select_own" ON public.user_exam_plans FOR SELECT USING (auth.uid() = user_id);
