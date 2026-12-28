-- 28 Aralık 2026 — Lexis Teach: soru bankası ve çıkış bileti. Erişim yalnız backend (service role).
create table public.teach_bank_questions (
  id           uuid primary key default gen_random_uuid(),
  owner_id     uuid not null references public.profiles(id) on delete cascade,
  question     text not null check (char_length(question) <= 500),
  options      jsonb not null default '[]'::jsonb,
  answer_index smallint not null check (answer_index between 0 and 5),
  tag          text check (char_length(tag) <= 40),
  created_at   timestamptz not null default now()
);
create index teach_bank_questions_owner_idx on public.teach_bank_questions(owner_id, created_at desc);
alter table public.teach_bank_questions enable row level security;

create table public.teach_exit_tickets (
  id         uuid primary key default gen_random_uuid(),
  class_id   uuid not null references public.teach_classes(id) on delete cascade,
  question   text not null check (char_length(question) <= 300),
  closed     boolean not null default false,
  created_at timestamptz not null default now()
);
create index teach_exit_tickets_class_idx on public.teach_exit_tickets(class_id, created_at desc);
alter table public.teach_exit_tickets enable row level security;

create table public.teach_exit_answers (
  ticket_id  uuid not null references public.teach_exit_tickets(id) on delete cascade,
  student_id uuid not null references public.profiles(id) on delete cascade,
  answer     text not null check (char_length(answer) <= 500),
  created_at timestamptz not null default now(),
  primary key (ticket_id, student_id)
);
alter table public.teach_exit_answers enable row level security;
