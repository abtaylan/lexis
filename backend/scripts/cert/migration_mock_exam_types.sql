-- mock_questions.exam_type su an sadece yds/yokdil kabul ediyor; IELTS/TOEFL ve diger sinavlar icin genisletilir.
-- Supabase SQL Editor'de bir kez calistirin.
alter table public.mock_questions drop constraint if exists mock_questions_exam_type_check;
alter table public.mock_questions add constraint mock_questions_exam_type_check check (exam_type ~ '^[a-z0-9_]+$');
