-- 27 Aralık 2026 — exam_calendar'a sistemdeki diğer sınavların SABİT tarihli oturumları (2027).
-- Kaynaklar: JLPT jlpt.jp (Jul 4 / Dec 5), HSK CTI 2027 takvimi (27 Ekim 2026), TOPIK Eğitim Bakanlığı/NIIED
-- 2027 planı (29 Eylül 2026, geçici), DELE Instituto Cervantes 2027 takvimi, CELI Perugia (CVCL), CILS Siena.
-- IELTS/TOEFL/Goethe/TestDaF/DELF-DALF/TCF/SIELE/TORFL/NT2 vb. sürekli/çok tarihli sınavlar için kullanıcı
-- kendi sınav tarihini girer (user_exam_plans.exam_calendar_id NULL).
-- Saatler yaklaşıktır (time_approx = true); verified=false olanlar geçici/ikincil kaynaklıdır.

ALTER TABLE public.user_exam_plans ADD COLUMN IF NOT EXISTS exam_code text;

INSERT INTO public.exam_calendar (code, name, language, exam_at, time_approx, apply_start, apply_end, result_date, source_name, source_url, verified) VALUES
 ('jlpt','JLPT 2027/1 (Temmuz)','Japonca','2027-07-04 09:00+03',true,NULL,NULL,NULL,'JLPT resmi sitesi','https://www.jlpt.jp',true),
 ('jlpt','JLPT 2027/2 (Aralık)','Japonca','2027-12-05 09:00+03',true,NULL,NULL,NULL,'JLPT resmi sitesi','https://www.jlpt.jp',true),

 ('hsk','HSK 2027/01','Çince','2027-01-09 09:00+03',true,NULL,NULL,NULL,'CTI HSK 2027 takvimi','https://www.chinesetest.cn',true),
 ('hsk','HSK 2027/03','Çince','2027-03-14 09:00+03',true,NULL,NULL,NULL,'CTI HSK 2027 takvimi','https://www.chinesetest.cn',true),
 ('hsk','HSK 2027/04','Çince','2027-04-10 09:00+03',true,NULL,NULL,NULL,'CTI HSK 2027 takvimi','https://www.chinesetest.cn',true),
 ('hsk','HSK 2027/05','Çince','2027-05-16 09:00+03',true,NULL,NULL,NULL,'CTI HSK 2027 takvimi','https://www.chinesetest.cn',true),
 ('hsk','HSK 2027/06','Çince','2027-06-26 09:00+03',true,NULL,NULL,NULL,'CTI HSK 2027 takvimi','https://www.chinesetest.cn',true),
 ('hsk','HSK 2027/07','Çince','2027-07-18 09:00+03',true,NULL,NULL,NULL,'CTI HSK 2027 takvimi','https://www.chinesetest.cn',true),
 ('hsk','HSK 2027/08','Çince','2027-08-21 09:00+03',true,NULL,NULL,NULL,'CTI HSK 2027 takvimi','https://www.chinesetest.cn',true),
 ('hsk','HSK 2027/09','Çince','2027-09-12 09:00+03',true,NULL,NULL,NULL,'CTI HSK 2027 takvimi','https://www.chinesetest.cn',true),
 ('hsk','HSK 2027/10','Çince','2027-10-16 09:00+03',true,NULL,NULL,NULL,'CTI HSK 2027 takvimi','https://www.chinesetest.cn',true),
 ('hsk','HSK 2027/11','Çince','2027-11-07 09:00+03',true,NULL,NULL,NULL,'CTI HSK 2027 takvimi','https://www.chinesetest.cn',true),
 ('hsk','HSK 2027/12','Çince','2027-12-11 09:00+03',true,NULL,NULL,NULL,'CTI HSK 2027 takvimi','https://www.chinesetest.cn',true),

 ('topik','TOPIK 110. (kâğıt)','Korece','2027-01-10 09:00+03',true,'2026-12-08','2026-12-14','2027-02-04','TOPIK 2027 planı (geçici)','https://www.topik.go.kr',false),
 ('topik','TOPIK 111. (kâğıt)','Korece','2027-04-10 09:00+03',true,'2027-01-26','2027-02-01','2027-05-31','TOPIK 2027 planı (geçici)','https://www.topik.go.kr',false),
 ('topik','TOPIK 112. (kâğıt)','Korece','2027-05-15 09:00+03',true,'2027-03-09','2027-03-15','2027-06-24','TOPIK 2027 planı (geçici)','https://www.topik.go.kr',false),
 ('topik','TOPIK 113. (kâğıt)','Korece','2027-07-03 09:00+03',true,'2027-04-20','2027-04-26','2027-08-12','TOPIK 2027 planı (geçici)','https://www.topik.go.kr',false),
 ('topik','TOPIK 114. (kâğıt)','Korece','2027-10-16 09:00+03',true,'2027-08-03','2027-08-09','2027-12-09','TOPIK 2027 planı (geçici)','https://www.topik.go.kr',false),
 ('topik','TOPIK 115. (kâğıt)','Korece','2027-11-14 09:00+03',true,'2027-08-31','2027-09-06','2027-12-23','TOPIK 2027 planı (geçici)','https://www.topik.go.kr',false),
 ('topik','TOPIK IBT 18.','Korece','2027-03-20 09:00+03',true,'2027-01-12','2027-01-18','2027-04-09','TOPIK 2027 planı (geçici)','https://www.topik.go.kr',false),
 ('topik','TOPIK IBT 19.','Korece','2027-06-12 09:00+03',true,'2027-04-06','2027-04-12','2027-07-02','TOPIK 2027 planı (geçici)','https://www.topik.go.kr',false),
 ('topik','TOPIK IBT 20.','Korece','2027-08-28 09:00+03',true,'2027-07-06','2027-07-12','2027-09-17','TOPIK 2027 planı (geçici)','https://www.topik.go.kr',false),
 ('topik','TOPIK IBT 21.','Korece','2027-10-23 09:00+03',true,'2027-08-17','2027-08-23','2027-11-12','TOPIK 2027 planı (geçici)','https://www.topik.go.kr',false),
 ('topik','TOPIK IBT 22.','Korece','2027-11-27 09:00+03',true,'2027-09-21','2027-09-27','2027-12-17','TOPIK 2027 planı (geçici)','https://www.topik.go.kr',false),

 ('dele','DELE 2027 Mart','İspanyolca','2027-03-05 09:00+03',true,NULL,NULL,NULL,'Instituto Cervantes (ikincil kaynak)','https://examenes.cervantes.es',false),
 ('dele','DELE 2027 Nisan','İspanyolca','2027-04-02 09:00+03',true,NULL,NULL,NULL,'Instituto Cervantes (ikincil kaynak)','https://examenes.cervantes.es',false),
 ('dele','DELE 2027 Mayıs','İspanyolca','2027-05-22 09:00+03',true,NULL,NULL,NULL,'Instituto Cervantes (ikincil kaynak)','https://examenes.cervantes.es',false),
 ('dele','DELE 2027 Temmuz','İspanyolca','2027-07-09 09:00+03',true,NULL,NULL,NULL,'Instituto Cervantes (ikincil kaynak)','https://examenes.cervantes.es',false),
 ('dele','DELE 2027 Ekim','İspanyolca','2027-10-15 09:00+03',true,NULL,'2027-09-01',NULL,'Instituto Cervantes (ikincil kaynak)','https://examenes.cervantes.es',false),
 ('dele','DELE 2027 Kasım','İspanyolca','2027-11-13 09:00+03',true,NULL,'2027-09-29',NULL,'Instituto Cervantes (ikincil kaynak)','https://examenes.cervantes.es',false),

 ('celi','CELI 2027 Mart','İtalyanca','2027-03-09 09:00+03',true,'2026-11-18','2027-02-03',NULL,'CELI (Perugia CVCL)','https://cvcl.it',true),
 ('celi','CELI 2027 Haziran','İtalyanca','2027-06-11 09:00+03',true,'2027-03-17','2027-05-04',NULL,'CELI (Perugia CVCL)','https://cvcl.it',true),
 ('celi','CELI 2027 Kasım','İtalyanca','2027-11-16 09:00+03',true,'2027-08-25','2027-10-08',NULL,'CELI (Perugia CVCL)','https://cvcl.it',true),

 ('cils','CILS 2027 Şubat','İtalyanca','2027-02-18 09:00+03',true,NULL,'2027-01-18',NULL,'CILS (Siena)','https://cils.unistrasi.it',true),
 ('cils','CILS 2027 Nisan','İtalyanca','2027-04-08 09:00+03',true,NULL,'2027-03-08',NULL,'CILS (Siena)','https://cils.unistrasi.it',true),
 ('cils','CILS 2027 Haziran','İtalyanca','2027-06-10 09:00+03',true,NULL,'2027-05-01',NULL,'CILS (Siena)','https://cils.unistrasi.it',true),
 ('cils','CILS 2027 Aralık','İtalyanca','2027-12-02 09:00+03',true,NULL,'2027-10-21',NULL,'CILS (Siena)','https://cils.unistrasi.it',false)
ON CONFLICT (name) DO NOTHING;
