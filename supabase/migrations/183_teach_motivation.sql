-- 28 Aralık 2026 — Lexis Teach: sınıf ligi, sınıf hedefi ve rozetler. Erişim yalnız backend (service role).
create table public.teach_class_motivation (
  class_id        uuid primary key references public.teach_classes(id) on delete cascade,
  league_visible  boolean not null default false,
  goal_title      text check (char_length(goal_title) <= 120),
  goal_target     integer check (goal_target between 1 and 100000),
  goal_due        date,
  goal_started_at timestamptz,
  updated_at      timestamptz not null default now()
);
alter table public.teach_class_motivation enable row level security;

create table public.teach_badges (
  id         uuid primary key default gen_random_uuid(),
  class_id   uuid not null references public.teach_classes(id) on delete cascade,
  user_id    uuid not null references public.profiles(id) on delete cascade,
  badge      text not null check (badge in ('star','effort','punctual','progress','champion','helper')),
  note       text check (char_length(note) <= 300),
  awarded_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);
create index teach_badges_class_idx on public.teach_badges(class_id, created_at desc);
create index teach_badges_user_idx on public.teach_badges(user_id, created_at desc);
alter table public.teach_badges enable row level security;
