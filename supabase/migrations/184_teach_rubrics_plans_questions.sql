-- 28 Aralık 2026 — Lexis Teach: puanlama ölçekleri, ders planları, soru kutusu. Erişim yalnız backend (service role).
create table public.teach_rubrics (
  id         uuid primary key default gen_random_uuid(),
  owner_id   uuid not null references public.profiles(id) on delete cascade,
  title      text not null check (char_length(title) <= 80),
  criteria   jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);
create index teach_rubrics_owner_idx on public.teach_rubrics(owner_id, created_at desc);
alter table public.teach_rubrics enable row level security;

create table public.teach_lesson_plans (
  id           uuid primary key default gen_random_uuid(),
  class_id     uuid not null references public.teach_classes(id) on delete cascade,
  author_id    uuid references public.profiles(id) on delete set null,
  title        text not null check (char_length(title) <= 120),
  lesson_date  date,
  duration_min smallint check (duration_min between 5 and 600),
  goals        text check (char_length(goals) <= 2000),
  flow         text check (char_length(flow) <= 4000),
  homework     text check (char_length(homework) <= 1000),
  created_at   timestamptz not null default now()
);
create index teach_lesson_plans_class_idx on public.teach_lesson_plans(class_id, lesson_date desc);
alter table public.teach_lesson_plans enable row level security;

create table public.teach_questions (
  id          uuid primary key default gen_random_uuid(),
  class_id    uuid not null references public.teach_classes(id) on delete cascade,
  student_id  uuid not null references public.profiles(id) on delete cascade,
  body        text not null check (char_length(body) <= 1000),
  answer      text check (char_length(answer) <= 2000),
  answered_at timestamptz,
  created_at  timestamptz not null default now()
);
create index teach_questions_class_idx on public.teach_questions(class_id, created_at desc);
create index teach_questions_student_idx on public.teach_questions(student_id, created_at desc);
alter table public.teach_questions enable row level security;
