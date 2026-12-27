-- 28 Aralık 2026 — Lexis Teach: sınıf içi gruplar ve karne notu. Erişim yalnız backend (service role): RLS açık, politika yok.
create table public.teach_groups (
  id         uuid primary key default gen_random_uuid(),
  class_id   uuid not null references public.teach_classes(id) on delete cascade,
  name       text not null check (char_length(name) between 1 and 60),
  created_at timestamptz not null default now(),
  unique (class_id, name)
);

-- Bir öğrenci bir sınıfta en fazla bir grupta.
alter table public.teach_class_members
  add column group_id uuid references public.teach_groups(id) on delete set null;

create table public.teach_report_notes (
  class_id   uuid not null,
  user_id    uuid not null,
  note       text not null check (char_length(note) between 1 and 1000),
  updated_at timestamptz not null default now(),
  primary key (class_id, user_id),
  foreign key (class_id, user_id) references public.teach_class_members(class_id, user_id) on delete cascade
);

alter table public.teach_groups       enable row level security;
alter table public.teach_report_notes enable row level security;
