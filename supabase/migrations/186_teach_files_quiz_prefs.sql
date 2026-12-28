-- 28 Aralık 2026 — Lexis Teach: sınıf dosyaları, canlı quiz, bildirim ayarları. Erişim yalnız backend (service role).
insert into storage.buckets (id, name, public, file_size_limit)
values ('teach-files', 'teach-files', false, 10485760)
on conflict (id) do nothing;

create table public.teach_files (
  id         uuid primary key default gen_random_uuid(),
  class_id   uuid not null references public.teach_classes(id) on delete cascade,
  name       text not null check (char_length(name) <= 150),
  path       text not null unique,
  size       integer not null,
  created_at timestamptz not null default now()
);
create index teach_files_class_idx on public.teach_files(class_id, created_at desc);
alter table public.teach_files enable row level security;

create table public.teach_quizzes (
  id            uuid primary key default gen_random_uuid(),
  class_id      uuid not null references public.teach_classes(id) on delete cascade,
  questions     jsonb not null,
  current_index smallint not null default 0,
  revealed      boolean not null default false,
  finished      boolean not null default false,
  created_at    timestamptz not null default now()
);
create index teach_quizzes_class_idx on public.teach_quizzes(class_id, created_at desc);
alter table public.teach_quizzes enable row level security;

create table public.teach_quiz_answers (
  quiz_id    uuid not null references public.teach_quizzes(id) on delete cascade,
  student_id uuid not null references public.profiles(id) on delete cascade,
  q_index    smallint not null,
  choice     smallint not null,
  correct    boolean not null,
  created_at timestamptz not null default now(),
  primary key (quiz_id, student_id, q_index)
);
alter table public.teach_quiz_answers enable row level security;

create table public.teach_notify_prefs (
  user_id           uuid primary key references public.profiles(id) on delete cascade,
  on_question       boolean not null default true,
  on_submission     boolean not null default false,
  tell_assignment   boolean not null default true,
  tell_announcement boolean not null default true
);
alter table public.teach_notify_prefs enable row level security;
