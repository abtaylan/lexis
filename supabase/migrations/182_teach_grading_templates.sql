-- 28 Aralık 2026 — Lexis Teach: öğretmen puanı/notu ve ödev şablonları. Erişim yalnız backend (service role).
alter table public.teach_submissions
  add column teacher_score smallint check (teacher_score between 0 and 100),
  add column feedback      text check (char_length(feedback) <= 1000),
  add column graded_at     timestamptz;

create table public.teach_templates (
  id           uuid primary key default gen_random_uuid(),
  owner_id     uuid not null references public.profiles(id) on delete cascade,
  title        text not null,
  type         text not null,
  instructions text,
  payload      jsonb not null default '{}'::jsonb,
  created_at   timestamptz not null default now()
);
create index teach_templates_owner_idx on public.teach_templates(owner_id, created_at desc);
alter table public.teach_templates enable row level security;
